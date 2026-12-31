import { shiftMonth, today } from "../finance";

export const isDemo = /^\/demo(?:\/|$)/.test(window.location.pathname);
export const demoUser = { fullName: "Demo account", uid: "demo" };
export const demoKey = "xpenzee.preview.v1";

// The preview has its own tab-scoped data. No demo action calls the server.
export function previewData() {
  const saved = sessionStorage.getItem(demoKey);
  if (saved) return JSON.parse(saved);

  const groups = [
    ["Food & dining", 10000, "Dinner with friends", "Lunch at work", "Coffee & snacks"],
    ["Shopping", 8000, "New sneakers", "Grocery run", "Home supplies"],
    ["Transport", 6000, "Uber ride", "Metro recharge", "Fuel"],
    ["Bills & utilities", 7000, "Electricity bill", "Broadband", "Mobile plan"],
    ["Entertainment", 4000, "Cinema tickets", "Live music", "Streaming plan"],
  ];
  const categories = groups.map(([name, monthlyBudget], id) => ({ id: String(id), name, monthlyBudget }));
  const amounts = [380, 650, 420, 1050, 1650, 720, 290, 540, 940, 710, 1250, 1950, 970,
    450, 620, 1180, 840, 530, 340, 780, 1520, 2250, 950, 480, 780, 640, 1250, 1650, 920, 350, 840];
  const order = [0, 2, 4, 1, 0, 2, 0, 4, 1, 3, 2, 0, 3, 4, 0, 1, 2, 0, 2, 3, 0, 1, 2, 0, 3, 4, 0, 1, 0, 2, 0];
  const expenses = [];
  for (let offset = 0; offset < 4; offset++) {
    const month = shiftMonth(today().slice(0, 7), -offset);
    const next = new Date(shiftMonth(month, 1) + "-01");
    const days = offset === 0 ? Number(today().slice(-2)) : new Date(next - 1).getUTCDate();
    for (let day = days; day > 0; day--) {
      const index = day - 1;
      const group = groups[order[(index + offset * 5) % order.length]];
      const amount = Math.round(amounts[(index + 4 * offset) % amounts.length] * [1, 1.16, 0.8, 1.06][offset]);
      const date = month + "-" + String(day).padStart(2, "0");
      expenses.push({ id: date, date, category: group[0], description: group[2 + (days - day) % 3], amount });
    }
  }
  return { categories, expenses };
}
