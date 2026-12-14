import axios from 'axios';
import { getUserFriendlyMessage, logError } from './errorHandler.js';
import mockApi from './mockApi.js';

// Global fallback prompt function - will be set by the context
let promptForFallback = null;

// Function to set the fallback prompt function
export const setFallbackPrompt = (promptFn) => {
  promptForFallback = promptFn;
};

// API configuration. Set VITE_API_BASE_URL at build time to point at a hosted back end.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const isLocalPage =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

// Demo mode: every call goes to the in-browser mock API.
// On when VITE_USE_MOCK_API=true, when the app is deployed without a back end
// configured (a public page can't reach anyone's localhost), or once the user
// has picked "Use Mock Data" in this browser tab.
const MOCK_MODE_KEY = 'useMockApi';
const readStoredMockMode = () => {
  try {
    return sessionStorage.getItem(MOCK_MODE_KEY) === 'true';
  } catch {
    return false;
  }
};
let mockMode =
  import.meta.env.VITE_USE_MOCK_API === 'true' ||
  (!import.meta.env.VITE_API_BASE_URL && !isLocalPage) ||
  readStoredMockMode();

export const isMockMode = () => mockMode;

const enableMockMode = () => {
  mockMode = true;
  try {
    sessionStorage.setItem(MOCK_MODE_KEY, 'true');
  } catch {
    // Storage unavailable: demo mode still lasts until the page reloads
  }
};

// The user's answer to the "backend unreachable" prompt. Screens often fire
// several requests at once (the dashboard loads five), so they share one prompt.
let pendingChoice = null;

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to create headers
const createHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  return headers;
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
    error.response = { data: errorData, status: response.status };
    throw error;
  }
  return response.json();
};

// Wrapper function to use mock API or real API
const apiCall = async (realApiCall, mockApiCall) => {
  if (mockMode) {
    return mockApiCall();
  }

  try {
    return await realApiCall();
  } catch (error) {
    // The server refused the request (bad input, not logged in, not your data):
    // show the real error. Falling back to mock data here would hide it.
    // 404 and 5xx still offer the mock API, because some screens call
    // endpoints the back end does not implement yet.
    const status = error.response?.status;
    if (status >= 400 && status < 500 && status !== 404) {
      throw error;
    }

    if (!promptForFallback) {
      enableMockMode();
      return mockApiCall();
    }

    if (!pendingChoice) {
      pendingChoice = promptForFallback(error).finally(() => {
        pendingChoice = null;
      });
    }
    const choice = await pendingChoice;

    if (choice === 'mock') {
      enableMockMode();
      return mockApiCall();
    }
    if (choice === 'retry') {
      return apiCall(realApiCall, mockApiCall);
    }
    return { error: 'Operation cancelled by user' };
  }
};

// Authentication API
export const authAPI = {
  // Login
  login: async (credentials) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: createHeaders(false),
          body: JSON.stringify(credentials),
        });
        return handleResponse(response);
      },
      () => mockApi.login(credentials),
      true // isAuthEndpoint
    );
  },

  // Register
  register: async (userData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: createHeaders(false),
          body: JSON.stringify(userData),
        });
        return handleResponse(response);
      },
      () => mockApi.register(userData),
      true // isAuthEndpoint
    );
  },

  // Validate token
  validateToken: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/auth/validate`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.validateToken()
    );
  },

  // Logout (mock only)
  logout: async () => {
    localStorage.removeItem('authToken');
    return { status: 'SUCCESS', message: 'Logged out successfully' };
  }
};

// Users API
export const userAPI = {
  // Get user profile
  getProfile: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/users/profile`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getProfile()
    );
  },

  // Update user profile (full update)
  updateProfile: async (profileData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/users/profile`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(profileData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateProfile(profileData)
    );
  },

  // Partially update user profile
  patchProfile: async (profileData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/users/profile`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(profileData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateProfile(profileData)
    );
  },

  // Get user by username
  getUserByUsername: async (username) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/users/${username}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getUserByUsername(username)
    );
  },

  // Delete user account
  deleteUserAccount: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/users/account`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteUserAccount()
    );
  }
};

// Accounts API
export const accountAPI = {
  // Get user accounts
  getAccounts: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getAccounts()
    );
  },

  // Create account
  createAccount: async (accountData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(accountData),
        });
        return handleResponse(response);
      },
      () => mockApi.createAccount(accountData)
    );
  },

  // Update account (full update)
  updateAccount: async (accountId, accountData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/${accountId}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(accountData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateAccount(accountId, accountData)
    );
  },

  // Partially update account
  patchAccount: async (accountId, accountData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/${accountId}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(accountData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateAccount(accountId, accountData)
    );
  },

  // Delete account
  deleteAccount: async (accountId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/${accountId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteAccount(accountId)
    );
  },

  // Deposit funds
  deposit: async (depositData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/deposit`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(depositData),
        });
        return handleResponse(response);
      },
      () => mockApi.deposit(depositData)
    );
  },

  // Withdraw funds
  withdraw: async (withdrawData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/withdraw`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(withdrawData),
        });
        return handleResponse(response);
      },
      () => mockApi.withdraw(withdrawData)
    );
  },

  // Transfer funds
  transfer: async (transferData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/accounts/transfer`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(transferData),
        });
        return handleResponse(response);
      },
      () => mockApi.transfer(transferData)
    );
  }
};

