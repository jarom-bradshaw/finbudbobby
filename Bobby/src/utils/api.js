import axios from 'axios';
import { getUserFriendlyMessage, logError } from './errorHandler.js';

// API configuration
const API_BASE_URL = 'http://localhost:8080/api';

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

// Authentication API
export const authAPI = {
  // Login
  login: async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify(credentials),
    });
    return handleResponse(response);
  },

  // Register
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  // Get user profile
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(profileData),
    });
    return handleResponse(response);
  },

  // Validate token
  validateToken: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/validate`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get user by username
  getUserByUsername: async (username) => {
    const response = await fetch(`${API_BASE_URL}/users/${username}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Delete user account
  deleteUserAccount: async () => {
    const response = await fetch(`${API_BASE_URL}/users/account`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get accounts
  getAccounts: async () => {
    const response = await fetch(`${API_BASE_URL}/accounts`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create account
  createAccount: async (accountData) => {
    const response = await fetch(`${API_BASE_URL}/accounts`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(accountData),
    });
    return handleResponse(response);
  },

  // Update account
  updateAccount: async (accountId, accountData) => {
    const response = await fetch(`${API_BASE_URL}/accounts/${accountId}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(accountData),
    });
    return handleResponse(response);
  },

  // Delete account
  deleteAccount: async (accountId) => {
    const response = await fetch(`${API_BASE_URL}/accounts/${accountId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Deposit funds
  deposit: async (depositData) => {
    const response = await fetch(`${API_BASE_URL}/accounts/deposit`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(depositData),
    });
    return handleResponse(response);
  },

  // Withdraw funds
  withdraw: async (withdrawData) => {
    const response = await fetch(`${API_BASE_URL}/accounts/withdraw`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(withdrawData),
    });
    return handleResponse(response);
  },

  // Transfer funds
  transfer: async (transferData) => {
    const response = await fetch(`${API_BASE_URL}/accounts/transfer`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(transferData),
    });
    return handleResponse(response);
  },

  // Get transactions
  getTransactions: async () => {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get transaction summary
  getTransactionSummary: async () => {
    const response = await fetch(`${API_BASE_URL}/transactions/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get spending by category
  getSpendingByCategory: async () => {
    const response = await fetch(`${API_BASE_URL}/transactions/spending`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get transaction trends
  getTransactionTrends: async () => {
    const response = await fetch(`${API_BASE_URL}/transactions/trends`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get monthly analysis
  getMonthlyAnalysis: async () => {
    const response = await fetch(`${API_BASE_URL}/transactions/monthly`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get transactions by account
  getTransactionsByAccount: async (accountId) => {
    const response = await fetch(`${API_BASE_URL}/transactions/account/${accountId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get goals
  getGoals: async () => {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create goal
  createGoal: async (goalData) => {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(goalData),
    });
    return handleResponse(response);
  },

  // Get goal by ID
  getGoalById: async (goalId) => {
    const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Update goal
  updateGoal: async (goalId, goalData) => {
    const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(goalData),
    });
    return handleResponse(response);
  },

  // Delete goal
  deleteGoal: async (goalId) => {
    const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get goal summary
  getGoalSummary: async () => {
    const response = await fetch(`${API_BASE_URL}/goals/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get budgets
  getBudgets: async () => {
    const response = await fetch(`${API_BASE_URL}/budgets`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create budget
  createBudget: async (budgetData) => {
    const response = await fetch(`${API_BASE_URL}/budgets`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(budgetData),
    });
    return handleResponse(response);
  },

  // Get budget by ID
  getBudgetById: async (budgetId) => {
    const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Update budget
  updateBudget: async (budgetId, budgetData) => {
    const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(budgetData),
    });
    return handleResponse(response);
  },

  // Delete budget
  deleteBudget: async (budgetId) => {
    const response = await fetch(`${API_BASE_URL}/budgets/${budgetId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get budget summary
  getBudgetSummary: async () => {
    const response = await fetch(`${API_BASE_URL}/budgets/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get dashboard
  getDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get dashboard summary
  getDashboardSummary: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get analytics summary
  getAnalytics: async () => {
    const response = await fetch(`${API_BASE_URL}/analytics/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get transaction analytics
  getTransactionAnalytics: async () => {
    const response = await fetch(`${API_BASE_URL}/analytics/transactions`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get spending analytics
  getSpendingAnalytics: async () => {
    const response = await fetch(`${API_BASE_URL}/analytics/spending`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get account analytics
  getAccountAnalytics: async () => {
    const response = await fetch(`${API_BASE_URL}/analytics/accounts`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get financial analysis trends
  getFinancialTrends: async () => {
    const response = await fetch(`${API_BASE_URL}/financial-analysis/trends`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get transaction statistics
  getTransactionStatistics: async () => {
    const response = await fetch(`${API_BASE_URL}/financial-analysis/statistics`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get spending by month
  getSpendingByMonth: async () => {
    const response = await fetch(`${API_BASE_URL}/financial-analysis/spending-by-month`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get income by category
  getIncomeByCategory: async () => {
    const response = await fetch(`${API_BASE_URL}/financial-analysis/income-by-category`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Generate financial report
  generateFinancialReport: async (dateRange) => {
    const response = await fetch(`${API_BASE_URL}/financial-analysis/report?${new URLSearchParams(dateRange)}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get investments
  getInvestments: async () => {
    const response = await fetch(`${API_BASE_URL}/investments`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create investment
  createInvestment: async (investmentData) => {
    const response = await fetch(`${API_BASE_URL}/investments`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(investmentData),
    });
    return handleResponse(response);
  },

  // Get investments by date range
  getInvestmentsByDateRange: async (dateRange) => {
    const response = await fetch(`${API_BASE_URL}/investments/by-date-range?${new URLSearchParams(dateRange)}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get portfolio value
  getPortfolioValue: async () => {
    const response = await fetch(`${API_BASE_URL}/investments/analytics/portfolio-value`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get unrealized gain/loss
  getUnrealizedGainLoss: async () => {
    const response = await fetch(`${API_BASE_URL}/investments/analytics/gain-loss`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get cost basis
  getCostBasis: async () => {
    const response = await fetch(`${API_BASE_URL}/investments/analytics/cost-basis`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Update investment price
  updateInvestmentPrice: async (investmentId, priceData) => {
    const response = await fetch(`${API_BASE_URL}/investments/${investmentId}/update-price`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(priceData),
    });
    return handleResponse(response);
  },

  // Get debts
  getDebts: async () => {
    const response = await fetch(`${API_BASE_URL}/debts`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create debt
  createDebt: async (debtData) => {
    const response = await fetch(`${API_BASE_URL}/debts`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(debtData),
    });
    return handleResponse(response);
  },

  // Get debt summary
  getDebtSummary: async () => {
    const response = await fetch(`${API_BASE_URL}/debts/summary`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get total debt amount
  getTotalDebtAmount: async () => {
    const response = await fetch(`${API_BASE_URL}/debts/total-amount`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get total minimum payments
  getTotalMinimumPayments: async () => {
    const response = await fetch(`${API_BASE_URL}/debts/total-minimum-payments`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debt payoff timeline
  getDebtPayoffTimeline: async (strategy) => {
    const response = await fetch(`${API_BASE_URL}/debts/payoff-timeline?strategy=${strategy}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debts by type
  getDebtsByType: async (type) => {
    const response = await fetch(`${API_BASE_URL}/debts/by-type?type=${type}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debts by priority
  getDebtsByPriority: async (priority) => {
    const response = await fetch(`${API_BASE_URL}/debts/by-priority?priority=${priority}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debt analysis
  getDebtAnalysis: async () => {
    const response = await fetch(`${API_BASE_URL}/debts/analysis`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debt payments
  getDebtPayments: async (debtId) => {
    const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Make debt payment
  makeDebtPayment: async (debtId, paymentData) => {
    const response = await fetch(`${API_BASE_URL}/debts/${debtId}/payments`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(paymentData),
    });
    return handleResponse(response);
  },

  // Get debt strategies
  getDebtStrategies: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create debt strategy
  createDebtStrategy: async (strategyData) => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(strategyData),
    });
    return handleResponse(response);
  },

  // Get active debt strategy
  getActiveDebtStrategy: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies/active`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Activate debt strategy
  activateDebtStrategy: async (strategyId) => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies/${strategyId}/activate`, {
      method: 'POST',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Generate snowball strategy
  generateSnowballStrategy: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies/generate/snowball`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Generate avalanche strategy
  generateAvalancheStrategy: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies/generate/avalanche`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Compare debt strategies
  compareDebtStrategies: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-strategies/compare`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get debt reminders
  getDebtReminders: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create debt reminder
  createDebtReminder: async (reminderData) => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(reminderData),
    });
    return handleResponse(response);
  },

  // Get upcoming debt reminders
  getUpcomingDebtReminders: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/upcoming`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get active debt reminders
  getActiveDebtReminders: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/active`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get reminders by debt
  getRemindersByDebt: async (debtId) => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/by-debt/${debtId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Snooze debt reminder
  snoozeDebtReminder: async (reminderId, snoozeData) => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/${reminderId}/snooze`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(snoozeData),
    });
    return handleResponse(response);
  },

  // Enable debt reminder
  enableDebtReminder: async (reminderId) => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/${reminderId}/enable`, {
      method: 'POST',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Disable debt reminder
  disableDebtReminder: async (reminderId) => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/${reminderId}/disable`, {
      method: 'POST',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Generate debt reminders
  generateDebtReminders: async () => {
    const response = await fetch(`${API_BASE_URL}/debt-reminders/generate`, {
      method: 'POST',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get categories
  getCategories: async () => {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Create category
  createCategory: async (categoryData) => {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(categoryData),
    });
    return handleResponse(response);
  },

  // Get system categories
  getSystemCategories: async () => {
    const response = await fetch(`${API_BASE_URL}/categories/system`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get categories by type
  getCategoriesByType: async (type) => {
    const response = await fetch(`${API_BASE_URL}/categories/by-type/${type}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get export jobs
  getExportJobs: async () => {
    const response = await fetch(`${API_BASE_URL}/export/jobs`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get export job status
  getExportJobStatus: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Cancel export job
  cancelExportJob: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get job progress
  getJobProgress: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}/progress`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Download export file
  downloadExportFile: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/export/jobs/${jobId}/download`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Export transactions
  exportTransactions: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/transactions`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export reports
  exportReports: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/reports`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export investments
  exportInvestments: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/investments`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export goals
  exportGoals: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/goals`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export debts
  exportDebts: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/debts`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export budgets
  exportBudgets: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/budgets`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Export all data
  exportAllData: async (exportData) => {
    const response = await fetch(`${API_BASE_URL}/export/all`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(exportData),
    });
    return handleResponse(response);
  },

  // Get Monte Carlo simulations
  getMonteCarloSimulations: async () => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Get Monte Carlo simulation results
  getMonteCarloSimulationResults: async (simulationId) => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations/${simulationId}`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Delete Monte Carlo simulation
  deleteMonteCarloSimulation: async (simulationId) => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/simulations/${simulationId}`, {
      method: 'DELETE',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // Run risk assessment simulation
  runRiskAssessment: async (riskData) => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/risk-assessment`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(riskData),
    });
    return handleResponse(response);
  },

  // Run retirement planning simulation
  runRetirementPlanning: async (retirementData) => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/retirement-planning`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(retirementData),
    });
    return handleResponse(response);
  },

  // Run portfolio optimization simulation
  runPortfolioOptimization: async (portfolioData) => {
    const response = await fetch(`${API_BASE_URL}/monte-carlo/portfolio-optimization`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(portfolioData),
    });
    return handleResponse(response);
  },

  // Health check
  getHealth: async () => {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: createHeaders(false),
    });
    return handleResponse(response);
  },

  // AI Chat status
  getChatStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/ai-chat/status`, {
      method: 'GET',
      headers: createHeaders(),
    });
    return handleResponse(response);
  },

  // AI Chat
  sendChatMessage: async (message) => {
    const response = await fetch(`${API_BASE_URL}/ai-chat/chat`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ message }),
    });
    return handleResponse(response);
  },
};

// Legacy API exports for backward compatibility
export const accountAPI = authAPI;
export const transactionAPI = authAPI;
export const goalAPI = authAPI;
export const budgetAPI = authAPI;
export const analyticsAPI = authAPI;
export const aiAPI = authAPI; 