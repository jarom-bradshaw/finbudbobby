import React, { useState, useEffect } from 'react';
import { format, subMonths } from 'date-fns';

const SpendingChart = ({ transactions = [] }) => {
  const [chartType, setChartType] = useState('trends');
  const [timeRange, setTimeRange] = useState('6M');
  const [spendingData, setSpendingData] = useState([]);

  useEffect(() => {
    if (transactions && transactions.length > 0) {
      // Use real transactions to build spending data by month
      const months = timeRange === '6M' ? 6 : timeRange === '1Y' ? 12 : 24;
      const now = new Date();
      const data = [];
      for (let i = months - 1; i >= 0; i--) {
        const date = subMonths(now, i);
        const month = format(date, 'MMM yyyy');
        const monthTransactions = transactions.filter(t => {
          const tDate = new Date(t.transactionDate || t.date);
          return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
        });
        const spending = monthTransactions.filter(t => t.type === 'withdraw' || t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const income = monthTransactions.filter(t => t.type === 'deposit' || t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
        data.push({
          date: month,
          spending,
          income,
          net: income - spending,
          timestamp: date.getTime()
        });
      }
      setSpendingData(data);
    } else {
      // No data available - show empty state
      setSpendingData([]);
    }
  }, [timeRange, transactions]);

  // Calculate totals
  const totalSpending = spendingData.reduce((sum, item) => sum + item.spending, 0);
  const totalIncome = spendingData.reduce((sum, item) => sum + item.income, 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalSpending) / totalIncome * 100).toFixed(1) : 0;

  // Find max values for scaling
  const maxSpending = Math.max(...spendingData.map(d => d.spending), 1);
  const maxIncome = Math.max(...spendingData.map(d => d.income), 1);

  // Simple bar chart component
  const SimpleBarChart = ({ data, maxValue, color, dataKey = 'spending' }) => {
    if (!data || data.length === 0 || maxValue <= 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-500">
          No data available
        </div>
      );
    }

    return (
      <div className="flex items-end space-x-2 h-48">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-gray-200 rounded-t"
              style={{ 
                height: `${(item[dataKey] / maxValue) * 100}%`,
                backgroundColor: color
              }}
            ></div>
            <div className="text-xs text-gray-600 mt-2 text-center">
              {item.date}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Simple line chart component
  const SimpleLineChart = ({ data, maxValue, color }) => {
    if (!data || data.length === 0 || maxValue <= 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-500">
          No data available
        </div>
      );
    }

    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - (item.spending / maxValue) * 100;
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="relative h-48">
        <svg className="w-full h-full">
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            points={points}
          />
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-600">
          {data.map((item, index) => (
            <div key={index} className="text-center">
              {item.date}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Before rendering the chart, check for valid data
  if (!spendingData || spendingData.length < 2 || spendingData.some(d => isNaN(d.spending))) {
    return <div className="h-48 flex items-center justify-center text-gray-500">No data available</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Spending Analysis</h3>
          <p className="text-sm text-gray-600">
            Track your spending patterns and categories
          </p>
        </div>
        
        {/* Savings Rate */}
        <div className="text-right">
          <div className={`text-2xl font-bold ${parseFloat(savingsRate) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {savingsRate}%
          </div>
          <div className="text-sm text-gray-600">Savings Rate</div>
        </div>
      </div>

      {/* Chart Type Selector */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 rounded-lg p-1">
          {[
            { key: 'trends', label: 'Spending Trends' },
            { key: 'income-vs-expenses', label: 'Income vs Expenses' }
          ].map((type) => (
            <button
              key={type.key}
              onClick={() => setChartType(type.key)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                chartType === type.key
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 rounded-lg p-1">
          {['6M', '1Y', '2Y'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="h-80 bg-gray-50 rounded-lg p-4">
        {chartType === 'trends' && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Monthly Spending</h4>
            <SimpleLineChart 
              data={spendingData} 
              maxValue={maxSpending} 
              color="#EF4444" 
            />
            <div className="mt-4 text-center text-sm text-gray-600">
              Hover over the line to see spending trends over time
            </div>
          </div>
        )}
        
        {chartType === 'income-vs-expenses' && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Income vs Expenses</h4>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-green-600 mb-2">Income</div>
                               <SimpleBarChart 
                 data={spendingData} 
                 maxValue={maxIncome} 
                 color="#10B981"
                 dataKey="income"
               />
             </div>
             <div>
               <div className="text-sm font-medium text-red-600 mb-2">Expenses</div>
               <SimpleBarChart 
                 data={spendingData} 
                 maxValue={maxSpending} 
                 color="#EF4444"
                 dataKey="spending"
               />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Housing', percentage: 35, color: '#3B82F6' },
            { name: 'Transportation', percentage: 15, color: '#10B981' },
            { name: 'Food & Dining', percentage: 12, color: '#F59E0B' },
            { name: 'Entertainment', percentage: 8, color: '#EF4444' },
            { name: 'Shopping', percentage: 10, color: '#8B5CF6' },
            { name: 'Healthcare', percentage: 7, color: '#06B6D4' },
            { name: 'Utilities', percentage: 6, color: '#84CC16' },
            { name: 'Other', percentage: 7, color: '#6B7280' }
          ].map((category, index) => (
            <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
              <div 
                className="w-4 h-4 rounded-full mx-auto mb-2"
                style={{ backgroundColor: category.color }}
              ></div>
              <div className="text-sm font-medium text-gray-900">{category.name}</div>
              <div className="text-lg font-bold text-gray-700">{category.percentage}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            ${totalSpending.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Spending</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            ${totalIncome.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Income</div>
        </div>
        <div className="text-center">
          <div className={`text-2xl font-bold ${totalIncome - totalSpending >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${(totalIncome - totalSpending).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Net Savings</div>
        </div>
      </div>
    </div>
  );
};

export default SpendingChart; 