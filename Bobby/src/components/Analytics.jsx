import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI } from '../utils/api';
import LoadingSkeleton from './LoadingSkeleton';
import PageHeader from './PageHeader';

// Mock data for fallback (keeping for demo purposes)
const MOCK_ANALYTICS_DATA = {
  spending: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Expenses',
        data: [1200, 1350, 1100, 1400, 1250, 1300],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4
      },
      {
        label: 'Income',
        data: [2500, 2500, 2500, 2500, 2500, 2500],
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4
      }
    ]
  },
  budget: {
    categories: ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping'],
    budgeted: [400, 200, 150, 300, 200],
    actual: [450, 180, 200, 280, 350],
    colors: ['#ef4444', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899']
  },
  income: {
    labels: ['Salary', 'Freelance', 'Investment', 'Other'],
    data: [75, 15, 8, 2],
    colors: ['#10b981', '#3b82f6', '#f59e0b', '#6b7280']
  },
  categories: {
    labels: ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Healthcare', 'Utilities'],
    data: [25, 18, 15, 12, 10, 20],
    colors: ['#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']
  }
};

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedChart, setSelectedChart] = useState('spending');
  const [analyticsData, setAnalyticsData] = useState(MOCK_ANALYTICS_DATA);
  const { user } = useAuth();

  const periods = [
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' }
  ];

  const chartTypes = [
    { value: 'spending', label: 'Spending Trends', icon: '📊' },
    { value: 'budget', label: 'Budget vs Actual', icon: '🎯' },
    { value: 'income', label: 'Income Analysis', icon: '💰' },
    { value: 'categories', label: 'Category Breakdown', icon: '📈' }
  ];

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      console.log('Loading analytics from real APIs...');
      
      // Try to load real data from multiple analytics APIs
      const [summaryResponse, spendingResponse, transactionsResponse, accountsResponse] = await Promise.allSettled([
        analyticsAPI.getAnalytics(),
        analyticsAPI.getSpendingAnalytics(),
        analyticsAPI.getTransactionAnalytics(),
        analyticsAPI.getAccountAnalytics()
      ]);

      // Process summary data
      let summaryData = null;
      if (summaryResponse.status === 'fulfilled' && summaryResponse.value.status === 'SUCCESS') {
        summaryData = summaryResponse.value.data;
      }

      // Process spending analytics
      let spendingData = null;
      if (spendingResponse.status === 'fulfilled' && spendingResponse.value.status === 'SUCCESS') {
        spendingData = spendingResponse.value.data;
      }

      // Process transaction analytics
      let transactionData = null;
      if (transactionsResponse.status === 'fulfilled' && transactionsResponse.value.status === 'SUCCESS') {
        transactionData = transactionsResponse.value.data;
      }

      // Process account analytics
      let accountData = null;
      if (accountsResponse.status === 'fulfilled' && accountsResponse.value.status === 'SUCCESS') {
        accountData = accountsResponse.value.data;
      }

      // Check if we have any real data
      const hasRealData = summaryData || spendingData || transactionData || accountData;
      
      if (hasRealData) {
        console.log('Using real analytics data:', { summaryData, spendingData, transactionData, accountData });
        
        // Transform real data to match expected format
        const realAnalyticsData = transformRealDataToMockFormat(summaryData, spendingData, transactionData, accountData);
        setAnalyticsData(realAnalyticsData);
        setError('');
      } else {
        console.log('No real analytics data available, using mock data as fallback');
        setAnalyticsData(MOCK_ANALYTICS_DATA);
        setError('Using demo data - real data unavailable');
      }
    } catch (err) {
      console.error('Analytics API error:', err);
      console.log('Falling back to mock data due to error');
      setAnalyticsData(MOCK_ANALYTICS_DATA);
      setError('Using demo data - API error: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const transformRealDataToMockFormat = (summary, spending, transactions, accounts) => {
    // Transform real API data to match the expected mock format
    // This is a simplified transformation - adjust based on actual API response structure
    
    const transformed = { ...MOCK_ANALYTICS_DATA };
    
    // Transform spending data if available
    if (spending && typeof spending === 'object') {
      const categories = Object.keys(spending);
      const amounts = Object.values(spending);
      transformed.categories = {
        labels: categories,
        data: amounts,
        colors: ['#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'].slice(0, categories.length)
      };
    }
    
    // Transform transaction data if available
    if (transactions && Array.isArray(transactions)) {
      // Group transactions by month and calculate totals
      const monthlyData = transactions.reduce((acc, txn) => {
        const month = new Date(txn.createdAt || txn.date).toLocaleDateString('en-US', { month: 'short' });
        if (!acc[month]) acc[month] = { income: 0, expenses: 0 };
        
        const amount = Math.abs(txn.amount || 0);
        if (txn.type === 'deposit' || txn.amount > 0) {
          acc[month].income += amount;
        } else {
          acc[month].expenses += amount;
        }
        return acc;
      }, {});
      
      const months = Object.keys(monthlyData);
      transformed.spending = {
        labels: months,
        datasets: [
          {
            label: 'Expenses',
            data: months.map(month => monthlyData[month].expenses),
            borderColor: 'rgb(239, 68, 68)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.4
          },
          {
            label: 'Income',
            data: months.map(month => monthlyData[month].income),
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4
          }
        ]
      };
    }
    
    return transformed;
  };

  const getMockData = () => {
    return analyticsData;
  };

  const calculateFinancialHealth = () => {
    const data = getMockData();
    const totalIncome = data.spending.datasets[1].data.reduce((a, b) => a + b, 0);
    const totalExpenses = data.spending.datasets[0].data.reduce((a, b) => a + b, 0);
    const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    
    let score = 0;
    let feedback = [];
    
    // Savings rate scoring
    if (savingsRate >= 20) {
      score += 30;
      feedback.push('Excellent savings rate!');
    } else if (savingsRate >= 10) {
      score += 20;
      feedback.push('Good savings rate, room for improvement.');
    } else if (savingsRate >= 0) {
      score += 10;
      feedback.push('Positive savings, but could save more.');
    } else {
      feedback.push('Spending more than income - needs attention.');
    }
    
    // Budget adherence scoring
    const budgetData = data.budget;
    const budgetAdherence = budgetData.actual.reduce((sum, actual, i) => {
      const budgeted = budgetData.budgeted[i];
      return sum + Math.max(0, (budgeted - actual) / budgeted);
    }, 0) / budgetData.actual.length * 100;
    
    if (budgetAdherence >= 80) {
      score += 40;
      feedback.push('Great budget adherence!');
    } else if (budgetAdherence >= 60) {
      score += 25;
      feedback.push('Moderate budget adherence.');
    } else {
      feedback.push('Budget adherence needs improvement.');
    }
    
    // Expense diversity scoring
    const categoryData = data.categories;
    const maxCategory = Math.max(...categoryData.data);
    const diversityScore = (100 - (maxCategory / categoryData.data.reduce((a, b) => a + b, 0)) * 100);
    
    if (diversityScore >= 70) {
      score += 30;
      feedback.push('Well-diversified spending categories.');
    } else if (diversityScore >= 50) {
      score += 20;
      feedback.push('Moderate spending diversity.');
    } else {
      feedback.push('Spending is concentrated in few categories.');
    }
    
    return {
      score: Math.min(score, 100),
      feedback,
      savingsRate: savingsRate.toFixed(1),
      budgetAdherence: budgetAdherence.toFixed(1),
      diversityScore: diversityScore.toFixed(1)
    };
  };

  const renderSpendingChart = () => {
    const data = getMockData().spending;
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending vs Income Trend</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-gray-500">Interactive chart would be here</div>
            <div className="text-sm text-gray-400 mt-2">Using Chart.js or Recharts</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              ${data.datasets[0].data.reduce((a, b) => a + b, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total Expenses</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              ${data.datasets[1].data.reduce((a, b) => a + b, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total Income</div>
          </div>
        </div>
      </div>
    );
  };

  const renderBudgetChart = () => {
    const data = getMockData().budget;
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget vs Actual</h3>
        <div className="space-y-4">
          {data.categories.map((category, index) => {
            const budgeted = data.budgeted[index];
            const actual = data.actual[index];
            const percentage = (actual / budgeted) * 100;
            const isOverBudget = actual > budgeted;
            
            return (
              <div key={category} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{category}</span>
                  <span className={`font-medium ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                    ${actual} / ${budgeted}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${isOverBudget ? 'bg-red-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500">
                  {percentage.toFixed(1)}% of budget used
                  {isOverBudget && ` (${(actual - budgeted).toFixed(0)} over)`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderIncomeChart = () => {
    const data = getMockData().income;
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Income Sources</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">💰</div>
            <div className="text-gray-500">Pie chart would be here</div>
            <div className="text-sm text-gray-400 mt-2">Showing income distribution</div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {data.labels.map((label, index) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: data.colors[index] }}
                ></div>
                <span className="text-sm">{label}</span>
              </div>
              <span className="text-sm font-medium">{data.data[index]}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCategoryChart = () => {
    const data = getMockData().categories;
    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending by Category</h3>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">📈</div>
            <div className="text-gray-500">Bar chart would be here</div>
            <div className="text-sm text-gray-400 mt-2">Showing category breakdown</div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {data.labels.map((label, index) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: data.colors[index] }}
                ></div>
                <span className="text-sm">{label}</span>
              </div>
              <span className="text-sm font-medium">{data.data[index]}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFinancialHealth = () => {
    const health = calculateFinancialHealth();
    const getScoreColor = (score) => {
      if (score >= 80) return 'text-green-600';
      if (score >= 60) return 'text-yellow-600';
      return 'text-red-600';
    };

    const getScoreLabel = (score) => {
      if (score >= 80) return 'Excellent';
      if (score >= 60) return 'Good';
      if (score >= 40) return 'Fair';
      return 'Needs Improvement';
    };

    return (
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Health Score</h3>
        <div className="text-center mb-6">
          <div className={`text-4xl font-bold ${getScoreColor(health.score)}`}>
            {health.score}/100
          </div>
          <div className={`text-lg font-medium ${getScoreColor(health.score)}`}>
            {getScoreLabel(health.score)}
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Savings Rate</span>
            <span className="text-sm font-medium">{health.savingsRate}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Budget Adherence</span>
            <span className="text-sm font-medium">{health.budgetAdherence}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Spending Diversity</span>
            <span className="text-sm font-medium">{health.diversityScore}%</span>
          </div>
        </div>
        
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Recommendations</h4>
          <ul className="space-y-1">
            {health.feedback.map((feedback, index) => (
              <li key={index} className="text-sm text-gray-600 flex items-start">
                <span className="text-green-500 mr-2">•</span>
                {feedback}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title="Analytics" />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <LoadingSkeleton type="grid" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="Analytics" />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="text-red-800">{error}</div>
          </div>
        )}

        {/* Period Selector */}
        <div className="mb-6">
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between">
              <div className="flex space-x-2 mb-4 sm:mb-0">
                {periods.map((period) => (
                  <button
                    key={period.value}
                    onClick={() => setSelectedPeriod(period.value)}
                    className={`px-4 py-2 text-sm font-medium rounded-md ${
                      selectedPeriod === period.value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
              
              <div className="flex space-x-2">
                <button className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700">
                  Export Report
                </button>
                <button className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Type Selector */}
        <div className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {chartTypes.map((chart) => (
              <button
                key={chart.value}
                onClick={() => setSelectedChart(chart.value)}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  selectedChart === chart.value
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-2">{chart.icon}</div>
                <div className="text-sm font-medium text-gray-900">{chart.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Financial Health Score */}
        <div className="mb-6">
          {renderFinancialHealth()}
        </div>

        {/* Selected Chart */}
        <div className="mb-6">
          {selectedChart === 'spending' && renderSpendingChart()}
          {selectedChart === 'budget' && renderBudgetChart()}
          {selectedChart === 'income' && renderIncomeChart()}
          {selectedChart === 'categories' && renderCategoryChart()}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl">📈</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Net Worth Trend</dt>
                  <dd className="text-lg font-medium text-green-600">+12.5%</dd>
                </dl>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl">🎯</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Budget Accuracy</dt>
                  <dd className="text-lg font-medium text-blue-600">85%</dd>
                </dl>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-2xl">💰</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Savings Rate</dt>
                  <dd className="text-lg font-medium text-indigo-600">18.2%</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics; 