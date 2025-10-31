import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { accountAPI } from '../utils/api';

// Async thunk for loading accounts
export const loadAccounts = createAsyncThunk(
  'accounts/loadAccounts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await accountAPI.getAccounts();
      return response.data || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk for refreshing accounts (used after transaction updates)
export const refreshAccounts = createAsyncThunk(
  'accounts/refreshAccounts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await accountAPI.getAccounts();
      return response.data || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const accountsSlice = createSlice({
  name: 'accounts',
  initialState: {
    accounts: [],
    loading: false,
    error: null,
    lastUpdated: null,
  },
  reducers: {
    clearAccounts: (state) => {
      state.accounts = [];
      state.error = null;
      state.lastUpdated = null;
    },
    setAccounts: (state, action) => {
      state.accounts = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      // loadAccounts
      .addCase(loadAccounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.accounts = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(loadAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // refreshAccounts
      .addCase(refreshAccounts.pending, (state) => {
        state.loading = true;
      })
      .addCase(refreshAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.accounts = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(refreshAccounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAccounts, setAccounts } = accountsSlice.actions;
export default accountsSlice.reducer; 