import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuPlus, LuX, LuMoon, LuSun } from "react-icons/lu";
import { monthLabel, shiftMonth, today } from "../finance";

export function Brand() {
  return <Link className="brand" to="/"><img src="/xpenzee.svg" width="36" height="36" alt="" />Xpenzee</Link>;
}

export function ThemeButton() {
  const [dark, setDark] = useState(() => localStorage.getItem("xpenzee.theme") === "dark");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("xpenzee.theme", dark ? "dark" : "light");
  }, [dark]);
  const title = dark ? "Use light theme" : "Use dark theme";
  return <button className="icon" title={title} aria-label={title} onClick={() => setDark(!dark)}>
    {dark ? <LuSun /> : <LuMoon />}
  </button>;
}

// A family of offset curves, like the fine lines on a banknote.
export function Engraving() {
  return <svg className="engraving" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 46 }, (_, i) =>
      <path key={i} d={`M ${-90 + i * 6} 255 C ${190 + i * 3} ${260 - i * 9}, ${112 + i * 5} ${-54 + i * 10}, 430 ${22 - i * 3}`} />
    )}
  </svg>;
}

export function MonthPicker({ month, onChange }) {
  const input = useRef(null);
  return <div className="month-picker">
    <button className="icon" aria-label="Previous month" disabled={month === "0001-01"}
      onClick={() => onChange(shiftMonth(month, -1))}><LuChevronLeft /></button>
    <label>
      <LuCalendarDays />{monthLabel(month)}
      <input aria-label="Choose month" type="month" ref={input} value={month} min="0001-01" max="9999-12"
        onClick={() => input.current.showPicker?.()}
        onChange={(e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) onChange(e.target.value); }} />
    </label>
    <button className="icon" aria-label="Next month" disabled={month === "9999-12"}
      onClick={() => onChange(shiftMonth(month, 1))}><LuChevronRight /></button>
  </div>;
}

export function PageTitle({ children, month, onMonth, action }) {
  const date = month && month !== today().slice(0, 7) ? "?month=" + month : "";
  return <div className="page-title">
    <h1>{children}</h1>
    {month && <MonthPicker month={month} onChange={onMonth} />}
    {action || <Link className="btn primary" to={"/expense/add" + date}><LuPlus />Add expense</Link>}
  </div>;
}

export function Dialog({ title, close, children, busy }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog ref={dialog} aria-labelledby={titleId} onCancel={(e) => {
    e.preventDefault();
    if (!busy) close();
  }}>
    <div className="row spread">
      <h2 id={titleId}>{title}</h2>
      <button className="icon" disabled={busy} aria-label="Close" onClick={close}><LuX /></button>
    </div>
    {children}
  </dialog>;
}
