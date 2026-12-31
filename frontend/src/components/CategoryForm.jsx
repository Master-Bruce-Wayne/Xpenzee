import { useState } from "react";
import { toast } from "react-toastify";
import useLedger from "../hooks/useLedger";
import { getApiErrorMessage } from "../api/client";
import { Dialog } from "./Shared";

export default function CategoryForm({ entry, suggested = "", close, onSave }) {
  const { save, categories } = useLedger();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = form.get("name").trim();
    const monthlyBudget = Number(form.get("budget"));
    if (!name) return setError("Enter a category name.");
    if (categories.some((c) => c.id !== entry?.id && c.name.toLowerCase() === name.toLowerCase())) {
      return setError("This category already exists.");
    }
    setBusy(true);
    try {
      const result = await save("categories", { name, monthlyBudget }, entry?.id);
      toast.success(entry ? "Category updated" : "Category created");
      onSave?.(result.name);
      close();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setBusy(false);
    }
  }
  return <Dialog title={entry ? "Edit category" : "New category"} close={close} busy={busy}>
    <form className="form" onSubmit={submit}>
      <label>Category name<input name="name" defaultValue={entry?.name || suggested}
        required maxLength={30} placeholder="e.g. Groceries" /></label>
      <label>Monthly budget (₹)<input type="number" name="budget" min="1" step="0.01" inputMode="decimal"
        required defaultValue={entry?.monthlyBudget} placeholder="0.00" /></label>
      {entry && <p>Changes apply to all months, including previous expenses.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="btn" disabled={busy} onClick={close}>Cancel</button>
        <button className="btn primary" disabled={busy}>{busy ? "Saving…" : entry ? "Save changes" : "Create category"}</button>
      </div>
    </form>
  </Dialog>;
}
