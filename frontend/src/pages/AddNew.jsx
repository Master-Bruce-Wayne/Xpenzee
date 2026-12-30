import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { FiZap } from "react-icons/fi";

import api, { getApiErrorMessage } from "../api/client.js";
import useFetchCategories from "../hooks/useFetchCategories.js";
import { addCategory, updateCategorySpent } from "../redux/categoriesSlice.js";
import { addExpense } from "../redux/expenseSlice.js";

function isInCurrentUTCMonth(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth()
  );
}

const AddNew = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  useFetchCategories();
  const { categories, loading: categoriesLoading } = useSelector(
    (state) => state.categories
  );

  useEffect(() => {
    let isMounted = true;
    async function checkAI() {
      try {
        const { data } = await api.get("/ai/status");
        if (isMounted) setAiEnabled(Boolean(data.enabled));
      } catch {
        if (isMounted) setAiEnabled(false);
      }
    }
    checkAI();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAiAutofill = async () => {
    if (!aiInput.trim()) {
      toast.warn("Please enter some text first!");
      return;
    }

    setAiLoading(true);
    try {
      const { data } = await api.post("/ai/parse-expense", { text: aiInput });
      const parsed = data?.parsed;

      if (!parsed) {
        toast.error("Could not parse spending details. Try another sentence.");
        return;
      }

      if (parsed.isNewCategory && parsed.category) {
        const catName = parsed.category.trim();
        const exists = (categories || []).some(
          (c) => c.name.toLowerCase() === catName.toLowerCase()
        );

        if (!exists) {
          toast.info(`Creating new category: "${catName}"...`);
          const catRes = await api.post("/categories", {
            name: catName,
            monthlyBudget: 2000,
          });
          dispatch(addCategory(catRes.data.category));
        }
      }

      if (parsed.amount !== null && parsed.amount !== undefined && parsed.amount > 0) {
        setValue("amount", parsed.amount);
      }
      if (parsed.description) setValue("description", parsed.description);
      if (parsed.date) setValue("date", parsed.date);
      if (parsed.category) {
        // Allow newly created category option to render before setting select value
        setTimeout(() => setValue("category", parsed.category.trim()), 0);
      }

      toast.success("Form autofilled by AI!");
      setAiInput("");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to parse text. Please try again."));
    } finally {
      setAiLoading(false);
    }
  };

  async function onSubmit(data) {
    try {
      const res = await api.post("/expenses", {
        category: data.category,
        description: data.description || "",
        amount: Number(data.amount),
        date: data.date,
      });

      const created = res.data.expense;
      if (isInCurrentUTCMonth(created.date)) {
        dispatch(
          updateCategorySpent({
            categoryName: created.category,
            amount: Number(created.amount),
          })
        );
      }
      dispatch(addExpense(created));

      toast.success("Expense added!");
      navigate("/expense");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to add expense. Please try again."));
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 p-6">
      <div className="bg-gray-900 border border-gray-800 text-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-1 text-center">Add New Expense</h2>
        <p className="text-gray-400 text-sm text-center mb-6">
          Record a new spending entry
        </p>

        {/* AI Autofill Card */}
        {aiEnabled === true && (
          <div className="bg-gray-950/40 border border-gray-800 rounded-xl p-4 mb-5">
            <label className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FiZap className="animate-pulse text-yellow-400" /> AI Autofill (Quick entry)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="e.g. spent 350 on lunch with friends yesterday"
                className="flex-grow p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                disabled={aiLoading}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAiAutofill();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAiAutofill}
                disabled={aiLoading}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg transition whitespace-nowrap flex items-center justify-center min-w-[80px]"
              >
                {aiLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  "Autofill"
                )}
              </button>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">
              Tip: Relative days like &quot;yesterday&quot;, &quot;last Friday&quot; are automatically resolved.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Category
            </label>
            {categoriesLoading ? (
              <div className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-500 text-sm">
                Loading categories…
              </div>
            ) : (
              <select
                {...register("category", { required: "Category is required" })}
                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="">-- Select a category --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
            {errors.category && (
              <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Description <span className="text-gray-500">(optional)</span>
            </label>
            <input
              {...register("description")}
              type="text"
              placeholder="e.g. Lunch at café"
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Date
            </label>
            <input
              {...register("date", { required: "Date is required" })}
              type="date"
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition [color-scheme:dark]"
            />
            {errors.date && (
              <p className="text-red-400 text-xs mt-1">{errors.date.message}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Amount (₹)
            </label>
            <input
              {...register("amount", {
                required: "Amount is required",
                min: { value: 1, message: "Amount must be greater than 0" },
              })}
              type="number"
              step="any"
              placeholder="0"
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            {errors.amount && (
              <p className="text-red-400 text-xs mt-1">{errors.amount.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || categoriesLoading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition text-sm mt-2"
          >
            {isSubmitting ? "Saving…" : "Add Expense"}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          View all expenses?{" "}
          <Link to="/expense" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
            Go to History
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AddNew;
