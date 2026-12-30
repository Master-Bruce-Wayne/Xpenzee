import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import api, { getApiErrorMessage } from "../api/client.js";
import ExpenseTable from "../components/ExpenseTable";
import useFetchExpenses from "../hooks/useFetchExpenses";
import { updateCategorySpent } from "../redux/categoriesSlice.js";
import { removeExpense } from "../redux/expenseSlice.js";

function isInCurrentUTCMonth(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth()
  );
}

const Expenses = () => {
  const dispatch = useDispatch();

  useFetchExpenses();
  const { expenses, loading, error } = useSelector((state) => state.expenses);

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.category}" expense of ₹${expense.amount}?`)) return;
    try {
      await api.delete(`/expenses/${expense.id}`);

      if (isInCurrentUTCMonth(expense.date)) {
        dispatch(
          updateCategorySpent({
            categoryName: expense.category,
            amount: -Number(expense.amount),
          })
        );
      }

      dispatch(removeExpense(expense.id));
      toast.success("Expense deleted.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to delete expense."));
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-gray-400 tracking-widest uppercase">Loading…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">All Expenses</h1>
          <p className="text-gray-400 text-sm mt-1">
            {expenses.length} {expenses.length === 1 ? "entry" : "entries"} found
          </p>
        </div>
        <Link
          to="/expense/add"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition"
        >
          + Add New
        </Link>
      </div>

      {expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20 gap-3 text-center">
          <p className="text-gray-400 text-lg">No expenses yet.</p>
          <Link
            to="/expense/add"
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition"
          >
            Add your first expense →
          </Link>
        </div>
      ) : (
        <ExpenseTable data={expenses} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default Expenses;
