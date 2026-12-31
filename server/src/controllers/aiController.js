import { Category } from "../models/Category.js";
import { Expense } from "../models/Expense.js";
import {
  parseExpenseWithAI,
  generateMonthlySummaryWithAI,
} from "../services/geminiService.js";

export function getAIStatus(_req, res) {
  return res.json({ requiresUserKey: true });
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

    const parsed = await parseExpenseWithAI(req.get("X-Gemini-API-Key"), text.trim(), existingCategories);
    return res.json({ parsed });
  } catch (err) {
    next(err);
  }
}

export async function getMonthlySummary(req, res, next) {
  try {
    const { month: selected } = req.body || {};
    if (selected !== undefined && (typeof selected !== "string" || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(selected))) {
      return res.status(400).json({ message: "Select a valid month." });
    }
    const now = selected ? new Date(selected + "-01T00:00:00Z") : new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();

    const startOfThisMonth = new Date(Date.UTC(year, month, 1));
    const startOfNextMonth = new Date(Date.UTC(year, month + 1, 1));
    const startOfLastMonth = new Date(Date.UTC(year, month - 1, 1));

    const [thisMonthExpenses, lastMonthExpenses] = await Promise.all([
      Expense.find({
        user: req.user._id,
        date: { $gte: startOfThisMonth, $lt: startOfNextMonth },
      }).select("amount category").lean(),
      Expense.find({
        user: req.user._id,
        date: { $gte: startOfLastMonth, $lt: startOfThisMonth },
      }).select("amount").lean(),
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
    }, Object.create(null));

    const summary = await generateMonthlySummaryWithAI(req.get("X-Gemini-API-Key"), {
      month: now.toISOString().slice(0, 7),
      thisMonthTotal,
      lastMonthTotal,
      momChangeText,
      categorySpend,
    });

    return res.json({ summary });
  } catch (err) {
    next(err);
  }
}

