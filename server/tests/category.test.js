import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { Category } from "../src/models/Category.js";

test("category validation normalizes the unique name on creation and rename", async () => {
  const category = new Category({
    user: new mongoose.Types.ObjectId(),
    name: "  Food & Dining  ",
    monthlyBudget: 1200,
  });
  await category.validate();
  assert.equal(category.name, "Food & Dining");
  assert.equal(category.nameLower, "food & dining");

  category.name = "  Transport ";
  await category.validate();
  assert.equal(category.nameLower, "transport");
  assert.equal(category.toJSON().name, "Transport");
  assert.equal("nameLower" in category.toJSON(), false);
});
