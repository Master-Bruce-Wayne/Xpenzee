import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { createExpense, updateExpense } from "../src/controllers/expenseController.js";
import { Expense } from "../src/models/Expense.js";

const user = { _id: new mongoose.Types.ObjectId() };
const params = { id: new mongoose.Types.ObjectId().toString() };
const fields = { category: "Travel", amount: 20 };

async function request(controller, body) {
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
    },
  };
  await controller({ user, params, body }, res, assert.ifError);
  return res;
}

function existingExpense(t) {
  const expense = new Expense({ ...fields, user: user._id, date: "2025-01-01" });
  t.mock.method(Expense, "findOne", async () => expense);
  t.mock.method(expense, "save", async () => expense);
  return expense;
}

for (const date of ["2025-02-29", "2025-04-31", "2025-13-01", "2025-02-29T10:00:00Z"]) {
  test(`rejects ${date} without creating or changing an expense`, async (t) => {
    const create = t.mock.method(Expense, "create", async (data) => new Expense(data));
    const expense = existingExpense(t);
    const original = expense.toJSON();

    const created = await request(createExpense, { ...fields, date });
    assert.equal(created.statusCode, 400);
    assert.equal(create.mock.callCount(), 0);

    const updated = await request(updateExpense, { amount: 30, date });
    assert.equal(updated.statusCode, 400);
    assert.equal(expense.save.mock.callCount(), 0);
    assert.deepEqual(expense.toJSON(), original);
  });
}

for (const [date, expected] of [
  ["2024-02-29", "2024-02-29T00:00:00.000Z"],
  ["2024-02-29T23:30:00-03:00", "2024-03-01T02:30:00.000Z"],
]) {
  test(`keeps the correct instant for ${date} on create and update`, async (t) => {
    t.mock.method(Expense, "create", async (data) => new Expense(data));
    const created = await request(createExpense, { ...fields, date });
    assert.equal(created.statusCode, 201);
    assert.equal(created.body.expense.date.toISOString(), expected);

    const expense = existingExpense(t);
    const updated = await request(updateExpense, { date });
    assert.equal(updated.statusCode, 200);
    assert.equal(expense.save.mock.callCount(), 1);
    assert.equal(expense.date.toISOString(), expected);
  });
}

test("keeps the original date on a partial update", async (t) => {
  const expense = existingExpense(t);
  const updated = await request(updateExpense, { amount: 30 });
  assert.equal(updated.statusCode, 200);
  assert.equal(expense.save.mock.callCount(), 1);
  assert.equal(expense.amount, 30);
  assert.equal(expense.date.toISOString(), "2025-01-01T00:00:00.000Z");
});
