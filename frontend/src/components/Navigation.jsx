import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { LuLayoutDashboard, LuReceiptText, LuShapes, LuLogOut, LuChevronDown, LuRotateCcw, LuKeyRound } from "react-icons/lu";
import { useGemini } from "../api/gemini";
import { toast } from "react-toastify";
import { Brand, ThemeButton } from "./Shared";
import api from "../api/client";
import { isDemo, demoKey } from "../api/demo";
import { clearUser } from "../redux/userSlice";

export default function Navigation() {
  const user = useSelector((s) => s.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const profile = useRef(null);
  const gemini = useGemini();

  useEffect(() => {
    function close(e) {
      if (!profile.current.contains(e.target) || e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  async function signOut() {
    if (isDemo) {
      window.location.assign("/login");
      return;
    }
    try {
      await api.post("/auth/logout");
      sessionStorage.removeItem("summary_" + user.uid);
      dispatch(clearUser());
      navigate("/login", { replace: true });
    } catch {
      toast.error("Couldn’t sign out. Check your connection and try again.");
    }
  }

  return <header className="topbar">
    <div className="wrap topbar-content">
      <Brand />
      <nav aria-label="Main">
        <NavLink to="/" end><LuLayoutDashboard />Dashboard</NavLink>
        <NavLink to="/expense"><LuReceiptText />Expenses</NavLink>
        <NavLink to="/categories"><LuShapes />Categories</NavLink>
      </nav>
      <div className="account row">
        <ThemeButton />
        <div ref={profile} className="profile">
          <button className="row" aria-label={"Account menu, " + user.fullName}
            aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="avatar">{user.fullName.split(/\s+/).slice(0, 2).map((word) => word[0]).join("")}</span>
            <span className="profile-name">{isDemo ? <>Demo<span className="demo-suffix"> account</span></> : user.fullName}</span><LuChevronDown />
          </button>
          {open && <div className="menu">
            {isDemo ? <>
              <p>Sample data. Changes stay in this tab.</p>
              <button onClick={() => {
                sessionStorage.removeItem(demoKey);
                window.location.assign("/demo/");
              }}><LuRotateCcw />Reset demo</button>
            </> : <>
              <p>{user.email}</p>
              <button onClick={() => { setOpen(false); gemini.settings(); }}>
                <LuKeyRound />{gemini.connected ? "Manage Gemini key" : "Add Gemini key"}
              </button>
            </>}
            <button onClick={signOut}><LuLogOut />{isDemo ? "Exit demo" : "Sign out"}</button>
          </div>}
        </div>
      </div>
    </div>
  </header>;
}
