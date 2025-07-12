import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { budgetAPI } from '../utils/api';
import LoadingSkeleton from './LoadingSkeleton';

const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [newBudget, setNewBudget] = useState({
    name: '',
    amount: '',
    category: '',
    period: 'monthly'
  });
  const { user } = useAuth();

  const categories = [
    'Housing', 'Transportation', 'Food', 'Utilities', 
    'Healthcare', 'Entertainment', 'Shopping', 'Education',
    'Insurance', 'Savings', 'Debt', 'Other'
  ];

  const periods = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      console.log('Loading budgets from real API...');
      
      // Load real data from API
      const response = await budgetAPI.getBudgets();
      if (response.status === 'SUCCESS' && Array.isArray(response.data)) {
        console.log('Using real budget data:', response.data);
        setBudgets(response.data);
        setError('');
      } else {
        setError('No budget data available.');
      }
    } catch (err) {
      console.error('Budget API error:', err);
      setError('Failed to load budgets: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('Creating budget via API:', newBudget);
      
      // Create via real API
      const budgetData = {
        name: newBudget.name,
        amount: parseFloat(newBudget.amount),
        category: newBudget.category,
        period: newBudget.period,
        description: `Budget for ${newBudget.category}`,
        spent: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
      };
      
      if (editingBudget) {
        const response = await budgetAPI.updateBudget(editingBudget.id, budgetData);
        if (response.status === 'SUCCESS') {
          console.log('Budget updated successfully via API:', response.data);
          setEditingBudget(null);
        } else {
          throw new Error(response.message || 'Failed to update budget');
        }
      } else {
        const response = await budgetAPI.createBudget(budgetData);
        if (response.status === 'SUCCESS') {
          console.log('Budget created successfully via API:', response.data);
        } else {
          throw new Error(response.message || 'Failed to create budget');
        }
      }
      
      // Refresh budgets to get updated list from backend
      await loadBudgets();
      setNewBudget({ name: '', amount: '', category: '', period: 'monthly' });
      setShowForm(false);
    } catch (err) {
      console.error('Failed to create budget via API:', err);
      setError('Failed to create budget: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setNewBudget({
      name: budget.name,
      amount: budget.amount.toString(),
      category: budget.category,
      period: budget.period
    });
    setShowForm(true);
  };

  const handleDelete = async (budgetId) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;
    try {
      await budgetAPI.deleteBudget(budgetId);
      await loadBudgets();
    } catch (err) {
      setError('Failed to delete budget: ' + (err.response?.data?.error || err.message));
    }
  };

  const getProgressPercentage = (spent, amount) => {
    return Math.min((spent / amount) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <LoadingSkeleton type="list" lines={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-900">
              Budget Management
            </h1>
            <button
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Add Budget
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="text-red-800">{error}</div>
          </div>
        )}

        {/* Budget Summary */}
        <div className="mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Budget Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    ${budgets.reduce((sum, budget) => sum + budget.amount, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Total Budget</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    ${budgets.reduce((sum, budget) => sum + budget.spent, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Total Spent</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    ${(budgets.reduce((sum, budget) => sum + budget.amount, 0) - 
                       budgets.reduce((sum, budget) => sum + budget.spent, 0)).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Remaining</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Budget List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map((budget) => (
            <div key={budget.id} className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{budget.name}</h3>
                  <p className="text-sm text-gray-500">{budget.category}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {budget.period}
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Spent: ${budget.spent.toLocaleString()}</span>
                  <span>Budget: ${budget.amount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getProgressColor(getProgressPercentage(budget.spent, budget.amount))}`}
                    style={{ width: `${getProgressPercentage(budget.spent, budget.amount)}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="text-sm text-gray-600 mb-4">
                Remaining: ${(budget.amount - budget.spent).toLocaleString()}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(budget)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(budget.id)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {budgets.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg mb-4">No budgets created yet</div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
            >
              Create Your First Budget
            </button>
          </div>
        )}
      </div>

      {/* Add Budget Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingBudget ? 'Edit Budget' : 'Create New Budget'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Budget Name
                  </label>
                  <input
                    type="text"
                    value={newBudget.name}
                    onChange={(e) => setNewBudget({...newBudget, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newBudget.amount}
                    onChange={(e) => setNewBudget({...newBudget, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newBudget.category}
                    onChange={(e) => setNewBudget({...newBudget, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Period
                  </label>
                  <select
                    value={newBudget.period}
                    onChange={(e) => setNewBudget({...newBudget, period: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    {periods.map((period) => (
                      <option key={period.value} value={period.value}>{period.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingBudget(null);
                    setNewBudget({ name: '', amount: '', category: '', period: 'monthly' });
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  {editingBudget ? 'Update Budget' : 'Create Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budget; 