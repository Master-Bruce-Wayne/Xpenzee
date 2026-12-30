import { createSlice } from "@reduxjs/toolkit";

// EXPENSES
const expenseSlice = createSlice({
  name: "expenses",
  initialState: {
    expenses: [],
    fetchedUpdated: false,
    loading: false,
    error: null,
  },
  reducers: {
    setExpenses: (state, action) => {
      state.expenses = action.payload;
      state.fetchedUpdated = true;
    },
    addExpense: (state, action) => {
      state.expenses.unshift(action.payload);
      state.expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    removeExpense: (state, action) => {
      state.expenses = state.expenses.filter((exp) => exp.id !== action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    resetExpenses: (state) => {
      state.expenses = [];
      state.fetchedUpdated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setExpenses,
  addExpense,
  removeExpense,
  setLoading,
  setError,
  resetExpenses,
} = expenseSlice.actions;

export default expenseSlice.reducer;