// Transactions API
export const transactionAPI = {
  // Get recent transactions
  getTransactions: async (limit = 100) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions?limit=${limit}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactions()
    );
  },

  // Create transaction
  createTransaction: async (transactionData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(transactionData),
        });
        return handleResponse(response);
      },
      () => mockApi.createTransaction(transactionData)
    );
  },

  // Get transaction by ID
  getTransactionById: async (transactionId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/${transactionId}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactions()
    );
  },

  // Update transaction
  updateTransaction: async (transactionId, transactionData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/${transactionId}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(transactionData),
        });
        return handleResponse(response);
      },
      () => mockApi.createTransaction(transactionData)
    );
  },

  // Partially update transaction
  patchTransaction: async (transactionId, transactionData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/${transactionId}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(transactionData),
        });
        return handleResponse(response);
      },
      () => mockApi.createTransaction(transactionData)
    );
  },

  // Delete transaction
  deleteTransaction: async (transactionId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/${transactionId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Transaction deleted' })
    );
  },

  // Create deposit transaction
  deposit: async (transactionData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/deposit`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(transactionData),
        });
        return handleResponse(response);
      },
      () => mockApi.createTransaction(transactionData)
    );
  },

  // Create withdrawal transaction
  withdraw: async (transactionData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/withdraw`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(transactionData),
        });
        return handleResponse(response);
      },
      () => mockApi.createTransaction(transactionData)
    );
  },

  // Transfer between accounts
  transfer: async (transferData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/transfer`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(transferData),
        });
        return handleResponse(response);
      },
      () => mockApi.transfer(transferData)
    );
  },

  // Get transaction trends
  getTransactionTrends: async (months = 6) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/trends?months=${months}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactionSummary()
    );
  },

  // Get transaction summary
  getTransactionSummary: async (days = 30) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/summary?days=${days}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactionSummary()
    );
  },

  // Get spending by category
  getSpendingByCategory: async (days = 30) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/spending?days=${days}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getSpendingByCategory()
    );
  },

  // Get monthly analysis
  getMonthlyAnalysis: async (year = 2024) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/monthly?year=${year}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactionSummary()
    );
  },

  // Get transactions by account
  getTransactionsByAccount: async (accountId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/account/${accountId}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getTransactions()
    );
  },

  // Delete all transactions for account
  deleteTransactionsByAccount: async (accountId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/transactions/account/${accountId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Account transactions deleted' })
    );
  }
};

// Budgets API
export const budgetAPI = {
  // Get budgets
  getBudgets: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getBudgets()
    );
  },

  // Create budget
  createBudget: async (budgetData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(budgetData),
        });
        return handleResponse(response);
      },
      () => mockApi.createBudget(budgetData)
    );
  },

  // Get budget by ID
  getBudget: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getBudgets()
    );
  },

  // Update budget
  updateBudget: async (id, budgetData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(budgetData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateBudget(id, budgetData)
    );
  },

  // Partially update budget
  patchBudget: async (id, budgetData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(budgetData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateBudget(id, budgetData)
    );
  },

  // Delete budget
  deleteBudget: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteBudget(id)
    );
  },

  // Get budget summary
  getBudgetSummary: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/budgets/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getBudgets()
    );
  }
};

// Goals API
export const goalAPI = {
  // Get goals
  getGoals: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getGoals()
    );
  },

  // Create goal
  createGoal: async (goalData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(goalData),
        });
        return handleResponse(response);
      },
      () => mockApi.createGoal(goalData)
    );
  },

  // Get goal by ID
  getGoal: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getGoals()
    );
  },

  // Update goal
  updateGoal: async (id, goalData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(goalData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateGoal(id, goalData)
    );
  },

  // Partially update goal
  patchGoal: async (id, goalData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(goalData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateGoal(id, goalData)
    );
  },

  // Delete goal
  deleteGoal: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteGoal(id)
    );
  },

  // Get goal summary
  getGoalSummary: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/goals/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getGoals()
    );
  }
};

// Investments API
export const investmentAPI = {
  // Get investments
  getInvestments: async (type) => {
    const url = type ? `${API_BASE_URL}/investments?type=${type}` : `${API_BASE_URL}/investments`;
    return apiCall(
      async () => {
        const response = await fetch(url, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getInvestments()
    );
  },

  // Create investment
  createInvestment: async (investmentData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(investmentData),
        });
        return handleResponse(response);
      },
      () => mockApi.createInvestment(investmentData)
    );
  },

  // Get investment by ID
  getInvestment: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/${id}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getInvestments()
    );
  },

  // Update investment
  updateInvestment: async (id, investmentData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/${id}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(investmentData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateInvestment(id, investmentData)
    );
  },

  // Partially update investment
  patchInvestment: async (id, investmentData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/${id}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(investmentData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateInvestment(id, investmentData)
    );
  },

  // Delete investment
  deleteInvestment: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/${id}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteInvestment(id)
    );
  },

  // Update current price
  updateCurrentPrice: async (id, currentPrice) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/${id}/update-price?currentPrice=${currentPrice}`, {
          method: 'POST',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Price updated' })
    );
  },

  // Get investments by date range
  getInvestmentsByDateRange: async (startDate, endDate) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/by-date-range?startDate=${startDate}&endDate=${endDate}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getInvestments()
    );
  },

  // Get portfolio value
  getPortfolioValue: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/analytics/portfolio-value`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 50000 })
    );
  },

  // Get unrealized gain/loss
  getUnrealizedGainLoss: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/analytics/gain-loss`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 2500 })
    );
  },

  // Get cost basis
  getCostBasis: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/investments/analytics/cost-basis`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 47500 })
    );
  }
};

// Debts API
export const debtAPI = {
  // Get user debts
  getDebts: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDebts()
    );
  },

  // Create debt
  createDebt: async (debtData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(debtData),
        });
        return handleResponse(response);
      },
      () => mockApi.createDebt(debtData)
    );
  },

  // Get debt by ID
  getDebtById: async (debtId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDebts()
    );
  },

  // Update debt
  updateDebt: async (debtId, debtData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(debtData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateDebt(debtId, debtData)
    );
  },

  // Partially update debt
  patchDebt: async (debtId, debtData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}`, {
          method: 'PATCH',
          headers: createHeaders(),
          body: JSON.stringify(debtData),
        });
        return handleResponse(response);
      },
      () => mockApi.updateDebt(debtId, debtData)
    );
  },

  // Delete debt
  deleteDebt: async (debtId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteDebt(debtId)
    );
  },

  // Get payment history
  getPaymentHistory: async (debtId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  },

  // Make a payment
  makePayment: async (debtId, paymentData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(paymentData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Payment successful' })
    );
  },

  // Get total minimum payments
  getTotalMinimumPayments: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/total-minimum-payments`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 1500 })
    );
  },

  // Get total debt amount
  getTotalDebtAmount: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/total-amount`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 25000 })
    );
  },

  // Get debt summary
  getDebtSummary: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Calculate payoff timeline
  calculatePayoffTimeline: async (monthlyPaymentAmount, strategy) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/payoff-timeline?monthlyPaymentAmount=${monthlyPaymentAmount}&strategy=${strategy}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Get debts by type
  getDebtsByType: async (debtType) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/by-type?debtType=${debtType}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDebts()
    );
  },

  // Get debts by priority
  getDebtsByPriority: async (priority) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/by-priority?priority=${priority}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDebts()
    );
  },

  // Get debt analysis
  getDebtAnalysis: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/debts/analysis`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  }
};

// Categories API
export const categoryAPI = {
  // Get user categories
  getCategories: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  },

  // Create category
  createCategory: async (categoryData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(categoryData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Category created' })
    );
  },

  // Get category by ID
  getCategoryById: async (categoryId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Update category
  updateCategory: async (categoryId, categoryData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
          method: 'PUT',
          headers: createHeaders(),
          body: JSON.stringify(categoryData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Category updated' })
    );
  },

  // Delete category
  deleteCategory: async (categoryId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Category deleted' })
    );
  },

  // Get system categories
  getSystemCategories: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories/system`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  },

  // Get categories by type
  getCategoriesByType: async (type) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/categories/by-type/${type}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  }
};

