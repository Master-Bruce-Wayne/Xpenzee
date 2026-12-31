import { test } from "node:test";
import assert from "node:assert/strict";
import { sum, breakdown, inMonth, shiftMonth, trend, money } from "../src/finance.js";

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
