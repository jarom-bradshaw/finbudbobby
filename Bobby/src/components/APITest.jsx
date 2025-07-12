import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import { Link, useLocation } from 'react-router-dom';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';


const APITest = () => {
  const { user, login, logout } = useAuth();
  const [testResults, setTestResults] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [credentials, setCredentials] = useState({
    email: 'wife@example.com',
    password: 'wife123'
  });
  const [testProgress, setTestProgress] = useState(0);
  const [totalTests, setTotalTests] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const testEndpoints = async () => {
    setIsRunning(true);
    setTestProgress(0);
    const results = {};
    let currentTest = 0;

    const updateProgress = () => {
      currentTest++;
      setTestProgress(Math.round((currentTest / totalTests) * 100));
    };

    try {
      // Test 1: Login
      console.log('Testing login...');
      const loginResult = await login(credentials);
      results.login = {
        success: loginResult.success,
        error: loginResult.error,
        timestamp: new Date().toISOString(),
        category: 'Authentication'
      };
      updateProgress();

      if (!loginResult.success) {
        throw new Error('Login failed, cannot test other endpoints');
      }

      // Authentication Tests
      console.log('Testing authentication endpoints...');

      // Test 2: Profile
      try {
        const profileResponse = await authAPI.getProfile();
        results.profile = {
          success: true,
          data: profileResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Authentication'
        };
      } catch (error) {
        results.profile = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Authentication'
        };
      }
      updateProgress();

      // Test 3: Token Validation
      try {
        const tokenValidationResponse = await authAPI.validateToken();
        results.tokenValidation = {
          success: true,
          data: tokenValidationResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Authentication'
        };
      } catch (error) {
        results.tokenValidation = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Authentication'
        };
      }
      updateProgress();

      // Account Management Tests
      console.log('Testing account management endpoints...');
      
      // Test 4: Get Accounts
      try {
        const accountsResponse = await authAPI.getAccounts();
        results.accountsGet = {
          success: true,
          data: accountsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      } catch (error) {
        results.accountsGet = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      }
      updateProgress();

      // Test 5: Create Account
      try {
        const accountData = {
          name: "Test Account",
          accountType: "CHECKING",
          accountNumber: "1234567890",
          balance: 1000.00,
          userId: user?.id || 8
        };
        const createAccountResponse = await authAPI.createAccount(accountData);
        results.accountsPost = {
          success: true,
          data: createAccountResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      } catch (error) {
        results.accountsPost = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      }
      updateProgress();

      // Test 6: Deposit
      try {
        const depositData = {
          accountId: 1,
          amount: 100.00,
          description: "Test deposit"
        };
        const depositResponse = await authAPI.deposit(depositData);
        results.deposit = {
          success: true,
          data: depositResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      } catch (error) {
        results.deposit = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      }
      updateProgress();

      // Test 7: Withdraw
      try {
        const withdrawData = {
          accountId: 1,
          amount: 50.00,
          description: "Test withdrawal"
        };
        const withdrawResponse = await authAPI.withdraw(withdrawData);
        results.withdraw = {
          success: true,
          data: withdrawResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      } catch (error) {
        results.withdraw = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      }
      updateProgress();

      // Test 8: Transfer
      try {
        const transferData = {
          fromAccountId: 1,
          toAccountId: 2,
          amount: 25.00,
          description: "Test transfer"
        };
        const transferResponse = await authAPI.transfer(transferData);
        results.transfer = {
          success: true,
          data: transferResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      } catch (error) {
        results.transfer = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Account Management'
        };
      }
      updateProgress();

      // Transaction Management Tests
      console.log('Testing transaction management endpoints...');
      
      // Test 9: Get Transactions
      try {
        const transactionsResponse = await authAPI.getTransactions();
        results.transactionsGet = {
          success: true,
          data: transactionsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      } catch (error) {
        results.transactionsGet = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      }
      updateProgress();

      // Test 10: Transaction Summary
      try {
        const transactionSummaryResponse = await authAPI.getTransactionSummary();
        results.transactionSummary = {
          success: true,
          data: transactionSummaryResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      } catch (error) {
        results.transactionSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      }
      updateProgress();

      // Test 11: Spending by Category
      try {
        const spendingResponse = await authAPI.getSpendingByCategory();
        results.spendingByCategory = {
          success: true,
          data: spendingResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      } catch (error) {
        results.spendingByCategory = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      }
      updateProgress();

      // Test 12: Transaction Trends
      try {
        const trendsResponse = await authAPI.getTransactionTrends();
        results.transactionTrends = {
          success: true,
          data: trendsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      } catch (error) {
        results.transactionTrends = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      }
      updateProgress();

      // Test 13: Monthly Analysis
      try {
        const monthlyResponse = await authAPI.getMonthlyAnalysis();
        results.monthlyAnalysis = {
          success: true,
          data: monthlyResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      } catch (error) {
        results.monthlyAnalysis = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Transaction Management'
        };
      }
      updateProgress();

      // Goals Management Tests
      console.log('Testing goals management endpoints...');
      
      // Test 14: Get Goals
      try {
        const goalsResponse = await authAPI.getGoals();
        results.goals = {
          success: true,
          data: goalsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.goals = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Test 15: Create Goal
      try {
        const goalData = {
          name: "Test Goal",
          description: "A test financial goal",
          targetAmount: 5000.00,
          currentAmount: 1000.00,
          type: "SHORT_TERM",
          status: "ACTIVE",
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          userId: user?.id || 8
        };
        const createGoalResponse = await authAPI.createGoal(goalData);
        results.createGoal = {
          success: true,
          data: createGoalResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.createGoal = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Test 16: Goal Summary
      try {
        const goalSummaryResponse = await authAPI.getGoalSummary();
        results.goalSummary = {
          success: true,
          data: goalSummaryResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.goalSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Budget Management Tests
      console.log('Testing budget management endpoints...');
      
      // Test 17: Get Budgets
      try {
        const budgetsResponse = await authAPI.getBudgets();
        results.budgets = {
          success: true,
          data: budgetsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.budgets = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Test 18: Create Budget
      try {
        const budgetData = {
          name: "Test Budget",
          category: "FOOD",
          amount: 500.00,
          period: "MONTHLY",
          description: "A test monthly budget",
          userId: user?.id || 8
        };
        const createBudgetResponse = await authAPI.createBudget(budgetData);
        results.createBudget = {
          success: true,
          data: createBudgetResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.createBudget = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Test 19: Budget Summary
      try {
        const budgetSummaryResponse = await authAPI.getBudgetSummary();
        results.budgetSummary = {
          success: true,
          data: budgetSummaryResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      } catch (error) {
        results.budgetSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Financial Planning'
        };
      }
      updateProgress();

      // Dashboard Tests
      console.log('Testing dashboard endpoints...');
      
      // Test 20: Dashboard
      try {
        const dashboardResponse = await authAPI.getDashboard();
        results.dashboard = {
          success: true,
          data: dashboardResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.dashboard = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 21: Dashboard Summary
      try {
        const dashboardSummaryResponse = await authAPI.getDashboardSummary();
        results.dashboardSummary = {
          success: true,
          data: dashboardSummaryResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.dashboardSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Analytics Tests
      console.log('Testing analytics endpoints...');
      
      // Test 22: Analytics Summary
      try {
        const analyticsResponse = await authAPI.getAnalytics();
        results.analyticsSummary = {
          success: true,
          data: analyticsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.analyticsSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 23: Transaction Analytics
      try {
        const transactionAnalyticsResponse = await authAPI.getTransactionAnalytics();
        results.transactionAnalytics = {
          success: true,
          data: transactionAnalyticsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.transactionAnalytics = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 24: Spending Analytics
      try {
        const spendingAnalyticsResponse = await authAPI.getSpendingAnalytics();
        results.spendingAnalytics = {
          success: true,
          data: spendingAnalyticsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.spendingAnalytics = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 25: Account Analytics
      try {
        const accountAnalyticsResponse = await authAPI.getAccountAnalytics();
        results.accountAnalytics = {
          success: true,
          data: accountAnalyticsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.accountAnalytics = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Financial Analysis Tests
      console.log('Testing financial analysis endpoints...');
      
      // Test 26: Financial Trends
      try {
        const trendsResponse = await authAPI.getFinancialTrends();
        results.financialTrends = {
          success: true,
          data: trendsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.financialTrends = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 27: Transaction Statistics
      try {
        const statisticsResponse = await authAPI.getTransactionStatistics();
        results.transactionStatistics = {
          success: true,
          data: statisticsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.transactionStatistics = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Test 28: Spending by Month
      try {
        const spendingByMonthResponse = await authAPI.getSpendingByMonth();
        results.spendingByMonth = {
          success: true,
          data: spendingByMonthResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      } catch (error) {
        results.spendingByMonth = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Analytics & Reporting'
        };
      }
      updateProgress();

      // Investment Management Tests
      console.log('Testing investment management endpoints...');
      
      // Test 29: Get Investments
      try {
        const investmentsResponse = await authAPI.getInvestments();
        results.investments = {
          success: true,
          data: investmentsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      } catch (error) {
        results.investments = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      }
      updateProgress();

      // Test 30: Portfolio Value
      try {
        const portfolioResponse = await authAPI.getPortfolioValue();
        results.portfolioValue = {
          success: true,
          data: portfolioResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      } catch (error) {
        results.portfolioValue = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      }
      updateProgress();

      // Test 31: Unrealized Gain/Loss
      try {
        const gainLossResponse = await authAPI.getUnrealizedGainLoss();
        results.unrealizedGainLoss = {
          success: true,
          data: gainLossResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      } catch (error) {
        results.unrealizedGainLoss = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      }
      updateProgress();

      // Test 32: Cost Basis
      try {
        const costBasisResponse = await authAPI.getCostBasis();
        results.costBasis = {
          success: true,
          data: costBasisResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      } catch (error) {
        results.costBasis = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Investment Management'
        };
      }
      updateProgress();

      // Debt Management Tests
      console.log('Testing debt management endpoints...');
      
      // Test 33: Get Debts
      try {
        const debtsResponse = await authAPI.getDebts();
        results.debts = {
          success: true,
          data: debtsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.debts = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 34: Debt Summary
      try {
        const debtSummaryResponse = await authAPI.getDebtSummary();
        results.debtSummary = {
          success: true,
          data: debtSummaryResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.debtSummary = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 35: Total Debt Amount
      try {
        const totalDebtResponse = await authAPI.getTotalDebtAmount();
        results.totalDebtAmount = {
          success: true,
          data: totalDebtResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.totalDebtAmount = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 36: Total Minimum Payments
      try {
        const minPaymentsResponse = await authAPI.getTotalMinimumPayments();
        results.totalMinimumPayments = {
          success: true,
          data: minPaymentsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.totalMinimumPayments = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 37: Debt Analysis
      try {
        const debtAnalysisResponse = await authAPI.getDebtAnalysis();
        results.debtAnalysis = {
          success: true,
          data: debtAnalysisResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.debtAnalysis = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 38: Generate Snowball Strategy
      try {
        const snowballResponse = await authAPI.generateSnowballStrategy();
        results.snowballStrategy = {
          success: true,
          data: snowballResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.snowballStrategy = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 39: Generate Avalanche Strategy
      try {
        const avalancheResponse = await authAPI.generateAvalancheStrategy();
        results.avalancheStrategy = {
          success: true,
          data: avalancheResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.avalancheStrategy = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Test 40: Compare Strategies
      try {
        const compareResponse = await authAPI.compareDebtStrategies();
        results.compareStrategies = {
          success: true,
          data: compareResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      } catch (error) {
        results.compareStrategies = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Debt Management'
        };
      }
      updateProgress();

      // Category Management Tests
      console.log('Testing category management endpoints...');
      
      // Test 41: Get Categories
      try {
        const categoriesResponse = await authAPI.getCategories();
        results.categories = {
          success: true,
          data: categoriesResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Category Management'
        };
      } catch (error) {
        results.categories = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Category Management'
        };
      }
      updateProgress();

      // Test 42: Get System Categories
      try {
        const systemCategoriesResponse = await authAPI.getSystemCategories();
        results.systemCategories = {
          success: true,
          data: systemCategoriesResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Category Management'
        };
      } catch (error) {
        results.systemCategories = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Category Management'
        };
      }
      updateProgress();

      // Export Tests
      console.log('Testing export endpoints...');
      
      // Test 43: Get Export Jobs
      try {
        const exportJobsResponse = await authAPI.getExportJobs();
        results.exportJobs = {
          success: true,
          data: exportJobsResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Export & Reporting'
        };
      } catch (error) {
        results.exportJobs = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Export & Reporting'
        };
      }
      updateProgress();

      // Monte Carlo Tests
      console.log('Testing Monte Carlo simulation endpoints...');
      
      // Test 44: Get Monte Carlo Simulations
      try {
        const monteCarloResponse = await authAPI.getMonteCarloSimulations();
        results.monteCarloSimulations = {
          success: true,
          data: monteCarloResponse.data,
          timestamp: new Date().toISOString(),
          category: 'Advanced Analytics'
        };
      } catch (error) {
        results.monteCarloSimulations = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'Advanced Analytics'
        };
      }
      updateProgress();

      // System Health Tests
      console.log('Testing system health endpoints...');
      
      // Test 45: Health Check
      try {
        const healthResponse = await authAPI.getHealth();
        results.health = {
          success: true,
          data: healthResponse.data,
          timestamp: new Date().toISOString(),
          category: 'System Health'
        };
      } catch (error) {
        results.health = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'System Health'
        };
      }
      updateProgress();

      // Test 46: AI Chat Status
      try {
        const chatStatusResponse = await authAPI.getChatStatus();
        results.aiChatStatus = {
          success: true,
          data: chatStatusResponse.data,
          timestamp: new Date().toISOString(),
          category: 'System Health'
        };
      } catch (error) {
        results.aiChatStatus = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: 'System Health'
        };
      }
      updateProgress();

    } catch (error) {
      console.error('API test error:', error);
      results.general = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
        category: 'General'
      };
    }

    setTestResults(results);
    setIsRunning(false);
    setTestProgress(100);
  };

  useEffect(() => {
    // Calculate total number of tests
    const testCount = 46; // Update this number when adding new tests
    setTotalTests(testCount);
  }, []);

  const handleCredentialChange = (field, value) => {
    setCredentials(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getStatusIcon = (success) => {
    return success ? '✅' : '❌';
  };

  const getStatusColor = (success) => {
    return success ? 'text-green-600' : 'text-red-600';
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Authentication': 'bg-blue-50 border-blue-200',
      'Account Management': 'bg-green-50 border-green-200',
      'Transaction Management': 'bg-purple-50 border-purple-200',
      'Financial Planning': 'bg-orange-50 border-orange-200',
      'Analytics & Reporting': 'bg-indigo-50 border-indigo-200',
      'Investment Management': 'bg-yellow-50 border-yellow-200',
      'Debt Management': 'bg-red-50 border-red-200',
      'Category Management': 'bg-teal-50 border-teal-200',
      'Export & Reporting': 'bg-pink-50 border-pink-200',
      'Advanced Analytics': 'bg-gray-50 border-gray-200',
      'System Health': 'bg-gray-50 border-gray-200',
      'General': 'bg-gray-50 border-gray-200'
    };
    return colors[category] || 'bg-gray-50 border-gray-200';
  };

  const categorizeTests = () => {
    const categorized = {};
    Object.entries(testResults).forEach(([testName, result]) => {
      const category = result.category || 'General';
      if (!categorized[category]) {
        categorized[category] = [];
      }
      categorized[category].push(testName);
    });
    return categorized;
  };

  const getCategoryStats = (category) => {
    const tests = categorizeTests()[category] || [];
    const passed = tests.filter(test => testResults[test]?.success).length;
    const total = tests.length;
    return { passed, total, percentage: total > 0 ? Math.round((passed / total) * 100) : 0 };
  };

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
        <PageHeader />
        {/* Hamburger button for mobile */}
        <div className="sticky top-0 z-10 lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-100">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            onClick={() => setIsSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
        {/* Main content */}
        <main className="flex-1">
          <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-6">🚀 Comprehensive API Integration Test Suite</h1>
        
        {/* Credentials Section */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Test Credentials</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => handleCredentialChange('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => handleCredentialChange('password', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
              />
            </div>
          </div>
        </div>

        {/* Test Controls */}
        <div className="mb-6 flex gap-4">
        <button
            onClick={testEndpoints}
            disabled={isRunning}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
                    {isRunning ? `Running Tests... ${testProgress}%` : '🚀 Run All API Tests'}
        </button>
        <button
                    onClick={() => {
                      setTestResults({});
                      setTestProgress(0);
                    }}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
        >
            Clear Results
        </button>
      </div>

              {/* Progress Bar */}
              {isRunning && (
                <div className="mb-6">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                      style={{ width: `${testProgress}%` }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-600 mt-2">
                    Progress: {testProgress}% ({Math.round((testProgress / 100) * totalTests)}/{totalTests} tests)
                  </div>
                </div>
              )}

        {/* Test Results */}
        {Object.keys(testResults).length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Test Results by Category</h2>
            
                  {Object.entries(categorizeTests()).map(([category, tests]) => {
                    const stats = getCategoryStats(category);
                    return (
              <div key={category} className={`border rounded-lg p-4 ${getCategoryColor(category)}`}>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-medium">{category}</h3>
                            <div className="text-sm text-gray-600">
                              {stats.passed}/{stats.total} passed ({stats.percentage}%)
                            </div>
                          </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {tests.map((testName) => {
                    const result = testResults[testName];
                    return (
                      <div key={testName} className="bg-white rounded p-3 border">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium capitalize">
                            {testName.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <span className={`text-xs font-semibold ${getStatusColor(result.success)}`}>
                            {getStatusIcon(result.success)}
                          </span>
                        </div>
                        
                        <div className="text-xs text-gray-600 mb-1">
                          {new Date(result.timestamp).toLocaleTimeString()}
                        </div>
                        
                        {result.error && (
                          <div className="text-red-600 text-xs bg-red-50 p-1 rounded">
                            {result.error}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
          </div>
                    );
                  })}
      </div>
        )}

        {/* Summary */}
        {Object.keys(testResults).length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Test Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Total Tests:</span> {Object.keys(testResults).length}
              </div>
              <div>
                <span className="font-medium">Passed:</span> {Object.values(testResults).filter(r => r.success).length}
              </div>
              <div>
                <span className="font-medium">Failed:</span> {Object.values(testResults).filter(r => !r.success).length}
              </div>
              <div>
                <span className="font-medium">Success Rate:</span> {Math.round((Object.values(testResults).filter(r => r.success).length / Object.keys(testResults).length) * 100)}%
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default APITest; 