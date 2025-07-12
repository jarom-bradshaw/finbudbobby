import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../utils/api';

const FinancialInsights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        // Use analytics API for real insights
        const response = await analyticsAPI.getAnalytics();
        if (response.status === 'SUCCESS' && Array.isArray(response.data?.insights)) {
          setInsights(response.data.insights);
        } else {
          setError('No insights available.');
        }
      } catch (err) {
        setError('Failed to load insights: ' + (err.response?.data?.error || err.message));
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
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

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-red-600 font-semibold">{error}</div>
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
            className={`p-4 rounded-lg border-l-4 hover:shadow-md transition-shadow cursor-pointer`}
          >
            <div className="flex items-start space-x-3">
              {insight.icon && <div className="text-2xl">{insight.icon}</div>}
              <div className="flex-1">
                <h4 className={`font-semibold`}>
                  {insight.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  {insight.description}
                </p>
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