import { useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell } from "recharts";
import { breakdown, money, sum } from "../finance";

const colors = ["#ff79ae", "#b19afb", "#ffb162", "#6ccbc1", "#8aafff", "#d7d766"];

export default function CategoryChart({ rows, month }) {
  const [selected, setSelected] = useState(null);
  const groups = breakdown(rows);
  const total = sum(groups);
  const shown = groups.length > 6
    ? [...groups.slice(0, 5), { name: "Remaining categories", amount: sum(groups.slice(5)), combined: true }]
    : groups;
  const active = shown[selected];
  return <section className="panel distribution">
    <h2>Spending by category</h2>
    <div className="distribution-body">
      <div className="category-ring" aria-hidden="true">
        <PieChart width={208} height={208}>
          <Pie data={shown} dataKey="amount" startAngle={90} endAngle={-270}
            innerRadius={73} outerRadius={100} stroke="none" cornerRadius={4}
            paddingAngle={shown.length > 1 ? 2 : 0} isAnimationActive={false}
            onMouseEnter={(_, index) => setSelected(index)} onMouseLeave={() => setSelected(null)}>
            {shown.map((group, i) => <Cell key={i} fill={colors[i]} opacity={!active || selected === i ? 1 : 0.45} />)}
          </Pie>
        </PieChart>
        <div className="ring-label">
          <strong>{active ? Math.round(active.amount / total * 100) + "%" : groups.length}</strong>
          <span>{active ? active.name : groups.length === 1 ? "Category" : "Categories"}</span>
        </div>
      </div>
      <div className="legend">
        {shown.map((item, i) => <Link key={i}
          to={"/expense?" + new URLSearchParams(item.combined ? { month, remaining: "1" } : { month, category: item.name })}
          onMouseEnter={() => setSelected(i)} onMouseLeave={() => setSelected(null)}
          onFocus={() => setSelected(i)} onBlur={() => setSelected(null)}>
          <i style={{ background: colors[i] }} />
          <span>{item.name}</span>
          <b>{money(item.amount)}</b>
        </Link>)}
      </div>
    </div>
  </section>;
}
