import { useDispatch, useSelector } from "react-redux";
import api from "../api/client";
import { isDemo } from "../api/demo";
import { removed, saved } from "../redux/store";

export default function useLedger() {
  const ledger = useSelector((state) => state.ledger);
  const dispatch = useDispatch();

  async function save(collection, fields, id) {
    let entry;
    if (isDemo) {
      entry = { ...fields, id: id || crypto.randomUUID() };
    } else {
      const url = "/" + collection;
      const { data } = id ? await api.put(url + "/" + id, fields) : await api.post(url, fields);
      entry = collection === "expenses" ? data.expense : data.category;
    }
    dispatch(saved({ collection, entry }));
    return entry;
  }

  async function remove(collection, id) {
    if (!isDemo) await api.delete("/" + collection + "/" + id);
    dispatch(removed({ collection, id }));
  }

  return { ...ledger, save, remove };
}
