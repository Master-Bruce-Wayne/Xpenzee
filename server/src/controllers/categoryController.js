import mongoose from "mongoose";
import { Category } from "../models/Category.js";
import { Expense } from "../models/Expense.js";

function getCurrentMonthBounds() {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}

export async function getCategories(req, res, next) {
  try {
    const { start, end } = getCurrentMonthBounds();

    const [categories, monthlySpend] = await Promise.all([
      Category.find({ user: req.user._id }).sort({ name: 1 }),
      Expense.aggregate([
        {
          $match: {
            user: req.user._id,
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: { $toLower: "$category" },
            totalSpent: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const spentByNameLower = new Map(
      monthlySpend.map((entry) => [entry._id, entry.totalSpent])
    );

    const result = categories.map((cat) => {
      const json = cat.toJSON();
      return {
        ...json,
        totalSpent: spentByNameLower.get(cat.nameLower) || 0,
      };
    });

    return res.json({ categories: result });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, monthlyBudget } = req.body;
    const trimmedName = name?.trim();
    const budget = Number(monthlyBudget);

    if (!trimmedName) {
      return res.status(400).json({ message: "Category name is required." });
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      return res.status(400).json({ message: "Monthly budget must be greater than 0." });
    }

    const existing = await Category.findOne({
      user: req.user._id,
      nameLower: trimmedName.toLowerCase(),
    });
    if (existing) {
      return res.status(409).json({ message: `Category "${trimmedName}" already exists.` });
    }

    const category = await Category.create({
      user: req.user._id,
      name: trimmedName,
      nameLower: trimmedName.toLowerCase(),
      monthlyBudget: budget,
    });

    return res.status(201).json({
      category: {
        ...category.toJSON(),
        totalSpent: 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    const previousName = category.name;

    if (req.body.name !== undefined) {
      const nextName = req.body.name.trim();
      if (!nextName) {
        return res.status(400).json({ message: "Category name cannot be empty." });
      }
      category.name = nextName;
      category.nameLower = nextName.toLowerCase();
    }

    if (req.body.monthlyBudget !== undefined) {
      const budget = Number(req.body.monthlyBudget);
      if (!Number.isFinite(budget) || budget <= 0) {
        return res.status(400).json({ message: "Monthly budget must be greater than 0." });
      }
      category.monthlyBudget = budget;
    }

    await category.save();

    // Keep expense category labels in sync if the category was renamed
    if (category.name !== previousName) {
      await Expense.updateMany(
        { user: req.user._id, category: previousName },
        { $set: { category: category.name } }
      );
    }

    const { start, end } = getCurrentMonthBounds();
    const [spend] = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: start, $lt: end },
          $expr: { $eq: [{ $toLower: "$category" }, category.nameLower] },
        },
      },
      { $group: { _id: null, totalSpent: { $sum: "$amount" } } },
    ]);

    return res.json({
      category: {
        ...category.toJSON(),
        totalSpent: spend?.totalSpent || 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const deleted = await Category.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.json({ message: "Category deleted.", id: deleted._id.toString() });
  } catch (err) {
    next(err);
  }
}
