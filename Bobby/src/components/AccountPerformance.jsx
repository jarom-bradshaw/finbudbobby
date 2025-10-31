import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

const AccountPerformance = ({ accounts = [] }) => {
  const [performanceData, setPerformanceData] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('1M');

  useEffect(() => {
    // Use real account data to calculate performance
    if (accounts && accounts.length > 0) {
      const data = accounts.map((account, index) => {
        // For now, use current balance as performance indicator
        // In a real implementation, you'd fetch historical data from API
        const currentBalance = account.balance || 0;
        const previousBalance = currentBalance * 0.95; // Simulate previous balance
        const growth = ((currentBalance - previousBalance) / previousBalance) * 100;
        
        return {
          id: account.id || index + 1,
          name: account.name || `Account ${index + 1}`,
          previousBalance: previousBalance,
          currentBalance: currentBalance,
          growth: growth,
          type: account.accountType?.toLowerCase().replace('_', '-') || 'other',
          lastUpdated: new Date()
        };
      });
      
      setPerformanceData(data);
    } else {
      setPerformanceData([]);
    }
  }, [selectedPeriod, accounts]);

  const getGrowthColor = (growth) => {
    if (growth > 0) return 'text-green-600';
    if (growth < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getGrowthIcon = (growth) => {
    if (growth > 0) return '↗️';
    if (growth < 0) return '↘️';
    return '→';
  };

  const getAccountIcon = (type) => {
    switch (type) {
      case 'checking':
        return '🏦';
      case 'savings':
        return '💰';
      case 'investment':
        return '📈';
      case 'credit-card':
        return '💳';
      default:
        return '🏛️';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Account Performance</h3>
          <p className="text-sm text-gray-600">
            Track how your accounts are performing
          </p>
        </div>
        
        {/* Period Selector */}
        <div className="bg-gray-100 rounded-lg p-1">
          {['1M', '3M', '6M', '1Y'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                selectedPeriod === period
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {performanceData.map((account) => (
          <div
            key={account.id}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">
                {getAccountIcon(account.type)}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">{account.name}</h4>
                <p className="text-sm text-gray-500">
                  Updated {format(account.lastUpdated, 'MMM d, h:mm a')}
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-bold text-gray-900">
                ${Math.abs(account.currentBalance).toLocaleString()}
                {account.currentBalance < 0 && ' (debt)'}
              </div>
              <div className={`text-sm font-medium ${getGrowthColor(account.growth)}`}>
                {getGrowthIcon(account.growth)} {account.growth.toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              ${performanceData
                .filter(acc => acc.growth > 0)
                .length}
            </div>
            <div className="text-sm text-gray-600">Growing Accounts</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              ${performanceData
                .reduce((sum, acc) => sum + acc.currentBalance, 0)
                .toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Net Worth</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {performanceData.length}
            </div>
            <div className="text-sm text-gray-600">Active Accounts</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPerformance; 