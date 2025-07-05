import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../utils/api';
import { Link } from 'react-router-dom';
import AccountCard from './AccountCard';
import TransactionList from './TransactionList';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, logout } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getDashboard();
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Personal Finance Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.username}</span>
              <Link
                to="/chat"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                AI Chat
              </Link>
              <button
                onClick={logout}
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Net Worth Summary */}
        <div className="mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Total Net Worth
                </h2>
                <p className="text-4xl font-bold text-green-600">
                  ${dashboardData?.totalBalance?.toLocaleString() || '0.00'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Accounts Grid */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Your Accounts</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dashboardData?.accounts?.map((account) => (
              <AccountCard key={account.id} account={account} onUpdate={loadDashboardData} />
            ))}
            {(!dashboardData?.accounts || dashboardData.accounts.length === 0) && (
              <div className="col-span-full text-center text-gray-500 py-8">
                No accounts found. Add your first account to get started.
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Transactions</h3>
          <div className="bg-white shadow rounded-lg">
            <TransactionList 
              transactions={dashboardData?.recentTransactions || []} 
              onUpdate={loadDashboardData}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 