// Analytics API
export const analyticsAPI = {
  // Get analytics (for insights) - using summary endpoint
  getAnalytics: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/analytics/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getAnalytics()
    );
  },

  // Get transaction analytics
  getTransactionAnalytics: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/analytics/transactions`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getAnalytics()
    );
  },

  // Get analytics summary
  getAnalyticsSummary: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/analytics/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getAnalytics()
    );
  },

  // Get spending analytics
  getSpendingAnalytics: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/analytics/spending`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getSpendingByCategory()
    );
  },

  // Get account analytics
  getAccountAnalytics: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/analytics/accounts`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getAccounts()
    );
  }
};

// Dashboard API
export const dashboardAPI = {
  // Get dashboard
  getDashboard: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDashboardSummary()
    );
  },

  // Get dashboard summary
  getDashboardSummary: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getDashboardSummary()
    );
  }
};

// Monte Carlo API
export const monteCarloAPI = {
  // Run risk assessment simulation
  runRiskAssessment: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/risk-assessment`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Run retirement planning simulation
  runRetirementPlanning: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/retirement-planning`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Run portfolio optimization simulation
  runPortfolioOptimization: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/portfolio-optimization`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Get simulations
  getSimulations: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  },

  // Get simulation results
  getSimulationResults: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations/${id}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Delete simulation
  deleteSimulation: async (id) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations/${id}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Simulation deleted' })
    );
  }
};

