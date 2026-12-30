import { createSlice } from "@reduxjs/toolkit";

// CATEGORIES
const categoriesSlice = createSlice({
  name: "categories",
  initialState: {
    categories: [],
    fetchedUpdated: false,
    loading: false,
    error: null,
  },
  reducers: {
    setCategories: (state, action) => {
      state.categories = action.payload;
      state.fetchedUpdated = true;
    },
    addCategory: (state, action) => {
      state.categories.push(action.payload);
      state.categories.sort((a, b) => a.name.localeCompare(b.name));
    },
    removeCategory: (state, action) => {
      state.categories = state.categories.filter((c) => c.id !== action.payload);
    },
    updateCategorySpent: (state, action) => {
      const { categoryName, amount } = action.payload;
      const target = categoryName?.toLowerCase();
      const category = state.categories.find((c) => c.name.toLowerCase() === target);
      if (category) {
        category.totalSpent = Math.max(0, (category.totalSpent || 0) + amount);
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    resetCategories: (state) => {
      state.categories = [];
      state.fetchedUpdated = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setCategories,
  addCategory,
  removeCategory,
  updateCategorySpent,
  setLoading,
  setError,
  resetCategories,
} = categoriesSlice.actions;

export default categoriesSlice.reducer;
