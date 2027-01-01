import { test } from "node:test";
import assert from "node:assert/strict";
import { sum, breakdown, inMonth, shiftMonth, trend, money, monthQuery, newExpenseDate } from "../src/finance.js";

const rows = [
  { date: "2024-02-29T00:00:00.000Z", category: "Food", amount: 2.1 },
  { date: "2024-02-29", category: "food", amount: 1.2 },
  { date: "2024-02-07", category: "Transport", amount: 10 },
  { date: "2024-02-08", category: "Food", amount: 1 },
  { date: "2024-03-01", category: "Travel", amount: 500 },
];
const february = inMonth(rows, "2024-02");

test("calendar months use UTC dates and cross year boundaries", () => {
  assert.equal(february.length, 4);
  assert.equal(shiftMonth("2025-01", -1), "2024-12");
  assert.equal(shiftMonth("2024-12", 1), "2025-01");
});

test("a selected month survives navigation even when the expense defaults to today", () => {
  const current = "2027-01-16";
  assert.equal(monthQuery("2026-12"), "?month=2026-12");
  assert.equal(newExpenseDate("2026-12", current), "2026-12-01");
  assert.equal(monthQuery("2027-01"), "?month=2027-01");
  assert.equal(newExpenseDate("2027-01", current), current);
});

test("all months and invalid month parameters use today without adding a filter", () => {
  for (const value of [null, "", "0000-01", "2026-00", "2026-13", "2026-12&remaining=1"]) {
    assert.equal(monthQuery(value), "");
    assert.equal(newExpenseDate(value, "2027-01-16"), "2027-01-16");
  }
});

test("totals keep paise and group category names case-insensitively", () => {
  assert.equal(sum(february), 14.3);
  assert.equal(money(123456.25), "₹1,23,456.25");
  assert.deepEqual(breakdown(february), [
    { name: "Transport", amount: 10 },
    { name: "Food", amount: 4.3 },
  ]);
});

test("daily and weekly totals include empty periods and leap day", () => {
  const days = trend(february, "2024-02", false);
  assert.equal(days.length, 29);
  assert.equal(days[0].amount, 0);
  assert.equal(days[28].amount, 3.3);
  assert.equal(sum(days), sum(february));
  assert.deepEqual(trend(february, "2024-02", true).map((row) => row.amount), [10, 1, 0, 0, 3.3]);
});
