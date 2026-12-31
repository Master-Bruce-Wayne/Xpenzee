import { useState } from "react";
import { LuSparkles } from "react-icons/lu";
import { getApiErrorMessage } from "../api/client";
import { useGemini } from "../api/gemini";

export default function Insights({ month }) {
  const { connected, settings, request } = useGemini();
  return <aside className="panel insight">
    <h2 className="row"><LuSparkles />Monthly insights</h2>
    {connected ? <Summary month={month} request={request} /> : <>
      <p>Use your own Gemini key to compare this month with the previous one.</p>
      <button className="btn" onClick={settings}>Add Gemini key</button>
    </>}
  </aside>;
}

function Summary({ month, request }) {
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const data = await request("monthly-summary", { month });
      setSummary(data.summary);
    } catch (err) {
      setError(getApiErrorMessage(err, "Couldn’t generate insights. Try again later."));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <p aria-live="polite" role={error ? "alert" : undefined}>{error || summary ||
      "Send monthly totals and category spending to Gemini using your key."}</p>
    <button className="btn" disabled={busy} onClick={generate}>
      {busy ? "Reviewing…" : summary ? "Refresh insights" : "Generate insights"}
    </button>
  </>;
}
