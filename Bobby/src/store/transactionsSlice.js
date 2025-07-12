import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionAPI } from '../utils/api';

export const fetchTransactions = createAsyncThunk('transactions/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await transactionAPI.getTransactions();
    if (response.status === 'SUCCESS') {
      return response.data;
    } else {
      return rejectWithValue(response.message || 'Failed to fetch transactions');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const createTransaction = createAsyncThunk('transactions/create', async (transaction, { rejectWithValue }) => {
  try {
    // Use deposit or withdraw based on amount
    if (transaction.amount > 0) {
      await transactionAPI.deposit(transaction);
    } else {
      await transactionAPI.withdraw({ ...transaction, amount: Math.abs(transaction.amount) });
    }
    return transaction;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateTransaction = createAsyncThunk('transactions/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    await transactionAPI.updateTransaction(id, data);
    return { id, data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteTransaction = createAsyncThunk('transactions/delete', async (id, { rejectWithValue }) => {
  try {
    await transactionAPI.deleteTransaction(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const selectAllTransactions = (state) => state.transactions.items;
export const selectTransactionById = (state, id) => state.transactions.items.find(t => t.id === id);
export const selectTransactionsByAccountId = (state, accountId) => state.transactions.items.filter(t => t.accountId === accountId);

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload.data };
        }
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.items = state.items.filter(t => t.id !== action.payload);
      });
  },
});

export default transactionsSlice.reducer; 