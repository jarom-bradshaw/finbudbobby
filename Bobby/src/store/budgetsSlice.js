import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { budgetAPI } from '../utils/api';

export const fetchBudgets = createAsyncThunk('budgets/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await budgetAPI.getBudgets();
    if (response.status === 'SUCCESS') {
      return response.data;
    } else {
      return rejectWithValue(response.message || 'Failed to fetch budgets');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const createBudget = createAsyncThunk('budgets/create', async (budget, { rejectWithValue }) => {
  try {
    const response = await budgetAPI.createBudget(budget);
    if (response.status === 'SUCCESS') {
      return response.data;
    } else {
      return rejectWithValue(response.message || 'Failed to create budget');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateBudget = createAsyncThunk('budgets/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await budgetAPI.updateBudget(id, data);
    if (response.status === 'SUCCESS') {
      return { id, data: response.data };
    } else {
      return rejectWithValue(response.message || 'Failed to update budget');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteBudget = createAsyncThunk('budgets/delete', async (id, { rejectWithValue }) => {
  try {
    await budgetAPI.deleteBudget(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const selectAllBudgets = (state) => state.budgets.items;
export const selectBudgetById = (state, id) => state.budgets.items.find(b => b.id === id);

const budgetsSlice = createSlice({
  name: 'budgets',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBudget.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateBudget.fulfilled, (state, action) => {
        const idx = state.items.findIndex(b => b.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload.data };
        }
      })
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.items = state.items.filter(b => b.id !== action.payload);
      });
  },
});

export default budgetsSlice.reducer; 