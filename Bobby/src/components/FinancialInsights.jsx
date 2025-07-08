import React, { useState, useEffect } from 'react';

const FinancialInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Generate sample insights (replace with real API data)
    const generateInsights = () => {
      const sampleInsights = [
        {
          id: 1,
          type: 'savings',
          title: 'Great Savings Rate!',
          description: 'Your savings rate of 27% is above the recommended 20%. Keep it up!',
          icon: '💰',
          color: 'green',
          priority: 'high'
        },
        {
          id: 2,
          type: 'spending',
          title: 'Spending Alert',
          description: 'Your entertainment spending increased by 15% this month. Consider reviewing your budget.',
          icon: '⚠️',
          color: 'yellow',
          priority: 'medium'
        },
        {
          id: 3,
          type: 'investment',
          title: 'Investment Opportunity',
          description: 'Consider increasing your retirement contributions to maximize tax benefits.',
          icon: '📈',
          color: 'blue',
          priority: 'medium'
        },
        {
          id: 4,
          type: 'debt',
          title: 'Debt Management',
          description: 'You\'re making good progress on your credit card debt. Keep paying more than the minimum.',
          icon: '💳',
          color: 'green',
          priority: 'low'
        },
        {
          id: 5,
          type: 'emergency',
          title: 'Emergency Fund',
          description: 'Your emergency fund covers 4 months of expenses. Consider building it to 6 months.',
          icon: '🛡️',
          color: 'blue',
          priority: 'medium'
        }
      ];

      // Simulate API delay
      setTimeout(() => {
        setInsights(sampleInsights);
        setLoading(false);
      }, 1000);
    };

    generateInsights();
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'savings':
        return 'text-green-600';
      case 'spending':
        return 'text-red-600';
      case 'investment':
        return 'text-blue-600';
      case 'debt':
        return 'text-purple-600';
      case 'emergency':
        return 'text-orange-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Financial Insights</h3>
          <div className="text-sm text-gray-500">Personalized for you</div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-20 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Financial Insights</h3>
        <div className="text-sm text-gray-500">Personalized for you</div>
      </div>

      <div className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`p-4 rounded-lg border-l-4 ${getPriorityColor(insight.priority)} hover:shadow-md transition-shadow cursor-pointer`}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">{insight.icon}</div>
              <div className="flex-1">
                <h4 className={`font-semibold ${getTypeColor(insight.type)}`}>
                  {insight.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {insight.description}
                </p>
              </div>
              <div className="text-xs text-gray-400">
                {insight.priority === 'high' && '🔴'}
                {insight.priority === 'medium' && '🟡'}
                {insight.priority === 'low' && '🟢'}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
            View All Insights →
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinancialInsights; 