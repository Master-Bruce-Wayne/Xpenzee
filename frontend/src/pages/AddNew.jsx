import { useNavigate, useSearchParams } from "react-router-dom";
import ExpenseForm from "../components/ExpenseForm";
import { monthQuery } from "../finance";

export default function AddNew() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const showExpenses = (month) => navigate("/expense" + monthQuery(month));
  return <section className="panel entry-panel">
    <h1>Add expense</h1>
    <ExpenseForm close={() => showExpenses(params.get("month"))}
      onSaved={(date) => showExpenses(date.slice(0, 7))} />
  </section>;
}
