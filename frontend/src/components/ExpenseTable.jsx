import { useState } from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { dayLabel, money } from "../finance";
import CategoryIcon from "./CategoryIcon";
import ConfirmDelete from "./ConfirmDelete";
import { Dialog } from "./Shared";
import ExpenseForm from "./ExpenseForm";

export default function ExpenseTable({ rows }) {
  const [deleting, setDeleting] = useState(null);
  const [editing, setEditing] = useState(null);
  return <>
    <table className="entries">
      <thead><tr>
        <th>Description</th><th>Category</th><th>Date</th><th>Amount</th><th aria-label="Actions" />
      </tr></thead>
      <tbody>{rows.map((entry) => <tr key={entry.id}>
        <td><div className="row">
          <CategoryIcon name={entry.category} />
          <div>{entry.description || entry.category}
            <small>{entry.category} · {dayLabel(entry.date)}</small>
          </div>
        </div></td>
        <td>{entry.category}</td>
        <td>{dayLabel(entry.date)}</td>
        <td>{money(entry.amount)}</td>
        <td><div className="row">
          <button className="icon" aria-label={"Edit " + (entry.description || entry.category)} onClick={() => setEditing(entry)}><LuPencil /></button>
          <button className="icon trash" aria-label={"Delete " + (entry.description || entry.category)} onClick={() => setDeleting(entry)}><LuTrash2 /></button>
        </div></td>
      </tr>)}</tbody>
    </table>
    {deleting && <ConfirmDelete entry={deleting} close={() => setDeleting(null)} />}
    {editing && <EditExpense entry={editing} close={() => setEditing(null)} />}
  </>;
}

function EditExpense({ entry, close }) {
  const [busy, setBusy] = useState(false);
  return <Dialog title="Edit expense" close={close} busy={busy}>
    <ExpenseForm entry={entry} close={close} onBusy={setBusy} />
  </Dialog>;
}
