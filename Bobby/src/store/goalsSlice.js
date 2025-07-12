import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { goalAPI } from '../utils/api';

export const fetchGoals = createAsyncThunk('goals/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await goalAPI.getGoals();
    if (response.status === 'SUCCESS') {
      return response.data;
    } else {
      return rejectWithValue(response.message || 'Failed to fetch goals');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const createGoal = createAsyncThunk('goals/create', async (goal, { rejectWithValue }) => {
  try {
    const response = await goalAPI.createGoal(goal);
    if (response.status === 'SUCCESS') {
      return response.data;
    } else {
      return rejectWithValue(response.message || 'Failed to create goal');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateGoal = createAsyncThunk('goals/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await goalAPI.updateGoal(id, data);
    if (response.status === 'SUCCESS') {
      return { id, data: response.data };
    } else {
      return rejectWithValue(response.message || 'Failed to update goal');
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteGoal = createAsyncThunk('goals/delete', async (id, { rejectWithValue }) => {
  try {
    await goalAPI.deleteGoal(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const selectAllGoals = (state) => state.goals.items;
export const selectGoalById = (state, id) => state.goals.items.find(g => g.id === id);

const goalsSlice = createSlice({
  name: 'goals',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGoals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGoals.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchGoals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createGoal.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateGoal.fulfilled, (state, action) => {
        const idx = state.items.findIndex(g => g.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload.data };
        }
      })
      .addCase(deleteGoal.fulfilled, (state, action) => {
        state.items = state.items.filter(g => g.id !== action.payload);
      });
  },
});

export default goalsSlice.reducer; 