import { useNavigate } from "react-router-dom";
import ExpenseForm from "../components/ExpenseForm";

export default function AddNew() {
  const navigate = useNavigate();
  return <section className="panel entry-panel">
    <h1>Add expense</h1>
    <ExpenseForm close={() => navigate("/expense")}
      onSaved={(date) => navigate("/expense?month=" + date.slice(0, 7))} />
  </section>;
}
