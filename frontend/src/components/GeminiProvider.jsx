import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { LuKeyRound } from "react-icons/lu";
import api from "../api/client";
import { GeminiContext } from "../api/gemini";
import { Dialog } from "./Shared";

export default function GeminiProvider({ children }) {
  const uid = useSelector((state) => state.user.user.uid);
  // The key belongs to this signed-in workspace. Keep it out of Redux,
  // persisted browser storage, Axios defaults and request URLs.
  const key = useRef("");
  const [connected, setConnected] = useState(false);
  const [open, setOpen] = useState(false);

  function disconnect() {
    key.current = "";
    setConnected(false);
    setOpen(false);
  }

  function connect(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("personal-key");
    const value = input.value.trim();
    if (!/^[!-~]{1,512}$/.test(value) || value.includes(",")) {
      input.setCustomValidity("Enter a key without spaces or commas.");
      input.reportValidity();
      return;
    }
    key.current = value;
    input.value = "";
    setConnected(true);
    setOpen(false);
  }

  async function request(action, body) {
    if (!key.current) throw new Error("Add your own Gemini key first.");
    const { data } = await api.post("/ai/" + action, body, {
      headers: { "X-Gemini-API-Key": key.current, "X-Xpenzee-User": uid },
    });
    return data;
  }

  return <GeminiContext.Provider value={{ connected, settings: () => setOpen(true), request }}>
    {children}
    {open && <Dialog title="Your Gemini key" close={() => setOpen(false)}>
      <form className="form" onSubmit={connect} autoComplete="off">
        <p>Use your own <a className="key-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio key</a>.
          Xpenzee keeps it in memory in this tab until you reload, sign out or disconnect.</p>
        <p>When you request insights, Google receives monthly totals and spending by category.
          Autofill sends the text you enter and your category names. Your Google API quota and charges apply.</p>
        <label>{connected ? "Replacement API key" : "Gemini API key"}
          <input type="password" name="personal-key" autoComplete="off" required maxLength={512}
            placeholder="Paste your key" onInput={(e) => e.target.setCustomValidity("")} />
        </label>
        <div className="actions">
          {connected && <button type="button" className="btn" onClick={disconnect}>Disconnect</button>}
          <button className="btn primary"><LuKeyRound />{connected ? "Replace key" : "Use key in this tab"}</button>
        </div>
      </form>
    </Dialog>}
  </GeminiContext.Provider>;
}
