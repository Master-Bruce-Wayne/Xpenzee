import { configureStore, createSlice } from "@reduxjs/toolkit";
import user, { clearUser } from "./userSlice";
import { demoKey, isDemo } from "../api/demo";

const initialState = { categories: [], expenses: [], ready: false, revision: 0 };

const ledger = createSlice({
  name: "ledger",
  initialState,
  reducers: {
    loaded: (_, { payload }) => ({ ...initialState, ...payload, ready: true }),
    saved(state, { payload: { collection, entry } }) {
      state.revision++;
      const items = state[collection];
      const index = items.findIndex((item) => item.id === entry.id);
      if (index === -1) items.unshift(entry);
      else {
        const previous = items[index];
        if (collection === "categories" && previous.name !== entry.name) {
          for (const expense of state.expenses) {
            if (expense.category === previous.name) expense.category = entry.name;
          }
        }
        items[index] = entry;
      }
      if (collection === "expenses") items.sort((a, b) => b.date.localeCompare(a.date));
      else items.sort((a, b) => a.name.localeCompare(b.name));
    },
    removed(state, { payload: { collection, id } }) {
      state.revision++;
      state[collection] = state[collection].filter((item) => item.id !== id);
    },
  },
  extraReducers: (builder) => builder.addCase(clearUser, () => initialState),
});

export const { loaded, saved, removed } = ledger.actions;
export const store = configureStore({ reducer: { user, ledger: ledger.reducer } });

if (isDemo) {
  store.subscribe(() => {
    const { ready, expenses, categories } = store.getState().ledger;
    if (ready) sessionStorage.setItem(demoKey, JSON.stringify({ expenses, categories }));
  });
}

export default store;
