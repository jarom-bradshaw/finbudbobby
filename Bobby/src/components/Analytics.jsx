import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { analyticsAPI, transactionAPI, dashboardAPI, accountAPI } from '../utils/api';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // overview, trends, cashflow, networth, reports, export
  const [dateRange, setDateRange] = useState('3months'); // 1month, 3months, 6months, 1year, custom
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
  const loadAnalytics = async () => {
    try {
      setLoading(true);
        setError('');

        // Fetch all analytics data in parallel
        const [
          analyticsSummary,
          transactionAnalytics,
          spendingAnalytics,
          accountAnalytics,
          transactionSummary,
          spendingByCategory,
          dashboardSummary,
          accounts
        ] = await Promise.all([
          analyticsAPI.getAnalyticsSummary().catch(() => ({ data: {} })),
          analyticsAPI.getTransactionAnalytics().catch(() => ({ data: [] })),
          analyticsAPI.getSpendingAnalytics().catch(() => ({ data: {} })),
          analyticsAPI.getAccountAnalytics().catch(() => ({ data: [] })),
          transactionAPI.getTransactionSummary().catch(() => ({ data: {} })),
          transactionAPI.getSpendingByCategory().catch(() => ({ data: {} })),
          dashboardAPI.getDashboardSummary().catch(() => ({ data: {} })),
          accountAPI.getAccounts().catch(() => ({ data: [] }))
        ]);

        // Calculate net worth from accounts
        const netWorth = accounts.data?.reduce((total, account) => total + (account.balance || 0), 0) || 0;

        // Calculate monthly income and expenses from transaction summary
        const monthlyIncome = transactionSummary.data?.monthlyIncome || 0;
        const monthlyExpenses = transactionSummary.data?.monthlyExpenses || 0;
        const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100).toFixed(1) : 0;

        // Get top spending category
        const spendingCategories = spendingByCategory.data || {};
        const topSpendingCategory = Object.keys(spendingCategories).length > 0 
          ? Object.entries(spendingCategories).sort(([,a], [,b]) => b - a)[0][0]
          : 'N/A';

        // Get top income source (simplified - could be enhanced with more detailed transaction analysis)
        const topIncomeSource = 'Salary'; // This would need more detailed transaction analysis

        // Generate historical data for trends
        const historicalData = generateHistoricalData(transactionAnalytics.data || [], accounts.data || []);

        // Combine all data
        const combinedData = {
          netWorth,
          monthlyIncome,
          monthlyExpenses,
          savingsRate,
          topSpendingCategory,
          topIncomeSource,
          transactionCount: transactionAnalytics.data?.length || 0,
          accountCount: accounts.data?.length || 0,
          spendingByCategory: spendingCategories,
          recentTransactions: transactionAnalytics.data?.slice(0, 5) || [],
          accountBalances: accounts.data?.map(acc => ({
            name: acc.name,
            balance: acc.balance,
            type: acc.accountType
          })) || [],
          analyticsSummary: analyticsSummary.data || {},
          dashboardData: dashboardSummary.data || {},
          historicalData,
          cashFlowData: generateCashFlowData(transactionAnalytics.data || []),
          netWorthHistory: generateNetWorthHistory(accounts.data || [], transactionAnalytics.data || [])
        };

        setAnalyticsData(combinedData);
    } catch (err) {
        console.error('Error loading analytics:', err);
        setError('Failed to load analytics data. Please try again.');
        setAnalyticsData(null);
    } finally {
      setLoading(false);
    }
  };

    loadAnalytics();
  }, []);

  // Generate historical data for trends
  const generateHistoricalData = (transactions, accounts) => {
    const months = 12;
    const data = [];
    const currentDate = new Date();
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.transactionDate);
        return transactionDate.getMonth() === date.getMonth() && 
               transactionDate.getFullYear() === date.getFullYear();
      });
      
      const income = monthTransactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'withdrawal')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      data.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        income,
        expenses,
        net: income - expenses,
        transactionCount: monthTransactions.length
      });
    }
    
    return data;
  };

  // Generate cash flow data
  const generateCashFlowData = (transactions) => {
    const categories = {};
    transactions.forEach(transaction => {
      const category = transaction.category || 'Uncategorized';
      if (!categories[category]) {
        categories[category] = { income: 0, expenses: 0 };
      }
      if (transaction.type === 'deposit') {
        categories[category].income += transaction.amount || 0;
      } else {
        categories[category].expenses += transaction.amount || 0;
      }
    });
    
    return Object.entries(categories).map(([category, data]) => ({
      category,
      income: data.income,
      expenses: data.expenses,
      net: data.income - data.expenses
    })).sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
  };

  // Generate net worth history
  const generateNetWorthHistory = (accounts, transactions) => {
    const months = 12;
    const data = [];
    const currentDate = new Date();
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.transactionDate);
        return transactionDate.getMonth() === date.getMonth() && 
               transactionDate.getFullYear() === date.getFullYear();
      });
      
      const netWorth = accounts.reduce((total, account) => {
        const accountTransactions = monthTransactions.filter(t => t.accountId === account.id);
        const accountChange = accountTransactions.reduce((sum, t) => {
          return sum + (t.type === 'deposit' ? t.amount : -t.amount);
        }, 0);
        return total + (account.balance || 0) + accountChange;
      }, 0);
      
      data.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        netWorth
      });
    }
    
    return data;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  // Export data functions
  const exportToCSV = (data, filename) => {
    const csvContent = "data:text/csv;charset=utf-8," + data;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportTransactions = () => {
    if (!analyticsData?.recentTransactions) return;
    
    const headers = "Date,Description,Amount,Type,Category\n";
    const rows = analyticsData.recentTransactions.map(t => 
      `${new Date(t.transactionDate).toLocaleDateString()},"${t.description || ''}",${t.amount},${t.type},${t.category || ''}`
    ).join('\n');
    
    exportToCSV(headers + rows, 'transactions.csv');
  };

  const exportNetWorth = () => {
    if (!analyticsData?.netWorthHistory) return;
    
    const headers = "Month,Net Worth\n";
    const rows = analyticsData.netWorthHistory.map(h => 
      `${h.month},${h.netWorth}`
    ).join('\n');
    
    exportToCSV(headers + rows, 'net-worth-history.csv');
  };

  // Summary cards with real data
  const summaryCards = [
    {
      label: 'Net Worth',
      value: formatCurrency(analyticsData?.netWorth),
      icon: '💰',
      color: 'bg-green-100 text-green-800',
      change: analyticsData?.analyticsSummary?.netWorthChange || 0
    },
    {
      label: 'Monthly Income',
      value: formatCurrency(analyticsData?.monthlyIncome),
      icon: '💰',
      color: 'bg-blue-100 text-blue-800',
      change: analyticsData?.analyticsSummary?.incomeChange || 0
    },
    {
      label: 'Monthly Expenses',
      value: formatCurrency(analyticsData?.monthlyExpenses),
      icon: '💸',
      color: 'bg-red-100 text-red-800',
      change: analyticsData?.analyticsSummary?.expenseChange || 0
    },
    {
      label: 'Savings Rate',
      value: `${analyticsData?.savingsRate || 0}%`,
      icon: '🏦',
      color: 'bg-yellow-100 text-yellow-800',
      change: analyticsData?.analyticsSummary?.savingsRateChange || 0
    },
  ];

  // Generate spending chart data
  const spendingChartData = analyticsData?.spendingByCategory ? 
    Object.entries(analyticsData.spendingByCategory).map(([category, amount]) => ({
      category,
      amount,
      percentage: ((amount / Object.values(analyticsData.spendingByCategory).reduce((a, b) => a + b, 0)) * 100).toFixed(1)
    })).sort((a, b) => b.amount - a.amount) : [];

  // Tab navigation component
  const TabNavigation = () => (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8">
        {[
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'trends', label: 'Spending Trends', icon: '📈' },
          { id: 'cashflow', label: 'Cash Flow', icon: '💱' },
          { id: 'networth', label: 'Net Worth', icon: '💰' },
          { id: 'reports', label: 'Custom Reports', icon: '📋' },
          { id: 'export', label: 'Export Data', icon: '📤' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === tab.id
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );

    return (
    <div className="min-h-screen bg-gray-50">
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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Insights</h1>
              </div>
          
          {error && (
            <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 font-semibold">
              {error}
        </div>
          )}
          
          {loading ? (
            <div className="text-center text-gray-500 py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              Loading analytics...
          </div>
          ) : !analyticsData ? (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-4">📊</div>
              <div className="text-lg font-medium mb-2">No analytics data available</div>
              <div className="text-sm">Add some transactions and accounts to see your financial insights</div>
            </div>
          ) : (
            <>
              <TabNavigation />

              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                    {summaryCards.map(card => (
                      <div key={card.label} className={`rounded-lg shadow bg-white p-6 flex flex-col items-center ${card.color}`}>
                        <div className="text-3xl mb-2">{card.icon}</div>
                        <div className="text-lg font-bold">{card.value}</div>
                        <div className="text-sm text-gray-700 mt-1">{card.label}</div>
                        {card.change !== 0 && (
                          <div className={`text-xs mt-1 ${card.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {card.change > 0 ? '↗' : '↘'} {Math.abs(card.change).toFixed(1)}%
        </div>
                        )}
      </div>
                    ))}
                  </div>

                  {/* Charts Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Spending by Category Chart */}
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-lg font-semibold mb-4">Spending by Category</div>
                      {spendingChartData.length > 0 ? (
                        <div className="space-y-3">
                          {spendingChartData.slice(0, 5).map((item, index) => (
                            <div key={item.category} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{
                                  backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                                }}></div>
                                <span className="text-sm font-medium">{item.category}</span>
            </div>
                              <div className="text-right">
                                <div className="text-sm font-semibold">{formatCurrency(item.amount)}</div>
                                <div className="text-xs text-gray-500">{item.percentage}%</div>
        </div>
      </div>
                          ))}
          </div>
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center text-gray-400">
                          No spending data available
          </div>
                      )}
        </div>
        
                    {/* Account Balances Chart */}
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-lg font-semibold mb-4">Account Balances</div>
                      {analyticsData.accountBalances.length > 0 ? (
                        <div className="space-y-3">
                          {analyticsData.accountBalances.map((account, index) => (
                            <div key={account.name} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{
                                  backgroundColor: `hsl(${index * 45}, 70%, 50%)`
                                }}></div>
                                <span className="text-sm font-medium">{account.name}</span>
          </div>
                              <div className="text-right">
                                <div className="text-sm font-semibold">{formatCurrency(account.balance)}</div>
                                <div className="text-xs text-gray-500 capitalize">{account.type}</div>
          </div>
        </div>
                          ))}
        </div>
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center text-gray-400">
                          No accounts available
          </div>
        )}
                    </div>
                  </div>
                  
                  {/* Recent Transactions */}
                  {analyticsData.recentTransactions.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-6 mb-8">
                      <div className="text-lg font-semibold mb-4">Recent Transactions</div>
                      <div className="space-y-3">
                        {analyticsData.recentTransactions.map(transaction => (
                          <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <div className="font-medium">{transaction.description || 'Transaction'}</div>
                              <div className="text-sm text-gray-500">
                                {new Date(transaction.transactionDate).toLocaleDateString()}
              </div>
            </div>
                            <div className={`font-semibold ${
                              transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
          </div>
        </div>
            ))}
          </div>
        </div>
                  )}

                  {/* Key Insights */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-lg font-semibold mb-4">Key Insights</div>
                    <ul className="list-disc pl-6 space-y-2 text-gray-700">
                      <li>Your net worth is <span className="font-semibold">{formatCurrency(analyticsData.netWorth)}</span>.</li>
                      <li>Your savings rate is <span className="font-semibold">{analyticsData.savingsRate}%</span>.</li>
                      <li>Top spending category: <span className="font-semibold">{analyticsData.topSpendingCategory}</span>.</li>
                      <li>You have <span className="font-semibold">{analyticsData.accountCount}</span> accounts with <span className="font-semibold">{analyticsData.transactionCount}</span> total transactions.</li>
                      {analyticsData.savingsRate > 20 && (
                        <li className="text-green-600 font-semibold">Great job! Your savings rate is above the recommended 20%.</li>
                      )}
                      {analyticsData.savingsRate < 10 && (
                        <li className="text-yellow-600 font-semibold">Consider increasing your savings rate to at least 10%.</li>
                      )}
                    </ul>
                  </div>
                </>
              )}

              {/* Spending Trends Tab */}
              {activeTab === 'trends' && (
                <div className="space-y-6">
                  {/* Date Range Selector */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">Spending Trends</h3>
                      <select 
                        value={dateRange} 
                        onChange={(e) => setDateRange(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-2"
                      >
                        <option value="1month">Last Month</option>
                        <option value="3months">Last 3 Months</option>
                        <option value="6months">Last 6 Months</option>
                        <option value="1year">Last Year</option>
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>
                    
                    {dateRange === 'custom' && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                          <input
                            type="date"
                            value={customDateRange.start}
                            onChange={(e) => setCustomDateRange({...customDateRange, start: e.target.value})}
                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                          <input
                            type="date"
                            value={customDateRange.end}
                            onChange={(e) => setCustomDateRange({...customDateRange, end: e.target.value})}
                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                      </div>
                    )}

                    {/* Historical Data Chart */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Monthly Income vs Expenses</h4>
                      <div className="space-y-3">
                        {analyticsData.historicalData?.slice(-6).map((data, index) => (
                          <div key={data.month} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">{data.month}</span>
                              <span className={`font-semibold ${data.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {data.net >= 0 ? '+' : ''}{formatCurrency(data.net)}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="text-gray-600">Income: </span>
                                <span className="font-medium text-green-600">{formatCurrency(data.income)}</span>
                              </div>
                              <div>
                                <span className="text-gray-600">Expenses: </span>
                                <span className="font-medium text-red-600">{formatCurrency(data.expenses)}</span>
                              </div>
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              {data.transactionCount} transactions
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Category Trends */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Category Spending Trends</h3>
                    <div className="space-y-4">
                      {spendingChartData.slice(0, 8).map((item, index) => (
                        <div key={item.category} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full" style={{
                              backgroundColor: `hsl(${index * 45}, 70%, 50%)`
                            }}></div>
                            <span className="font-medium">{item.category}</span>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{formatCurrency(item.amount)}</div>
                            <div className="text-sm text-gray-500">{item.percentage}% of total</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Cash Flow Tab */}
              {activeTab === 'cashflow' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Cash Flow Analysis</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(analyticsData.cashFlowData?.reduce((sum, item) => sum + item.income, 0) || 0)}
                        </div>
                        <div className="text-sm text-gray-600">Total Income</div>
                      </div>
                      <div className="text-center p-4 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">
                          {formatCurrency(analyticsData.cashFlowData?.reduce((sum, item) => sum + item.expenses, 0) || 0)}
                        </div>
                        <div className="text-sm text-gray-600">Total Expenses</div>
                      </div>
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {formatCurrency(analyticsData.cashFlowData?.reduce((sum, item) => sum + item.net, 0) || 0)}
                        </div>
                        <div className="text-sm text-gray-600">Net Cash Flow</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Cash Flow by Category</h4>
                      {analyticsData.cashFlowData?.slice(0, 10).map((item, index) => (
                        <div key={item.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="font-medium">{item.category}</span>
                          <div className="text-right">
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-600">Income: </span>
                                <span className="font-medium text-green-600">{formatCurrency(item.income)}</span>
                              </div>
                              <div>
                                <span className="text-gray-600">Expenses: </span>
                                <span className="font-medium text-red-600">{formatCurrency(item.expenses)}</span>
                              </div>
                              <div>
                                <span className="text-gray-600">Net: </span>
                                <span className={`font-medium ${item.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {item.net >= 0 ? '+' : ''}{formatCurrency(item.net)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Net Worth Tab */}
              {activeTab === 'networth' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Net Worth Tracking</h3>
                    
                    {/* Current Net Worth */}
                    <div className="text-center mb-6">
                      <div className="text-4xl font-bold text-green-600 mb-2">
                        {formatCurrency(analyticsData.netWorth)}
                      </div>
                      <div className="text-lg text-gray-600">Current Net Worth</div>
                    </div>

                    {/* Net Worth History */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Net Worth History (Last 12 Months)</h4>
                      <div className="space-y-3">
                        {analyticsData.netWorthHistory?.map((data, index) => {
                          const previousValue = index > 0 ? analyticsData.netWorthHistory[index - 1].netWorth : data.netWorth;
                          const change = data.netWorth - previousValue;
                          const changePercent = previousValue > 0 ? (change / previousValue * 100) : 0;
                          
                          return (
                            <div key={data.month} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <span className="font-medium">{data.month}</span>
                              <div className="text-right">
                                <div className="font-semibold">{formatCurrency(data.netWorth)}</div>
                                {index > 0 && (
                                  <div className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {change >= 0 ? '+' : ''}{formatCurrency(change)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(1)}%)
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Account Breakdown */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Account Breakdown</h3>
                    <div className="space-y-4">
                      {analyticsData.accountBalances?.map((account, index) => (
                        <div key={account.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">{account.name}</div>
                            <div className="text-sm text-gray-500 capitalize">{account.type}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{formatCurrency(account.balance)}</div>
                            <div className="text-sm text-gray-500">
                              {((account.balance / analyticsData.netWorth) * 100).toFixed(1)}% of net worth
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Reports Tab */}
              {activeTab === 'reports' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Custom Reports</h3>
                    
                    {/* Report Types */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Monthly Summary Report</h4>
                        <p className="text-sm text-gray-600 mb-3">Comprehensive overview of your monthly financial activity</p>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                          Generate Report
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Spending Analysis Report</h4>
                        <p className="text-sm text-gray-600 mb-3">Detailed breakdown of spending patterns and trends</p>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                          Generate Report
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Cash Flow Report</h4>
                        <p className="text-sm text-gray-600 mb-3">Income vs expenses analysis with cash flow projections</p>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                          Generate Report
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Net Worth Report</h4>
                        <p className="text-sm text-gray-600 mb-3">Historical net worth tracking and growth analysis</p>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                          Generate Report
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Insights */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Quick Insights</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Top Insights</h4>
                        <ul className="space-y-2 text-sm text-gray-700">
                          <li>• Your largest expense category is {analyticsData.topSpendingCategory}</li>
                          <li>• You've made {analyticsData.transactionCount} transactions this period</li>
                          <li>• Your savings rate is {analyticsData.savingsRate}%</li>
                          <li>• You have {analyticsData.accountCount} active accounts</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                        <ul className="space-y-2 text-sm text-gray-700">
                          {analyticsData.savingsRate < 20 && (
                            <li>• Consider increasing your savings rate to 20%</li>
                          )}
                          {analyticsData.monthlyExpenses > analyticsData.monthlyIncome * 0.8 && (
                            <li>• Your expenses are high relative to income</li>
                          )}
                          <li>• Review your spending in {analyticsData.topSpendingCategory}</li>
                          <li>• Consider setting up automatic savings transfers</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Export Data Tab */}
              {activeTab === 'export' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Export Financial Data</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Transaction History</h4>
                        <p className="text-sm text-gray-600 mb-3">Export all your transactions as CSV</p>
                        <button 
                          onClick={exportTransactions}
                          className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700"
                        >
                          Export Transactions
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Net Worth History</h4>
                        <p className="text-sm text-gray-600 mb-3">Export your net worth tracking data</p>
                        <button 
                          onClick={exportNetWorth}
                          className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700"
                        >
                          Export Net Worth
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Account Balances</h4>
                        <p className="text-sm text-gray-600 mb-3">Export current account balances</p>
                        <button className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700">
                          Export Accounts
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Spending Analysis</h4>
                        <p className="text-sm text-gray-600 mb-3">Export spending by category data</p>
                        <button className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700">
                          Export Spending
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Export Settings */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4">Export Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                        <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                          <option value="all">All Time</option>
                          <option value="1year">Last Year</option>
                          <option value="6months">Last 6 Months</option>
                          <option value="3months">Last 3 Months</option>
                          <option value="1month">Last Month</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">File Format</label>
                        <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                          <option value="csv">CSV</option>
                          <option value="pdf">PDF</option>
                          <option value="excel">Excel</option>
                        </select>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="includeHeaders" className="mr-2" defaultChecked />
                        <label htmlFor="includeHeaders" className="text-sm text-gray-700">Include column headers</label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    </div>
  );
};

export default Analytics; 