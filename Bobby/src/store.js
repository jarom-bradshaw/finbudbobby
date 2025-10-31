import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './store/authSlice';
import transactionsReducer from './store/transactionsSlice';
import budgetsReducer from './store/budgetsSlice';
import goalsReducer from './store/goalsSlice';
import accountsReducer from './store/accountsSlice';
// import slices here (to be created)

const rootReducer = combineReducers({
  auth: authReducer,
  transactions: transactionsReducer,
  budgets: budgetsReducer,
  goals: goalsReducer,
  accounts: accountsReducer,
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: [], // add slice names to persist
};

persistConfig.whitelist = ['auth', 'transactions', 'budgets', 'goals', 'accounts'];

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store); 