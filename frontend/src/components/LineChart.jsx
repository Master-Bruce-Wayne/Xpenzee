import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { money, trend } from "../finance";

function TooltipContent({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { label, amount } = payload[0].payload;
  return <div className="tip">{label}<strong>{money(amount)}</strong></div>;
}

export default function SpendingTrend({ rows, month }) {
  const [weekly, setWeekly] = useState(false);
  const data = trend(rows, month, weekly);
  const max = Math.max(...data.map((point) => point.amount), 1);
  const magnitude = 10 ** Math.floor(Math.log10(max / 4));
  const step = Math.ceil(max / 4 / magnitude) * magnitude;
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(i * step * 100) / 100);
  return <section className="panel trend">
    <div className="row spread">
      <h2>Spending trend</h2>
      <div className="switch">
        <button onClick={() => setWeekly(false)} aria-pressed={!weekly}>Daily</button>
        <button onClick={() => setWeekly(true)} aria-pressed={weekly}>Weekly</button>
      </div>
    </div>
    <div className="plot" key={month + weekly}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
          <defs>
            <linearGradient id="blush" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--pink)" stopOpacity=".37" />
              <stop offset="100%" stopColor="var(--pink)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={13}
            minTickGap={18} interval="equidistantPreserveStart" tick={{ fill: "var(--muted)", fontSize: 12 }} height={34} />
          <YAxis ticks={ticks} domain={[0, step * 4]} axisLine={false} tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 12 }} width={53} tickMargin={10}
            tickFormatter={(n) => n >= 100000 ? "₹" + +(n / 100000).toFixed(1) + "L" : n >= 1000 ? "₹" + +(n / 1000).toFixed(2) + "k" : money(n)} />
          <Tooltip cursor={{ stroke: "var(--muted)", strokeDasharray: "4 4" }} content={<TooltipContent />} />
          <Area type="monotone" dataKey="amount" stroke="var(--pink)" strokeWidth={3}
            dot={data.length === 1} activeDot={{ r: 5, strokeWidth: 2 }} fill="url(#blush)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>;
}
