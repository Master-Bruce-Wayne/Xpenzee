import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "./api/client";
import { demoUser, isDemo, previewData } from "./api/demo";
import { clearUser, setUser } from "./redux/userSlice";
import { loaded } from "./redux/store";
import Navigation from "./components/Navigation";
import GeminiProvider from "./components/GeminiProvider";
import Expenses from "./pages/Expenses";
import Categories from "./pages/Categories";
import AddNew from "./pages/AddNew";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

const Dashboard = lazy(() => import("./pages/Dashboard"));

function Loading() {
  return <div role="status" className="empty"><span className="spinner" />Loading Xpenzee…</div>;
}

function Workspace() {
  const dispatch = useDispatch();
  const ready = useSelector((state) => state.ledger.ready);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isDemo) {
      dispatch(loaded(previewData()));
      return;
    }
    const controller = new AbortController();
    const config = { signal: controller.signal };
    Promise.all([
      api.get("/categories", config),
      api.get("/expenses", config),
    ]).then(([categories, expenses]) => {
      if (!controller.signal.aborted) dispatch(loaded({
        categories: categories.data.categories,
        expenses: expenses.data.expenses,
      }));
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if (error.response?.status === 401) dispatch(clearUser());
      else setFailed(true);
    });
    return () => controller.abort();
  }, [dispatch, attempt]);

  return <>
    <Navigation />
    <main className="wrap workspace">
      {failed ? <div className="empty" role="alert">
        <h2>Couldn’t load your account</h2>
        <button className="btn" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button>
      </div> : !ready ? <Loading /> :
        <Routes>
          <Route path="/" element={<Suspense fallback={<Loading />}><Dashboard /></Suspense>} />
          <Route path="/expense" element={<Expenses />} />
          <Route path="/expense/add" element={<AddNew />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>}
    </main>
  </>;
}

function Session() {
  const { user, authLoading } = useSelector((s) => s.user);
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (isDemo) {
      dispatch(setUser(demoUser));
      return;
    }
    const controller = new AbortController();
    api.get("/auth/me", { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) dispatch(setUser(data.user));
    }).catch(() => {
      if (!controller.signal.aborted) dispatch(clearUser());
    });
    return () => controller.abort();
  }, [dispatch]);

  if (authLoading) return <Loading />;
  if (user) return <GeminiProvider key={user.uid}><Workspace /></GeminiProvider>;
  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter basename={isDemo ? "/demo" : "/"}><Session /></BrowserRouter>;
}
