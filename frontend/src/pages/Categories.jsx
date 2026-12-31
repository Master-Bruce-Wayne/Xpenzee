import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuPlus, LuPencil, LuTrash2, LuShapes } from "react-icons/lu";
import useLedger from "../hooks/useLedger";
import { money, today, inMonth, breakdown, sum } from "../finance";
import CategoryIcon from "../components/CategoryIcon";
import CategoryForm from "../components/CategoryForm";
import ConfirmDelete from "../components/ConfirmDelete";
import { PageTitle } from "../components/Shared";

export default function Categories() {
  const { categories, expenses } = useLedger();
  const [params, setParams] = useSearchParams();
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get("month")) ? params.get("month") : today().slice(0, 7);
  const [form, setForm] = useState(params.has("new") ? {} : null);
  const [deleting, setDeleting] = useState(null);
  const groups = breakdown(inMonth(expenses, month));
  const totals = new Map(groups.map((item) => [item.name.toLowerCase(), item.amount]));
  const unbudgeted = groups.filter((g) => !categories.some((c) => c.name.toLowerCase() === g.name.toLowerCase()));
  function close() {
    setForm(null);
    if (params.has("new")) setParams({ month }, { replace: true });
  }

  return <>
    <PageTitle month={month} onMonth={(month) => setParams({ month })}
      action={<button className="btn primary" onClick={() => setForm({})}><LuPlus />New category</button>}>
      Categories
    </PageTitle>
    <section className="panel budgets">
      <div className="row spread"><h2>Monthly budgets</h2><b>{money(sum(categories, "monthlyBudget"))} total</b></div>
      {categories.length ? categories.map((category) => {
        const { id, name, monthlyBudget } = category;
        const amount = totals.get(name.toLowerCase()) || 0;
        const used = amount / monthlyBudget * 100;
        return <article key={id} className="budget-line">
          <h3 className="row"><CategoryIcon name={name} />{name}</h3>
          <div className="allocation">
            <div className="row spread"><span>{money(amount)} of {money(monthlyBudget)}</span>
              <b className={used > 100 ? "danger-text" : ""}>
                {used > 100 ? money(amount - monthlyBudget) + " over" : Math.round(used) + "% used"}
              </b>
            </div>
            <div className={"meter" + (used > 100 ? " exceeded" : "")}>
              <span style={{ width: Math.min(100, used) + "%" }} />
            </div>
          </div>
          <div className="row">
            <button className="icon" aria-label={"Edit " + name} onClick={() => setForm({ entry: category })}><LuPencil /></button>
            <button className="icon trash" aria-label={"Delete " + name} onClick={() => setDeleting(category)}><LuTrash2 /></button>
          </div>
        </article>;
      }) : <div className="empty"><LuShapes /><h2>Set up your first budget</h2>
        <p>Create a category and choose a monthly spending limit.</p></div>}
      {unbudgeted.length > 0 && <p className="note">{money(sum(unbudgeted))} spent outside these categories is included in the dashboard total.</p>}
    </section>
    {form && <CategoryForm {...form} close={close} />}
    {deleting && <ConfirmDelete entry={deleting} close={() => setDeleting(null)} />}
  </>;
}
