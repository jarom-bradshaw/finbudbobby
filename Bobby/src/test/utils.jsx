import { render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import authReducer from '../store/authSlice';
import transactionsReducer from '../store/transactionsSlice';
import budgetsReducer from '../store/budgetsSlice';
import goalsReducer from '../store/goalsSlice';
import accountsReducer from '../store/accountsSlice';

/**
 * Renders a page the way the app does: a fresh Redux store (not persisted),
 * the router and the auth context.
 */
export const renderWithProviders = (ui, { preloadedState } = {}) => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      transactions: transactionsReducer,
      budgets: budgetsReducer,
      goals: goalsReducer,
      accounts: accountsReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <BrowserRouter>
          <AuthProvider>{ui}</AuthProvider>
        </BrowserRouter>
      </Provider>
    ),
  };
};

/**
 * For a module auto-mocked with vi.mock('../../utils/api'): make every API
 * method resolve to an empty successful response, so a page can load without
 * each test stubbing endpoints it doesn't care about.
 */
export const resolveAllApis = (apiModule, value = { status: 'SUCCESS', data: [] }) => {
  Object.values(apiModule).forEach((group) => {
    if (group && typeof group === 'object') {
      Object.values(group).forEach((fn) => {
        if (typeof fn?.mockResolvedValue === 'function') {
          fn.mockResolvedValue(value);
        }
      });
    }
  });
};
