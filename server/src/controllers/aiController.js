import { Category } from "../models/Category.js";
import { Expense } from "../models/Expense.js";
import {
  isGeminiConfigured,
  parseExpenseWithAI,
  generateMonthlySummaryWithAI,
} from "../services/geminiService.js";

export function getAIStatus(_req, res) {
  return res.json({ enabled: isGeminiConfigured() });
}

export async function parseExpense(req, res, next) {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ message: "Please enter expense text to parse." });
    }
    if (text.length > 500) {
      return res.status(400).json({ message: "Input text is too long (max 500 characters)." });
    }

    const userCategories = await Category.find({ user: req.user._id }).select("name");
    const existingCategories = userCategories.map((c) => c.name);

    const parsed = await parseExpenseWithAI(text.trim(), existingCategories);
    return res.json({ parsed });
  } catch (err) {
    next(err);
  }
}

export async function getMonthlySummary(req, res, next) {
  try {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();

    const startOfThisMonth = new Date(Date.UTC(year, month, 1));
    const startOfNextMonth = new Date(Date.UTC(year, month + 1, 1));
    const startOfLastMonth = new Date(Date.UTC(year, month - 1, 1));

    const [thisMonthExpenses, lastMonthExpenses] = await Promise.all([
      Expense.find({
        user: req.user._id,
        date: { $gte: startOfThisMonth, $lt: startOfNextMonth },
      }).sort({ date: -1 }),
      Expense.find({
        user: req.user._id,
        date: { $gte: startOfLastMonth, $lt: startOfThisMonth },
      }),
    ]);

    if (thisMonthExpenses.length === 0 && lastMonthExpenses.length === 0) {
      return res.json({
        summary: "Add some expenses this month to unlock personalized spending insights.",
      });
    }

    const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

    let momChangeText = "";
    if (lastMonthTotal === 0) {
      momChangeText =
        thisMonthTotal > 0 ? "First month of transactions" : "No expenses in either month";
    } else {
      const pct = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;
      momChangeText = `${Math.abs(pct).toFixed(0)}% ${pct >= 0 ? "more" : "less"}`;
    }

    const categorySpend = thisMonthExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
      return acc;
    }, {});

    const summary = await generateMonthlySummaryWithAI({
      thisMonthTotal,
      lastMonthTotal,
      momChangeText,
      categorySpend,
      transactions: thisMonthExpenses.slice(0, 10).map((e) => ({
        category: e.category,
        description: e.description,
        amount: e.amount,
        date: e.date.toISOString().split("T")[0],
      })),
    });

    return res.json({ summary });
  } catch (err) {
    next(err);
  }
}

