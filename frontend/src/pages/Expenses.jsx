import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuSearch, LuReceiptText } from "react-icons/lu";
import useLedger from "../hooks/useLedger";
import { money, sum, monthLabel, today, breakdown, inMonth } from "../finance";
import ExpenseTable from "../components/ExpenseTable";
import { PageTitle } from "../components/Shared";

export default function Expenses() {
  const { expenses, categories } = useLedger();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(25);
  const category = params.get("category") || "";
  const month = params.get("month") || "";
  const remaining = params.has("remaining")
    ? new Set(breakdown(inMonth(expenses, month)).slice(5).map((group) => group.name.toLowerCase()))
    : null;
  const months = [...new Set([today().slice(0, 7), ...expenses.map((e) => e.date.slice(0, 7))])].sort().reverse();
  const names = [...new Set([...categories.map((c) => c.name), ...expenses.map((e) => e.category)])].sort();
  const query = search.trim().toLowerCase();
  const rows = expenses.filter((e) => (!category || e.category.toLowerCase() === category.toLowerCase())
    && (!remaining || remaining.has(e.category.toLowerCase()))
    && e.date.startsWith(month) && (e.description + " " + e.category).toLowerCase().includes(query));

  function filter(key, value) {
    setLimit(25);
    const next = new URLSearchParams(params);
    next.delete("remaining");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return <>
    <PageTitle month={month}>Expenses</PageTitle>
    <section className="panel history">
      <div className="filters">
        <label className="search"><LuSearch /><input aria-label="Search expenses" type="search"
          value={search} onChange={(e) => { setSearch(e.target.value); setLimit(25); }} placeholder="Search expenses" /></label>
        <select aria-label="Category filter" value={remaining ? "_remaining" : category} onChange={(e) => filter("category", e.target.value)}>
          {remaining && <option value="_remaining">Remaining categories</option>}
          <option value="">All categories</option>
          {names.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Month filter" value={month} onChange={(e) => filter("month", e.target.value)}>
          <option value="">All months</option>
          {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
        </select>
      </div>
      <div className="row spread results" aria-live="polite">
        <span>{rows.length} {rows.length === 1 ? "expense" : "expenses"}</span>
        <b>Total {money(sum(rows))}</b>
      </div>
      {rows.length ? <>
        <ExpenseTable rows={rows.slice(0, limit)} />
        {limit < rows.length && <button className="btn more" onClick={() => setLimit(limit + 25)}>Show more expenses</button>}
      </> : <div className="empty"><LuReceiptText /><h2>{expenses.length ? "No matching expenses" : "No expenses yet"}</h2>
        {expenses.length > 0 && <button className="btn" onClick={() => { setSearch(""); setParams({}); }}>Clear filters</button>}
      </div>}
    </section>
  </>;
}
