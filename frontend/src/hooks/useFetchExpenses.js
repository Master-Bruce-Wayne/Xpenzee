import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import api, { getApiErrorMessage } from "../api/client.js";
import { setExpenses, setLoading, setError } from "../redux/expenseSlice.js";

const useFetchExpenses = () => {
  const { user } = useSelector((store) => store.user);
  const { fetchedUpdated } = useSelector((store) => store.expenses);
  const dispatch = useDispatch();
  const uid = user?.uid;

  const fetchExpenses = useCallback(async () => {
    if (!uid) return;
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      const { data } = await api.get("/expenses");
      dispatch(setExpenses(data.expenses || []));
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to load expenses.");
      dispatch(setError(msg));
      toast.error(msg);
    } finally {
      dispatch(setLoading(false));
    }
  }, [uid, dispatch]);

  useEffect(() => {
    if (!fetchedUpdated) {
      fetchExpenses();
    }
  }, [fetchedUpdated, fetchExpenses]);

  return { refresh: fetchExpenses };
};

export default useFetchExpenses;
