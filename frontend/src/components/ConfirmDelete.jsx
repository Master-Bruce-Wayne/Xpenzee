import { useState } from "react";
import { toast } from "react-toastify";
import { Dialog } from "./Shared";
import useLedger from "../hooks/useLedger";
import { getApiErrorMessage } from "../api/client";
import { money } from "../finance";

export default function ConfirmDelete({ entry, close }) {
  const { remove } = useLedger();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const category = Boolean(entry.name);

  async function confirm() {
    setBusy(true);
    try {
      await remove(category ? "categories" : "expenses", entry.id);
      toast.success(category ? "Category deleted" : "Expense deleted");
      close();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Dialog
      title={category ? "Delete category?" : "Delete expense?"}
      close={close}
      busy={busy}
      dismissOnBackdrop
    >
      <p>
        {category
          ? "Remove “" + entry.name + "” and its budget? Existing expenses will keep this label."
          : "Remove “" + (entry.description || entry.category) + "” for " + money(entry.amount) + "? This can’t be undone."}
      </p>

      {error && <p role="alert">{error}</p>}

      <div className="actions">
        <button className="btn" disabled={busy} onClick={close}>
          Cancel
        </button>
        <button className="btn danger" disabled={busy} onClick={confirm}>
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Dialog>
  );
}
