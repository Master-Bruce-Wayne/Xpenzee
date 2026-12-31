import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuPlus, LuSparkles } from "react-icons/lu";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "../api/client";
import { useGemini } from "../api/gemini";
import { today } from "../finance";
import useLedger from "../hooks/useLedger";
import CategoryForm from "./CategoryForm";

export default function ExpenseForm({ entry, close, onBusy, onSaved }) {
  const { categories, save } = useLedger();
  const { connected, request } = useGemini();
  const [params] = useSearchParams();
  const month = params.get("month");
  const initialDate = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && !today().startsWith(month)
    ? month + "-01" : today();
  const [date, setDate] = useState(entry?.date.slice(0, 10) || initialDate);
  const [category, setCategory] = useState(entry?.category || "");
  const [description, setDescription] = useState(entry?.description || "");
  const [amount, setAmount] = useState(entry?.amount ?? "");
  const [suggested, setSuggested] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const options = categories.map((c) => c.name);
  if (entry && !options.includes(entry.category)) options.push(entry.category);

  async function autofill(e) {
    e.preventDefault();
    setParsing(true);
    setError("");
    try {
      const { parsed } = await request("parse-expense", { text });
      if (!parsed) throw new Error("Try describing the amount and what you bought.");
      if (parsed.amount > 0) setAmount(parsed.amount);
      if (parsed.description) setDescription(parsed.description.slice(0, 200));
      if (parsed.date) setDate(parsed.date);
      const name = parsed.category?.trim();
      if (name) {
        const match = options.find((c) => c.toLowerCase() === name.toLowerCase());
        setCategory(match || "");
        if (!match) setSuggested(name.slice(0, 30));
      }
      setText("");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setParsing(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    onBusy?.(true);
    setError("");
    try {
      await save("expenses", { date, amount: Number(amount), category, description: description.trim() }, entry?.id);
      toast.success(entry ? "Expense updated" : "Expense added");
      if (onSaved) onSaved(date);
      else close();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setBusy(false);
      onBusy?.(false);
    }
  }

  return <>
    {connected && !entry && <form className="autofill" onSubmit={autofill}>
      <label htmlFor="quick">Describe the expense for AI autofill</label>
      <div className="row">
        <input id="quick" value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
          placeholder="Spent ₹350 on lunch yesterday" />
        <button disabled={!text.trim() || busy || parsing} className="btn"><LuSparkles />{parsing ? "Reading…" : "Autofill"}</button>
      </div>
    </form>}
    <form className="form" onSubmit={submit}>
      <label>Amount (₹)
        <input className="amount" type="number" step="0.01" min="0.01" inputMode="decimal" required
          value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
      </label>
      <div>
        <div className="row spread">
          <label htmlFor="category">Category</label>
          <button type="button" className="text-link" onClick={() => setSuggested("")}><LuPlus />New category</button>
        </div>
        <select id="category" required value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{options.length ? "Select a category" : "Create a category first"}</option>
          {options.map((name) => <option key={name}>{name}</option>)}
        </select>
      </div>
      <label>Date<input type="date" required min="0001-01-01" max="9999-12-31"
        value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Description <span>(optional)</span><input value={description} onChange={(e) => setDescription(e.target.value)}
        maxLength={200} placeholder="e.g. Lunch with friends" /></label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="btn" disabled={busy} onClick={close}>Cancel</button>
        <button className="btn primary" disabled={busy || parsing || !options.length}>
          {busy ? "Saving…" : entry ? "Save changes" : "Save expense"}
        </button>
      </div>
    </form>
    {suggested !== null && <CategoryForm suggested={suggested} close={() => setSuggested(null)} onSave={setCategory} />}
  </>;
}