// Export API
export const exportAPI = {
  // Export transactions
  exportTransactions: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/transactions`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-1' } })
    );
  },

  // Export reports
  exportReports: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/reports`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-2' } })
    );
  },

  // Export investments
  exportInvestments: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/investments`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-3' } })
    );
  },

  // Export goals
  exportGoals: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/goals`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-4' } })
    );
  },

  // Export debts
  exportDebts: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/debts`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-5' } })
    );
  },

  // Export budgets
  exportBudgets: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/budgets`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-6' } })
    );
  },

  // Export all data
  exportAllData: async (requestData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/all`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(requestData),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: { jobId: 'mock-job-7' } })
    );
  },

  // Get export jobs
  getExportJobs: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: [] })
    );
  },

  // Get export job
  getExportJob: async (jobId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Cancel export job
  cancelExportJob: async (jobId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', message: 'Job cancelled' })
    );
  },

  // Get job status
  getJobStatus: async (jobId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}/status`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 'COMPLETED' })
    );
  },

  // Get job progress
  getJobProgress: async (jobId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}/progress`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: 100 })
    );
  },

  // Download export file
  downloadExportFile: async (jobId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}/download`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return response.blob();
      },
      () => new Blob(['mock data'], { type: 'application/json' })
    );
  }
};

// Financial Analysis API
export const financialAnalysisAPI = {
  // Get financial trends
  getFinancialTrends: async (months = 12) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/financial-analysis/trends?months=${months}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Get transaction statistics
  getTransactionStatistics: async (days = 30) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/financial-analysis/statistics?days=${days}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Get spending by month
  getSpendingByMonth: async (months = 12) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/financial-analysis/spending-by-month?months=${months}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Generate financial report
  generateFinancialReport: async (startDate, endDate) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/financial-analysis/report?startDate=${startDate}&endDate=${endDate}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  },

  // Get income by category
  getIncomeByCategory: async (days = 30) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/financial-analysis/income-by-category?days=${days}`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => ({ status: 'SUCCESS', data: {} })
    );
  }
};

// Notifications API
export const notificationAPI = {
  // Get all notifications
  getNotifications: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/notifications`, {
          method: 'GET',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.getNotifications()
    );
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
          method: 'PUT',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.markNotificationAsRead(notificationId)
    );
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
          method: 'PUT',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.markAllNotificationsAsRead()
    );
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
          method: 'DELETE',
          headers: createHeaders(),
        });
        return handleResponse(response);
      },
      () => mockApi.deleteNotification(notificationId)
    );
  },

  // Create notification
  createNotification: async (notificationData) => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/notifications`, {
          method: 'POST',
          headers: createHeaders(),
          body: JSON.stringify(notificationData),
        });
        return handleResponse(response);
      },
      () => mockApi.createNotification(notificationData)
    );
  }
};

// Health API
export const healthAPI = {
  // Health check
  getHealth: async () => {
    return apiCall(
      async () => {
        const response = await fetch(`${API_BASE_URL}/health`, {
          method: 'GET',
          headers: createHeaders(false),
        });
        return handleResponse(response);
      },
      () => mockApi.getHealth()
    );
  }
};

// Legacy API exports for backward compatibility (deprecated - use specific APIs instead)
export const aiAPI = authAPI; // TODO: Replace with actual AI API when implemented 