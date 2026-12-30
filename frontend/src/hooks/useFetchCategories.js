import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import api, { getApiErrorMessage } from "../api/client.js";
import { setCategories, setLoading, setError } from "../redux/categoriesSlice.js";

const useFetchCategories = () => {
  const { user } = useSelector((store) => store.user);
  const { fetchedUpdated } = useSelector((store) => store.categories);
  const dispatch = useDispatch();
  const uid = user?.uid;

  const fetchCategories = useCallback(async () => {
    if (!uid) return;
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      const { data } = await api.get("/categories");
      dispatch(setCategories(data.categories || []));
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to load categories.");
      dispatch(setError(msg));
      toast.error(msg);
    } finally {
      dispatch(setLoading(false));
    }
  }, [uid, dispatch]);

  useEffect(() => {
    if (!fetchedUpdated) {
      fetchCategories();
    }
  }, [fetchedUpdated, fetchCategories]);

  return { refresh: fetchCategories };
};

export default useFetchCategories;
