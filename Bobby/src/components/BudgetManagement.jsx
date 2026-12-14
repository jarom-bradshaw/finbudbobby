import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { budgetAPI } from '../utils/api';
import LoadingSkeleton from './LoadingSkeleton';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';

const BudgetManagement = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', amount: '', period: 'monthly' });
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Add a list of common categories for the select dropdown
  const categories = [
    'Utilities', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Healthcare', 'Education', 'Other'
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
      const response = await budgetAPI.getBudgets();
      setBudgets(response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load budgets: ' + (err.response?.data?.error || err.message));
      setBudgets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setEditingBudget(null);
    setForm({ name: '', category: '', amount: '', period: 'monthly' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
    setForm({
      name: budget.name,
      category: budget.category,
      amount: budget.amount,
      period: budget.period || 'monthly',
    });
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const userId = user?.id;
      const budgetData = { ...form, userId, amount: parseFloat(form.amount) };
      // BudgetDTO: { userId, name, category, amount, period }
      if (editingBudget) {
        await budgetAPI.updateBudget(editingBudget.id, budgetData); // Valid
        setEditingBudget(null);
      } else {
        await budgetAPI.createBudget(budgetData); // Valid
      }
      setShowForm(false);
      setForm({ name: '', category: '', amount: '', period: 'monthly' });
      setError('');
      loadBudgets();
    } catch (err) {
      setError('Failed to save budget: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (budgetId) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;
    try {
      await budgetAPI.deleteBudget(budgetId);
      loadBudgets();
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
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Budget Management</h2>
            {!showForm && error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
                <div className="text-red-800">{error}</div>
              </div>
            )}

            {/* Add Budget Button */}
            <div className="mb-6 flex justify-between items-center">
              <div></div>
              <button
                onClick={handleAdd}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Add Budget
              </button>
            </div>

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
                        ${budgets.reduce((sum, budget) => sum + (budget.spent || 0), 0).toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">Total Spent</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        ${(budgets.reduce((sum, budget) => sum + budget.amount, 0) - 
                           budgets.reduce((sum, budget) => sum + (budget.spent || 0), 0)).toLocaleString()}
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
                      <button
                        aria-label="Edit"
                        title="Edit"
                        onClick={() => handleEdit(budget)}
                        className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        aria-label="Delete"
                        title="Delete"
                        onClick={() => handleDelete(budget.id)}
                        className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Spent: ${(budget.spent || 0).toLocaleString()}</span>
                      <span>Budget: ${budget.amount.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressColor(getProgressPercentage(budget.spent || 0, budget.amount))}`}
                        style={{ width: `${getProgressPercentage(budget.spent || 0, budget.amount)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    Remaining: ${(budget.amount - (budget.spent || 0)).toLocaleString()}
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
                  {error && (
                    <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-2">
                      <div className="text-red-800">{error}</div>
                    </div>
                  )}
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="budget-name" className="block text-sm font-medium text-gray-700 mb-1">
                        Budget Name
                      </label>
                      <input
                        id="budget-name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="budget-category" className="block text-sm font-medium text-gray-700 mb-1">
                        Category
                      </label>
                      <select
                        id="budget-category"
                        name="category"
                        value={form.category}
                        onChange={handleFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        required
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="budget-amount" className="block text-sm font-medium text-gray-700 mb-1">
                        Amount
                      </label>
                      <input
                        id="budget-amount"
                        name="amount"
                        type="number"
                        step="0.01"
                        value={form.amount}
                        onChange={handleFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="budget-period" className="block text-sm font-medium text-gray-700 mb-1">
                        Period
                      </label>
                      <select
                        id="budget-period"
                        name="period"
                        value={form.period}
                        onChange={handleFormChange}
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
                        setError(''); 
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
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default BudgetManagement; 