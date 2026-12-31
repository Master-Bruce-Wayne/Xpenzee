import Insights from "../components/Insights";
import { useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { LuArrowRight, LuArrowDownRight, LuArrowUpRight, LuWallet, LuPiggyBank, LuReceiptText } from "react-icons/lu";

import { isDemo } from "../api/demo";
import { money, inMonth, shiftMonth, sum, today } from "../finance";
import { Engraving, PageTitle } from "../components/Shared";
import SpendingTrend from "../components/LineChart";
import CategoryChart from "../components/PieChart";
import ExpenseTable from "../components/ExpenseTable";

function Budget({ budget, spent, month }) {
  const balance = Math.round((budget - spent) * 100) / 100;
  const percent = budget ? Math.round(100 * spent / budget) : 0;
  return <section className="panel budget">
    <div className="row spread">
      <h2 className="row"><LuPiggyBank />Monthly budget</h2>
      <Link className="text-link" to={"/categories?month=" + month}>Manage <LuArrowUpRight /></Link>
    </div>
    {budget ? <>
      <div className="budget-figures">
        <strong>{money(budget)}</strong>
        <span className={balance < 0 ? "danger-text" : ""}>{money(Math.abs(balance))} {balance < 0 ? "over budget" : "left"}</span>
      </div>
      <div className={"meter" + (balance < 0 ? " exceeded" : "")}>
        <span style={{ width: Math.min(100, 100 * spent / budget) + "%" }} />
      </div>
      <p>{percent}% used</p>
    </> : <p>Set a monthly limit for each category to see how much you have left.</p>}
  </section>;
}

export default function Dashboard() {
  const { expenses, categories, revision } = useSelector((state) => state.ledger);
  const [params, setParams] = useSearchParams();
  const current = today().slice(0, 7);
  const initial = isDemo && Number(today().slice(-2)) < 8 ? shiftMonth(current, -1) : current;
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get("month")) ? params.get("month") : initial;
  const rows = inMonth(expenses, month);
  const previous = inMonth(expenses, shiftMonth(month, -1));
  const spent = sum(rows);
  const last = sum(previous);
  const change = last ? Math.round((spent - last) / last * 1000) / 10 : null;
  const budget = sum(categories, "monthlyBudget");

  return <>
    <PageTitle month={month} onMonth={(month) => setParams({ month })}>Monthly overview</PageTitle>
    <div className="overview">
      <section className="panel total">
        <Engraving />
        <h2 className="row"><LuWallet />Total spent</h2>
        <strong>{money(spent)}</strong>
        <div className="row comparison">
          {last ? <>
            <b>{change < 0 ? <LuArrowDownRight /> : change > 0 ? <LuArrowUpRight /> : null}
              {Math.abs(change)}%</b> vs last month
          </> : <>{rows.length} {rows.length === 1 ? "expense" : "expenses"} this month</>}
        </div>
      </section>
      <Budget budget={budget} spent={spent} month={month} />
      {rows.length > 0 ? <>
        <SpendingTrend rows={rows} month={month} />
        <CategoryChart rows={rows} month={month} />
        {!isDemo && <Insights key={month + revision} month={month} />}
        <section className="panel recent">
          <div className="row spread">
            <h2>Recent expenses</h2>
            <Link className="text-link" to={"/expense?month=" + month}>View all <LuArrowRight /></Link>
          </div>
          <ExpenseTable rows={rows.slice(0, 5)} />
        </section>
      </> : <section className="panel empty">
        <LuReceiptText /><h2>No expenses for this month</h2>
        <p>{categories.length ? "Add an expense or choose another month to see your spending." : "Create your first category and set its monthly budget."}</p>
        <Link className="btn" to={categories.length ? "/expense/add?month=" + month : "/categories?new=1"}>
          {categories.length ? "Add an expense" : "Create category"}<LuArrowRight />
        </Link>
      </section>}
    </div>
  </>;
}
