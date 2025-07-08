import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { accountAPI, transactionAPI } from '../utils/api';
import { Link, useLocation } from 'react-router-dom';
import AccountCard from './AccountCard';
import TransactionList from './TransactionList';
import LoadingSkeleton from './LoadingSkeleton';
import MobileNavigation from './MobileNavigation';
import AddAccountModal from './AddAccountModal';
import AddTransactionModal from './AddTransactionModal';
import NetWorthChart from './charts/NetWorthChart';
import SpendingChart from './charts/SpendingChart';
import FinancialInsights from './FinancialInsights';
import AccountPerformance from './AccountPerformance';
import APITest from './APITest';

// Mock data for fallback (keeping for demo purposes)
const MOCK_DASHBOARD_DATA = {
  totalBalance: 15420.50,
  monthlyIncome: 8500.00,
  monthlyExpenses: 3200.00,
  savingsRate: 62.4,
  accounts: [
    {
      id: 1,
      name: 'Main Checking',
      balance: 5420.50,
      accountType: 'checking',
      accountNumber: '****1234',
      color: '#3B82F6'
    },
    {
      id: 2,
      name: 'Savings Account',
      balance: 8500.00,
      accountType: 'savings',
      accountNumber: '****5678',
      color: '#10B981'
    },
    {
      id: 3,
      name: 'Investment Portfolio',
      balance: 1500.00,
      accountType: 'investment',
      accountNumber: '****9012',
      color: '#F59E0B'
    }
  ],
  recentTransactions: [
    {
      id: 1,
      description: 'Grocery Store',
      amount: -85.50,
      type: 'expense',
      category: 'Food & Dining',
      date: '2024-01-15'
    },
    {
      id: 2,
      description: 'Salary Deposit',
      amount: 4250.00,
      type: 'income',
      category: 'Salary',
      date: '2024-01-14'
    },
    {
      id: 3,
      description: 'Gas Station',
      amount: -45.00,
      type: 'expense',
      category: 'Transportation',
      date: '2024-01-13'
    },
    {
      id: 4,
      description: 'Online Purchase',
      amount: -120.00,
      type: 'expense',
      category: 'Shopping',
      date: '2024-01-12'
    }
  ],
  spendingByCategory: {
    'Food & Dining': 450.00,
    'Transportation': 200.00,
    'Shopping': 300.00,
    'Entertainment': 150.00,
    'Utilities': 180.00
  }
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [showAddTransactionModal, setShowAddTransactionModal] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Loading dashboard data from real APIs...');
      
      // Try to load real data from multiple APIs
      const [accountsResponse, transactionsResponse, spendingResponse, dashboardSummaryResponse, analyticsSummaryResponse] = await Promise.allSettled([
        accountAPI.getAccounts(),
        transactionAPI.getTransactions(),
        transactionAPI.getSpendingByCategory(),
        transactionAPI.getDashboardSummary(),
        transactionAPI.getAnalytics()
      ]);

      // Process accounts
      let accounts = [];
      if (accountsResponse.status === 'fulfilled' && accountsResponse.value.status === 'SUCCESS') {
        accounts = accountsResponse.value.data || [];
      }

      // Process transactions
      let recentTransactions = [];
      if (transactionsResponse.status === 'fulfilled' && transactionsResponse.value.status === 'SUCCESS') {
        recentTransactions = (transactionsResponse.value.data || []).slice(0, 10); // Get last 10
      }

      // Process spending by category
      let spendingByCategory = {};
      if (spendingResponse.status === 'fulfilled' && spendingResponse.value.status === 'SUCCESS') {
        spendingByCategory = spendingResponse.value.data || {};
      }

      // Process dashboard summary
      let dashboardSummary = {};
      if (dashboardSummaryResponse.status === 'fulfilled' && dashboardSummaryResponse.value.status === 'SUCCESS') {
        dashboardSummary = dashboardSummaryResponse.value.data || {};
      }

      // Process analytics summary
      let analyticsSummary = {};
      if (analyticsSummaryResponse.status === 'fulfilled' && analyticsSummaryResponse.value.status === 'SUCCESS') {
        analyticsSummary = analyticsSummaryResponse.value.data || {};
      }

      // Calculate totals from real data or use summary data if available
      const totalBalance = accounts.reduce((sum, account) => sum + (account.balance || 0), 0);
      const monthlyIncome = analyticsSummary.monthlyIncome || recentTransactions
        .filter(t => t.type === 'income' || t.amount > 0)
        .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0);
      const monthlyExpenses = analyticsSummary.monthlyExpenses || recentTransactions
        .filter(t => t.type === 'expense' || t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0);
      const savingsRate = analyticsSummary.savingsRate || (monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0);

      const realDashboardData = {
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        savingsRate: Math.round(savingsRate * 10) / 10,
        accounts,
        recentTransactions,
        spendingByCategory,
        // Include additional data from summaries if available
        dashboardSummary,
        analyticsSummary
      };

      // Check if we have any real data
      const hasRealData = accounts.length > 0 || recentTransactions.length > 0 || Object.keys(spendingByCategory).length > 0;
      
      if (hasRealData) {
        console.log('Using real API data:', realDashboardData);
        setDashboardData(realDashboardData);
      } else {
        console.log('No real data available, using mock data as fallback');
        setDashboardData(MOCK_DASHBOARD_DATA);
      }
      
      setError('');
    } catch (err) {
      console.error('Dashboard error:', err);
      console.log('Falling back to mock data due to error');
      setDashboardData(MOCK_DASHBOARD_DATA);
      setError('Using demo data - real data unavailable: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async (newAccount) => {
    try {
      console.log('Creating account via API:', newAccount);
      
      // Call the real API
      const response = await accountAPI.createAccount(newAccount);
      console.log('Account created successfully:', response.data);
      
      // Refresh dashboard data to get updated accounts from backend
      await loadDashboardData();
      
    } catch (error) {
      console.error('Failed to create account:', error);
      
      // Fallback to mock data for demo purposes
      setDashboardData(prev => ({
        ...prev,
        accounts: [...(prev?.accounts || []), newAccount],
        totalBalance: (prev?.totalBalance || 0) + newAccount.balance
      }));
    }
  };

  const handleAddTransaction = async (newTransaction) => {
    try {
      console.log('Creating transaction via API:', newTransaction);
      
      // Call the real API
      const response = await transactionAPI.createTransaction(newTransaction);
      console.log('Transaction created successfully:', response.data);
      
      // Refresh dashboard data to get updated transactions from backend
      await loadDashboardData();
      
    } catch (error) {
      console.error('Failed to create transaction:', error);
      
      // Fallback to mock data for demo purposes
      setDashboardData(prev => ({
        ...prev,
        recentTransactions: [newTransaction, ...(prev?.recentTransactions || [])]
      }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <LoadingSkeleton type="dashboard" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Failed to Load Dashboard
          </h1>
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          <button
            onClick={loadDashboardData}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-semibold text-gray-900">
                FinBud Bobby
              </h1>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
              <Link
                to="/dashboard"
                className={`${
                  location.pathname === '/dashboard'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                </svg>
                Dashboard
              </Link>
              
              <Link
                to="/chat"
                className={`${
                  location.pathname === '/chat'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                AI Chat
              </Link>

              <Link
                to="/budget"
                className={`${
                  location.pathname === '/budget'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Budget Management
              </Link>

              <Link
                to="/goals"
                className={`${
                  location.pathname === '/goals'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Goal Tracking
              </Link>

              <Link
                to="/analytics"
                className={`${
                  location.pathname === '/analytics'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Analytics
              </Link>

              <Link
                to="/accessibility"
                className={`${
                  location.pathname === '/accessibility'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Accessibility
              </Link>

              <Link
                to="/pwa"
                className={`${
                  location.pathname === '/pwa'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                PWA Features
              </Link>

              <Link
                to="/investments"
                className={`${
                  location.pathname === '/investments'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Investments
              </Link>

              <Link
                to="/debts"
                className={`${
                  location.pathname === '/debts'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Debt Management
              </Link>

              {/* Development/Testing Links */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Development
                </h3>
              </div>

              <Link
                to="/api-test"
                className={`${
                  location.pathname === '/api-test'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                API Test Suite
              </Link>

              <Link
                to="/schema-test"
                className={`${
                  location.pathname === '/schema-test'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Schema Validation
              </Link>

              <Link
                to="/full-api-test"
                className={`${
                  location.pathname === '/full-api-test'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
              >
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Full API Test Suite
              </Link>
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div>
                <p className="text-sm font-medium text-gray-700">{user?.username}</p>
                <button
                  onClick={logout}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="md:hidden">
        <div className="fixed inset-0 flex z-40">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
          <div className={`relative flex-1 flex flex-col max-w-xs w-full bg-white transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition ease-in-out duration-300`}>
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="sr-only">Close sidebar</span>
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
              <div className="flex-shrink-0 flex items-center px-4">
                <h1 className="text-xl font-semibold text-gray-900">FinBud Bobby</h1>
              </div>
              <nav className="mt-5 px-2 space-y-1">
                <Link
                  to="/dashboard"
                  className={`${
                    location.pathname === '/dashboard'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/chat"
                  className={`${
                    location.pathname === '/chat'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  AI Chat
                </Link>
                <Link
                  to="/budget"
                  className={`${
                    location.pathname === '/budget'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  Budget Management
                </Link>
                <Link
                  to="/goals"
                  className={`${
                    location.pathname === '/goals'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  Goal Tracking
                </Link>
                <Link
                  to="/analytics"
                  className={`${
                    location.pathname === '/analytics'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  Analytics
                </Link>
                <Link
                  to="/accessibility"
                  className={`${
                    location.pathname === '/accessibility'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  Accessibility
                </Link>
                <Link
                  to="/pwa"
                  className={`${
                    location.pathname === '/pwa'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  PWA Features
                </Link>
                <Link
                  to="/investments"
                  className={`${
                    location.pathname === '/investments'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  📈 Investments
                </Link>
                <Link
                  to="/debts"
                  className={`${
                    location.pathname === '/debts'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  💳 Debt Management
                </Link>
                <Link
                  to="/investments"
                  className={`${
                    location.pathname === '/investments'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  📈 Investments
                </Link>
                <Link
                  to="/debts"
                  className={`${
                    location.pathname === '/debts'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                  onClick={() => setSidebarOpen(false)}
                >
                  💳 Debt Management
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Top bar */}
      <div className="md:pl-64 flex flex-col flex-1">
        <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-100">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Main content */}
        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.username || 'User'}!</p>
              </div>

              {/* API Test Section - Remove this after testing */}
              <div className="mb-8">
                <APITest />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <NetWorthChart />
                <SpendingChart />
              </div>

              {/* Financial Insights and Account Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <FinancialInsights />
                <AccountPerformance accounts={dashboardData?.accounts || []} />
              </div>

              {/* Quick Actions */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Link
                    to="/chat"
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">💬</div>
                      <div className="font-medium text-gray-900">AI Chat</div>
                      <div className="text-sm text-gray-500">Get financial advice</div>
                    </div>
                  </Link>
                  <Link
                    to="/budget"
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">💰</div>
                      <div className="font-medium text-gray-900">Budget</div>
                      <div className="text-sm text-gray-500">Manage spending</div>
                    </div>
                  </Link>
                  <Link
                    to="/goals"
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">🎯</div>
                      <div className="font-medium text-gray-900">Goals</div>
                      <div className="text-sm text-gray-500">Track progress</div>
                    </div>
                  </Link>
                  <Link
                    to="/analytics"
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow"
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">📊</div>
                      <div className="font-medium text-gray-900">Analytics</div>
                      <div className="text-sm text-gray-500">View insights</div>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Accounts Grid */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Your Accounts</h3>
                  <button 
                    onClick={() => setShowAddAccountModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Add Account
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {dashboardData?.accounts?.map((account) => (
                    <AccountCard key={account.id} account={account} onUpdate={loadDashboardData} />
                  ))}
                  {(!dashboardData?.accounts || dashboardData.accounts.length === 0) && (
                    <div className="col-span-full text-center text-gray-500 py-8">
                      <div className="text-4xl mb-4">🏦</div>
                      <div className="text-lg font-medium mb-2">No accounts yet</div>
                      <div className="text-sm mb-4">Add your first account to get started</div>
                      <button 
                        onClick={() => setShowAddAccountModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
                      >
                        Add Account
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Transactions */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Recent Transactions</h3>
                  <button 
                    onClick={() => setShowAddTransactionModal(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Add Transaction
                  </button>
                </div>
                <div className="bg-white shadow rounded-lg">
                  <TransactionList 
                    transactions={dashboardData?.recentTransactions || []} 
                    onUpdate={loadDashboardData}
                  />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      {/* Mobile Navigation */}
      <MobileNavigation />

      {/* Modals */}
      <AddAccountModal
        isOpen={showAddAccountModal}
        onClose={() => setShowAddAccountModal(false)}
        onAdd={handleAddAccount}
      />
      
      <AddTransactionModal
        isOpen={showAddTransactionModal}
        onClose={() => setShowAddTransactionModal(false)}
        onAdd={handleAddTransaction}
        accounts={dashboardData?.accounts || []}
      />
    </div>
  );
};

export default Dashboard; 