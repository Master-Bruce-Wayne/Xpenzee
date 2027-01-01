import mongoose from "mongoose";
import { Expense } from "../models/Expense.js";

function parseExpenseDate(dateInput) {
  if (!dateInput) return null;
  if (typeof dateInput === "string") {
    const value = dateInput.trim();
    const day = value.match(/^\d{4}-\d{2}-\d{2}(?=$|[T ])/i)?.[0];
    if (day) {
      // Check the calendar day before a timestamp's offset can move it to another day.
      const midnight = new Date(day);
      if (Number.isNaN(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) {
        return null;
      }
      if (value === day) return midnight;
    }
  }
  const parsed = new Date(dateInput);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function getExpenses(req, res, next) {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });

    return res.json({ expenses: expenses.map((e) => e.toJSON()) });
  } catch (err) {
    next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const { category, description = "", amount, date } = req.body;
    const numericAmount = Number(amount);
    const parsedDate = parseExpenseDate(date);

    if (!category?.trim()) {
      return res.status(400).json({ message: "Category is required." });
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0." });
    }
    if (!parsedDate) {
      return res.status(400).json({ message: "A valid date is required." });
    }

    const expense = await Expense.create({
      user: req.user._id,
      category: category.trim(),
      description: description.trim(),
      amount: numericAmount,
      date: parsedDate,
    });

    return res.status(201).json({ expense: expense.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function updateExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const expense = await Expense.findOne({ _id: id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    const parsedDate = req.body.date === undefined ? undefined : parseExpenseDate(req.body.date);
    if (parsedDate === null) {
      return res.status(400).json({ message: "A valid date is required." });
    }

    if (req.body.category !== undefined) {
      const cat = req.body.category.trim();
      if (!cat) {
        return res.status(400).json({ message: "Category cannot be empty." });
      }
      expense.category = cat;
    }

    if (req.body.description !== undefined) {
      expense.description = req.body.description.trim();
    }

    if (req.body.amount !== undefined) {
      const numericAmount = Number(req.body.amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ message: "Amount must be greater than 0." });
      }
      expense.amount = numericAmount;
    }

    if (parsedDate !== undefined) expense.date = parsedDate;

    await expense.save();
    return res.json({ expense: expense.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const deleted = await Expense.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Expense not found." });
    }

    return res.json({ message: "Expense deleted.", id: deleted._id.toString() });
  } catch (err) {
    next(err);
  }
}
