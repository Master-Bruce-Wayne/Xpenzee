import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiZap } from "react-icons/fi";

import api, { getApiErrorMessage } from "../api/client.js";
import ExpensePieChart from "../components/PieChart";
import ExpenseLineChart from "../components/LineChart";
import useFetchExpenses from "../hooks/useFetchExpenses";
import useExpensesAsCharts from "../hooks/useExpensesAsCharts";

const Dashboard = () => {
  const { user } = useSelector((state) => state.user);
  const uid = user?.uid;
  useFetchExpenses();
  const { chartData, loading, error } = useExpensesAsCharts();
  const { expenses } = useSelector((state) => state.expenses);

  const [aiEnabled, setAiEnabled] = useState(null);
  const [aiSummary, setAiSummary] = useState("");
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummaryError, setAiSummaryError] = useState("");

  // Cache key reflecting total number of expenses + total sum so edits/deletes refresh insights
  const summarySignature = useMemo(() => {
    const total = (expenses || []).reduce((sum, e) => sum + Number(e.amount), 0);
    return `summary_${uid}_${expenses.length}_${total}`;
  }, [uid, expenses]);

  useEffect(() => {
    if (!uid) return;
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
  }, [uid]);

  useEffect(() => {
    if (!uid || !aiEnabled || expenses.length === 0) return;

    const cached = sessionStorage.getItem(summarySignature);
    if (cached) {
      setAiSummary(cached);
      setAiSummaryError("");
      return;
    }

    let isMounted = true;
    async function fetchSummary() {
      setAiSummaryLoading(true);
      setAiSummaryError("");
      try {
        const { data } = await api.post("/ai/monthly-summary");
        if (!isMounted) return;
        const summary = data.summary || "";
        setAiSummary(summary);
        if (summary) sessionStorage.setItem(summarySignature, summary);
      } catch (err) {
        if (!isMounted) return;
        setAiSummaryError(
          getApiErrorMessage(err, "Could not load spending insights right now.")
        );
      } finally {
        if (isMounted) setAiSummaryLoading(false);
      }
    }

    fetchSummary();
    return () => {
      isMounted = false;
    };
  }, [uid, aiEnabled, expenses.length, summarySignature]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-gray-400 tracking-widest uppercase">
            Loading…
          </p>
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
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">
          Welcome back,{" "}
          <span className="text-indigo-400">
            {user?.fullName ?? "there"}
          </span>{" "}
          👋
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          Here&apos;s a summary of your spending.
        </p>
      </div>

      {/* AI Spending Insights Card */}
      {expenses.length > 0 && aiEnabled === true && (
        <div className="mb-8 p-5 bg-gradient-to-r from-indigo-950/30 to-slate-900/30 border border-indigo-500/10 rounded-2xl shadow-xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiZap className="text-indigo-400 text-7xl animate-pulse" />
          </div>

          <div className="relative z-10">
            <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <FiZap className="text-yellow-400 animate-bounce" /> AI Spending Insights
            </h3>

            {aiSummaryLoading ? (
              <div className="flex items-center gap-2 py-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                <p className="text-sm text-gray-400">Analyzing your spending behavior...</p>
              </div>
            ) : aiSummaryError ? (
              <p className="text-xs text-red-400/80">{aiSummaryError}</p>
            ) : (
              <p className="text-gray-300 text-sm md:text-base leading-relaxed font-medium">
                {aiSummary || "Add more expenses to see detailed monthly insights."}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Subtle notice when AI is not configured on the server */}
      {expenses.length > 0 && aiEnabled === false && (
        <div className="mb-8 p-4 bg-gray-900/60 border border-gray-800 rounded-xl flex items-center gap-2 text-xs text-gray-400">
          <FiZap className="text-gray-500 shrink-0" />
          <span>
            AI spending insights are disabled. Set <code className="text-gray-300">GEMINI_API_KEY</code> in <code className="text-gray-300">server/.env</code> to enable them.
          </span>
        </div>
      )}

      {/* Empty state */}
      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20 gap-3 text-center">
          <p className="text-gray-400 text-lg">No expenses recorded yet.</p>
          <Link
            to="/expense/add"
            className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition"
          >
            Add your first expense →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ExpensePieChart data={chartData} />
          <ExpenseLineChart data={chartData} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
