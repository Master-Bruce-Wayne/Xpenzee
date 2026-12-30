import { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

// API
import api from "./api/client.js";

// Redux
import { setUser, clearUser } from "./redux/userSlice.js";

// Components
import Sidebar from "./components/SideBar";

// Pages
import Expenses from "./pages/Expenses";
import Dashboard from "./pages/Dashboard";
import AddNew from "./pages/AddNew";
import Categories from "./pages/Categories";
import Login from "./pages/Login";
import SignUp from "./pages/Signup";

// ── Protected Route ──────────────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { user, authLoading } = useSelector((state) => state.user);

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// ── App Layout ───────────────────────────────────────────────────────────────
function AppLayout() {
  const dispatch = useDispatch();
  const { authLoading } = useSelector((state) => state.user);
  const location = useLocation();
  const authRoutes = ["/login", "/signup"];

  // Verify existing HTTP-only JWT session cookie once on mount.
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        const { data } = await api.get("/auth/me");
        if (isMounted && data?.user) {
          dispatch(setUser(data.user));
        } else if (isMounted) {
          dispatch(clearUser());
        }
      } catch {
        if (isMounted) {
          dispatch(clearUser());
        }
      }
    }

    checkSession();
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  if (authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-gray-400 tracking-widest uppercase">Loading…</p>
        </div>
      </div>
    );
  }

  if (authRoutes.includes(location.pathname)) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
      </Routes>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar />
      <div className="flex-grow ml-64 h-screen overflow-y-auto">
        <Routes>
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/expense" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
          <Route path="/expense/add" element={<ProtectedRoute><AddNew /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
