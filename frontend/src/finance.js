const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function money(value) {
  return "₹" + rupees.format(value);
}

export function sum(rows, key = "amount") {
  return rows.reduce((total, row) => total + Math.round(row[key] * 100), 0) / 100;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

const validMonth = /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/;

export function monthQuery(month) {
  return validMonth.test(month) ? "?month=" + month : "";
}

export function newExpenseDate(month, current = today()) {
  return validMonth.test(month) && !current.startsWith(month) ? month + "-01" : current;
}

export function shiftMonth(month, offset) {
  const date = new Date(month + "-01T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function monthLabel(month, format = "long") {
  return new Date(month + "-01").toLocaleDateString("en-GB", {
    month: format, year: "numeric", timeZone: "UTC",
  });
}

export function dayLabel(date) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

export function inMonth(expenses, month) {
  return expenses.filter((entry) => entry.date.startsWith(month));
}

export function breakdown(rows) {
  const groups = new Map();
  for (const { category, amount } of rows) {
    const key = category.toLowerCase();
    if (!groups.has(key)) groups.set(key, { name: category, amount: 0 });
    groups.get(key).amount += Math.round(amount * 100);
  }
  return Array.from(groups.values(), ({ name, amount }) => ({ name, amount: amount / 100 }))
    .sort((a, b) => b.amount - a.amount);
}

export function trend(rows, month, weekly) {
  const start = new Date(month + "-01");
  const length = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  const monthName = start.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  const size = weekly ? 7 : 1;
  const days = month === today().slice(0, 7)
    ? Math.max(Number(today().slice(-2)), ...rows.map((e) => Number(e.date.slice(8, 10))))
    : length;
  const items = Array.from({ length: Math.ceil(days / size) }, (_, i) => {
    const first = i * size + 1;
    const label = weekly ? first + "–" + Math.min(days, first + 6) : first;
    return { label: label + " " + monthName, amount: 0 };
  });
  for (const row of rows) {
    const day = Number(row.date.slice(8, 10));
    items[Math.floor((day - 1) / size)].amount += Math.round(row.amount * 100);
  }
  return items.map((item) => ({ ...item, amount: item.amount / 100 }));
}
