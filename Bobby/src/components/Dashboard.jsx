import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { accountAPI, transactionAPI, dashboardAPI, analyticsAPI } from '../utils/api';
import { loadAccounts } from '../store/accountsSlice';
import { Link, useLocation } from 'react-router-dom';
import AccountCard from './AccountCard';
import TransactionList from './TransactionList';
import LoadingSkeleton from './LoadingSkeleton';

import AddAccountModal from './AddAccountModal';
import AddTransactionModal from './AddTransactionModal';
import NetWorthChart from './charts/NetWorthChart';
import SpendingChart from './charts/SpendingChart';
import FinancialInsights from './FinancialInsights';
import AccountPerformance from './AccountPerformance';
import APITest from './APITest';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';

const Dashboard = () => {
  const dispatch = useDispatch();
  // Read accounts straight from the store at render time: they load after the
  // dashboard data, so a copy taken in loadDashboardData would stay empty.
  const { accounts = [], loading: accountsLoading } = useSelector((state) => state.accounts);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileButtonRef = useRef(null);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [showAddTransactionModal, setShowAddTransactionModal] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    loadDashboardData();
    dispatch(loadAccounts());
  }, [dispatch]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Loading dashboard data from real APIs...');
      
      // Try to load real data from multiple APIs (accounts are now loaded via Redux)
      const [transactionsResponse, spendingResponse, dashboardSummaryResponse, analyticsSummaryResponse] = await Promise.allSettled([
        transactionAPI.getTransactions(),
        transactionAPI.getSpendingByCategory(),
        dashboardAPI.getDashboardSummary(),
        analyticsAPI.getAnalyticsSummary()
      ]);

      // Use accounts from Redux store
      const accountsData = accounts || [];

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
      const totalBalance = accountsData.reduce((sum, account) => sum + (account.balance || 0), 0);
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
        accounts: accountsData,
        recentTransactions,
        spendingByCategory,
        // Include additional data from summaries if available
        dashboardSummary,
        analyticsSummary
      };

      // Check if we have any real data
      const hasRealData = accountsData.length > 0 || recentTransactions.length > 0 || Object.keys(spendingByCategory).length > 0;
      
      if (hasRealData) {
        console.log('Using real API data:', realDashboardData);
        setDashboardData(realDashboardData);
      } else {
        setError('No real data available.');
      }
      
      setError('');
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Real data unavailable: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async (newAccount) => {
    try {
      console.log('Creating account via API:', newAccount);
      
      // AccountDTO: { name, accountNumber, accountType, balance, color, userId }
      // TODO: Ensure newAccount contains all required AccountDTO fields
      const response = await accountAPI.createAccount(newAccount);
      console.log('Account created successfully:', response.data);
      
      // Refresh dashboard data and accounts from backend
      await loadDashboardData();
      dispatch(loadAccounts());
      
    } catch (error) {
      console.error('Failed to create account:', error);
      setError('Failed to create account: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEditAccount = async (updatedAccount) => {
    await loadDashboardData();
  };

  const handleDeleteAccount = async (accountId) => {
    await loadDashboardData();
  };

  const handleAddTransaction = async (newTransaction) => {
    try {
      console.log('Creating transaction via API:', newTransaction);
      
      // TransactionRequest: { accountId, amount, type, category, description, transactionDate }
      // TODO: Ensure newTransaction contains all required TransactionRequest fields
      const response = await transactionAPI.createTransaction(newTransaction);
      console.log('Transaction created successfully:', response.data);
      
      // Refresh dashboard data to get updated transactions from backend
      await loadDashboardData();
      
    } catch (error) {
      console.error('Failed to create transaction:', error);
      setError('Failed to create transaction: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEditProfile = () => {
    // Placeholder for edit profile logic
    alert('Edit profile feature coming soon!');
    setProfileMenuOpen(false);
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
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.username || 'User'}!</p>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <NetWorthChart data={accounts} />
                <SpendingChart transactions={dashboardData?.recentTransactions || []} />
              </div>

              {/* Financial Insights and Account Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <FinancialInsights />
                <AccountPerformance accounts={accounts} />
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
                  {accounts.map((account) => (
                    <AccountCard 
                      key={account.id} 
                      account={account} 
                      onUpdate={loadDashboardData}
                      onEdit={handleEditAccount}
                      onDelete={handleDeleteAccount}
                    />
                  ))}
                  {accounts.length === 0 && (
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
        <PageFooter />
      </div>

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
        accounts={accounts}
      />
    </>
  );
};

export default Dashboard; 