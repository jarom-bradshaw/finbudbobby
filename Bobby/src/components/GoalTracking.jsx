import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { goalAPI, analyticsAPI, transactionAPI } from '../utils/api';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import { useAuth } from '../context/AuthContext';

const GOAL_TYPE_COLORS = {
  'short-term': 'bg-blue-100 text-blue-800',
  'medium-term': 'bg-yellow-100 text-yellow-800',
  'long-term': 'bg-green-100 text-green-800',
  'emergency-fund': 'bg-red-100 text-red-800',
  'retirement': 'bg-purple-100 text-purple-800',
  'vacation': 'bg-pink-100 text-pink-800',
  'home': 'bg-indigo-100 text-indigo-800',
  'education': 'bg-teal-100 text-teal-800',
};

const GOAL_STATUS_COLORS = {
  'active': 'bg-yellow-100 text-yellow-800',
  'completed': 'bg-green-100 text-green-800',
  'cancelled': 'bg-gray-100 text-gray-800',
  'paused': 'bg-orange-100 text-orange-800',
};

const GoalTracking = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, create, progress, recommendations, predictions
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [monthlyIncome, setMonthlyIncome] = useState(5000);
  const { user } = useAuth();

  const [form, setForm] = useState({ 
    name: '', 
    targetAmount: '', 
    currentAmount: '', 
    type: 'short-term', 
    status: 'active',
    deadline: '',
    monthlyContribution: '',
    priority: 'medium',
    description: '',
    category: 'general'
  });

  const loadGoals = async () => {
    try {
      setLoading(true);
      const res = await goalAPI.getGoals();
      setGoals(res.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load goals');
      setGoals([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAnalyticsData = async () => {
    try {
      const [analyticsRes, transactionRes] = await Promise.all([
        analyticsAPI.getAnalyticsSummary().catch(() => ({ data: {} })),
        transactionAPI.getTransactionSummary().catch(() => ({ data: {} }))
      ]);
      
      const monthlyIncome = transactionRes.data?.monthlyIncome || 5000;
      setMonthlyIncome(monthlyIncome);
      setAnalyticsData(analyticsRes.data || {});
    } catch (err) {
      console.error('Error loading analytics data:', err);
    }
  };

  useEffect(() => {
    loadGoals();
    loadAnalyticsData();
  }, []);

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setForm({ 
      name: '', 
      targetAmount: '', 
      currentAmount: '', 
      type: 'short-term', 
      status: 'active',
      deadline: '',
      monthlyContribution: '',
      priority: 'medium',
      description: '',
      category: 'general'
    });
    setEditingGoal(null);
    setShowForm(true);
    setError('');
  };

  const handleEdit = (goal) => {
    setForm({
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      type: goal.type,
      status: goal.status,
      deadline: goal.deadline || '',
      monthlyContribution: goal.monthlyContribution || '',
      priority: goal.priority || 'medium',
      description: goal.description || '',
      category: goal.category || 'general'
    });
    setEditingGoal(goal);
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const userId = user?.id;
      if (editingGoal) {
        await goalAPI.updateGoal(editingGoal.id, { ...form, userId });
      } else {
        await goalAPI.createGoal({ ...form, userId });
      }
      setShowForm(false);
      setEditingGoal(null);
      await loadGoals();
    } catch (err) {
      setError('Failed to save goal');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (goal) => {
    if (!window.confirm('Delete this goal?')) return;
    try {
      setLoading(true);
      setError('');
      await goalAPI.deleteGoal(goal.id);
      await loadGoals();
    } catch (err) {
      setError('Failed to delete goal');
    } finally {
      setLoading(false);
    }
  };

  // Calculate goal progress and predictions
  const calculateGoalProgress = (goal) => {
    const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
    const remaining = goal.targetAmount - goal.currentAmount;
    const monthlyContribution = goal.monthlyContribution || 0;
    
    let monthsToComplete = 0;
    let completionDate = null;
    
    if (monthlyContribution > 0) {
      monthsToComplete = Math.ceil(remaining / monthlyContribution);
      const currentDate = new Date();
      completionDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + monthsToComplete, currentDate.getDate());
    }
    
    return {
      progress,
      remaining,
      monthsToComplete,
      completionDate,
      isOnTrack: goal.deadline ? completionDate <= new Date(goal.deadline) : true
    };
  };

  // Generate goal recommendations
  const generateRecommendations = () => {
    const recommendations = [];
    const activeGoals = goals.filter(goal => goal.status === 'active');
    const totalMonthlyContributions = activeGoals.reduce((sum, goal) => sum + (parseFloat(goal.monthlyContribution) || 0), 0);
    
    // Check if monthly contributions exceed income
    if (totalMonthlyContributions > monthlyIncome * 0.5) {
      recommendations.push({
        type: 'warning',
        title: 'High Monthly Contributions',
        message: 'Your monthly goal contributions exceed 50% of your income. Consider adjusting your goals or timeline.',
        action: 'Review your monthly contributions'
      });
    }
    
    // Check for emergency fund
    const hasEmergencyFund = activeGoals.some(goal => goal.type === 'emergency-fund');
    if (!hasEmergencyFund) {
      recommendations.push({
        type: 'info',
        title: 'Emergency Fund Missing',
        message: 'Consider creating an emergency fund goal. Experts recommend 3-6 months of expenses.',
        action: 'Create emergency fund goal'
      });
    }
    
    // Check for retirement planning
    const hasRetirementGoal = activeGoals.some(goal => goal.type === 'retirement');
    if (!hasRetirementGoal && monthlyIncome > 3000) {
      recommendations.push({
        type: 'info',
        title: 'Retirement Planning',
        message: 'Consider setting up a retirement savings goal. Start early for compound growth benefits.',
        action: 'Create retirement goal'
      });
    }
    
    // Check for goal diversification
    const goalTypes = [...new Set(activeGoals.map(goal => goal.type))];
    if (goalTypes.length < 3) {
      recommendations.push({
        type: 'suggestion',
        title: 'Goal Diversification',
        message: 'Consider diversifying your goals across different categories for better financial planning.',
        action: 'Add different goal types'
      });
    }
    
    return recommendations;
  };

  // Calculate goal completion predictions
  const calculatePredictions = () => {
    const predictions = goals.filter(goal => goal.status === 'active').map(goal => {
      const progress = calculateGoalProgress(goal);
      const monthlyContribution = parseFloat(goal.monthlyContribution) || 0;
      const currentDate = new Date();
      
      let predictedCompletion = null;
      let confidence = 'low';
      
      if (monthlyContribution > 0) {
        predictedCompletion = progress.completionDate;
        
        // Calculate confidence based on consistency and timeline
        if (progress.monthsToComplete <= 6) confidence = 'high';
        else if (progress.monthsToComplete <= 12) confidence = 'medium';
        else confidence = 'low';
      }
      
      return {
        goal,
        progress,
        predictedCompletion,
        confidence,
        monthlyContribution
      };
    });
    
    return predictions.sort((a, b) => a.progress.monthsToComplete - b.progress.monthsToComplete);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  // Tab navigation component
  const TabNavigation = () => (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8">
        {[
          { id: 'overview', label: 'Overview', icon: '🎯' },
          { id: 'create', label: 'Create Goals', icon: '➕' },
          { id: 'progress', label: 'Track Progress', icon: '📊' },
          { id: 'recommendations', label: 'Recommendations', icon: '💡' },
          { id: 'predictions', label: 'Predictions', icon: '🔮' }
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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  Goal Tracking
                </h2>
                <button
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  onClick={handleAdd}
                >
                  Add Goal
                </button>
              </div>
              
              {error && <div role="alert" className="mb-4 text-red-600 font-semibold">{error}</div>}
              
              {loading ? (
                <div className="text-center text-gray-500 py-8">Loading goals...</div>
              ) : goals.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-4xl mb-4">🎯</div>
                  <div className="text-lg font-medium mb-2">No goals yet</div>
                  <div className="text-sm mb-4">Add your first goal to get started</div>
                  <button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
                    onClick={handleAdd}
                  >
                    Add Goal
                  </button>
                </div>
              ) : (
                <>
                  <TabNavigation />

                  {/* Overview Tab */}
                  {activeTab === 'overview' && (
                    <div className="space-y-6">
                      {/* Summary Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-2xl font-bold text-indigo-600 mb-2">{goals.length}</div>
                          <div className="text-sm text-gray-600">Total Goals</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-2xl font-bold text-green-600 mb-2">
                            {goals.filter(g => g.status === 'active').length}
                          </div>
                          <div className="text-sm text-gray-600">Active Goals</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-2xl font-bold text-blue-600 mb-2">
                            {goals.filter(g => g.status === 'completed').length}
                          </div>
                          <div className="text-sm text-gray-600">Completed</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-2xl font-bold text-yellow-600 mb-2">
                            {formatCurrency(goals.reduce((sum, goal) => sum + parseFloat(goal.currentAmount || 0), 0))}
                          </div>
                          <div className="text-sm text-gray-600">Total Saved</div>
                        </div>
                      </div>

                      {/* Goals Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {goals.map(goal => {
                          const progress = calculateGoalProgress(goal);
                          return (
                            <div key={goal.id} className="bg-white shadow rounded-lg p-6 flex flex-col justify-between">
                              <div className="flex items-center justify-between mb-2">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${GOAL_TYPE_COLORS[goal.type] || 'bg-gray-100 text-gray-800'}`}>
                                  {goal.type.replace('-', ' ')}
                                </span>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${GOAL_STATUS_COLORS[goal.status] || 'bg-gray-100 text-gray-800'}`}>
                                  {goal.status}
                                </span>
                              </div>
                              <h3 className="text-xl font-bold text-gray-900 mb-2">{goal.name}</h3>
                              <div className="mb-4">
                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                  <span>Progress</span>
                                  <span>{progress.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                  <div
                                    className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
                                    style={{ width: `${progress.progress}%` }}
                                  />
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                  <span>{formatCurrency(goal.currentAmount)} saved</span>
                                  <span>Target: {formatCurrency(goal.targetAmount)}</span>
                                </div>
                                {goal.deadline && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    Deadline: {new Date(goal.deadline).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2 mt-4">
                                <button
                                  aria-label={`Edit ${goal.name}`}
                                  className="bg-yellow-100 hover:bg-yellow-200 text-yellow-800 px-3 py-1 rounded text-xs font-medium"
                                  onClick={() => handleEdit(goal)}
                                >
                                  Edit
                                </button>
                                <button
                                  aria-label={`Delete ${goal.name}`}
                                  data-testid={`delete-goal-${goal.id}`}
                                  className="bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded text-xs font-medium"
                                  onClick={() => handleDelete(goal)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Create Goals Tab */}
                  {activeTab === 'create' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold mb-4">Create New Financial Goals</h3>
                        <p className="text-gray-600 mb-6">Set up your financial goals with target amounts, deadlines, and monthly contributions.</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="border border-gray-200 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-2">Quick Goal Templates</h4>
                            <div className="space-y-3">
                              <button 
                                onClick={() => {
                                  setForm({
                                    ...form,
                                    name: 'Emergency Fund',
                                    targetAmount: monthlyIncome * 6,
                                    type: 'emergency-fund',
                                    description: 'Save 6 months of expenses for emergencies'
                                  });
                                  setShowForm(true);
                                }}
                                className="w-full text-left p-3 bg-blue-50 rounded-lg hover:bg-blue-100"
                              >
                                <div className="font-medium">Emergency Fund</div>
                                <div className="text-sm text-gray-600">6 months of expenses</div>
                              </button>
                              
                              <button 
                                onClick={() => {
                                  setForm({
                                    ...form,
                                    name: 'Vacation Fund',
                                    targetAmount: 3000,
                                    type: 'vacation',
                                    description: 'Save for your next vacation'
                                  });
                                  setShowForm(true);
                                }}
                                className="w-full text-left p-3 bg-pink-50 rounded-lg hover:bg-pink-100"
                              >
                                <div className="font-medium">Vacation Fund</div>
                                <div className="text-sm text-gray-600">$3,000 target</div>
                              </button>
                              
                              <button 
                                onClick={() => {
                                  setForm({
                                    ...form,
                                    name: 'Home Down Payment',
                                    targetAmount: 50000,
                                    type: 'home',
                                    description: 'Save for a home down payment'
                                  });
                                  setShowForm(true);
                                }}
                                className="w-full text-left p-3 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                              >
                                <div className="font-medium">Home Down Payment</div>
                                <div className="text-sm text-gray-600">$50,000 target</div>
                              </button>
                            </div>
                          </div>
                          
                          <div className="border border-gray-200 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-2">Goal Categories</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(GOAL_TYPE_COLORS).map(([type, color]) => (
                                <div key={type} className={`p-2 rounded text-sm ${color}`}>
                                  {type.replace('-', ' ')}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-6">
                          <button
                            onClick={handleAdd}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-md font-medium"
                          >
                            Create Custom Goal
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Track Progress Tab */}
                  {activeTab === 'progress' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold mb-4">Goal Progress Tracking</h3>
                        
                        <div className="space-y-4">
                          {goals.filter(goal => goal.status === 'active').map(goal => {
                            const progress = calculateGoalProgress(goal);
                            return (
                              <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <h4 className="font-medium text-gray-900">{goal.name}</h4>
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${GOAL_TYPE_COLORS[goal.type]}`}>
                                    {goal.type.replace('-', ' ')}
                                  </span>
                                </div>
                                
                                <div className="mb-3">
                                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                                    <span>Progress: {progress.progress}%</span>
                                    <span>{formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                      className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                                      style={{ width: `${progress.progress}%` }}
                                    />
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-gray-600">Remaining:</span>
                                    <div className="font-medium">{formatCurrency(progress.remaining)}</div>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Monthly Contribution:</span>
                                    <div className="font-medium">{formatCurrency(goal.monthlyContribution || 0)}</div>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Months to Complete:</span>
                                    <div className="font-medium">{progress.monthsToComplete || 'N/A'}</div>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">On Track:</span>
                                    <div className={`font-medium ${progress.isOnTrack ? 'text-green-600' : 'text-red-600'}`}>
                                      {progress.isOnTrack ? 'Yes' : 'No'}
                                    </div>
                                  </div>
                                </div>
                                
                                {goal.deadline && (
                                  <div className="mt-3 text-sm text-gray-600">
                                    Deadline: {new Date(goal.deadline).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recommendations Tab */}
                  {activeTab === 'recommendations' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold mb-4">Goal Recommendations</h3>
                        
                        <div className="space-y-4">
                          {generateRecommendations().map((rec, index) => (
                            <div key={index} className={`border-l-4 p-4 rounded-r-lg ${
                              rec.type === 'warning' ? 'border-red-400 bg-red-50' :
                              rec.type === 'info' ? 'border-blue-400 bg-blue-50' :
                              'border-yellow-400 bg-yellow-50'
                            }`}>
                              <div className="flex items-start justify-between">
                                <div>
                                  <h4 className="font-medium text-gray-900">{rec.title}</h4>
                                  <p className="text-sm text-gray-600 mt-1">{rec.message}</p>
                                </div>
                                <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                                  {rec.action}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {generateRecommendations().length === 0 && (
                          <div className="text-center text-gray-500 py-8">
                            <div className="text-4xl mb-4">✅</div>
                            <div className="text-lg font-medium mb-2">Great job!</div>
                            <div className="text-sm">Your goals are well-balanced and on track.</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Predictions Tab */}
                  {activeTab === 'predictions' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-lg font-semibold mb-4">Goal Completion Predictions</h3>
                        
                        <div className="space-y-4">
                          {calculatePredictions().map((prediction, index) => (
                            <div key={prediction.goal.id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-gray-900">{prediction.goal.name}</h4>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                  prediction.confidence === 'high' ? 'bg-green-100 text-green-800' :
                                  prediction.confidence === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {prediction.confidence} confidence
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-600">Predicted Completion:</span>
                                  <div className="font-medium">
                                    {prediction.predictedCompletion 
                                      ? prediction.predictedCompletion.toLocaleDateString()
                                      : 'Not enough data'
                                    }
                                  </div>
                                </div>
                                <div>
                                  <span className="text-gray-600">Months Remaining:</span>
                                  <div className="font-medium">{prediction.progress.monthsToComplete || 'N/A'}</div>
                                </div>
                                <div>
                                  <span className="text-gray-600">Monthly Contribution:</span>
                                  <div className="font-medium">{formatCurrency(prediction.monthlyContribution)}</div>
                                </div>
                              </div>
                              
                              {prediction.progress.completionDate && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                  <div className="text-sm text-gray-600">
                                    Based on your current monthly contribution of {formatCurrency(prediction.monthlyContribution)}, 
                                    you'll reach your goal in {prediction.progress.monthsToComplete} months.
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        
                        {calculatePredictions().length === 0 && (
                          <div className="text-center text-gray-500 py-8">
                            <div className="text-4xl mb-4">📊</div>
                            <div className="text-lg font-medium mb-2">No predictions available</div>
                            <div className="text-sm">Add monthly contributions to your goals to see completion predictions.</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Modal for Add/Edit Goal */}
              {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                  <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
                    <button
                      className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowForm(false)}
                      aria-label="Close"
                    >
                      <span aria-hidden>×</span>
                    </button>
                    <h3 className="text-lg font-bold mb-4">{editingGoal ? 'Edit Goal' : 'Add Goal'}</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="goal-name" className="block text-sm font-medium text-gray-700">Goal Name</label>
                          <input
                            id="goal-name"
                            name="name"
                            value={form.name}
                            onChange={handleFormChange}
                            aria-label="Goal Name"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label htmlFor="goal-category" className="block text-sm font-medium text-gray-700">Category</label>
                          <select
                            id="goal-category"
                            name="category"
                            value={form.category}
                            onChange={handleFormChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="general">General</option>
                            <option value="savings">Savings</option>
                            <option value="investment">Investment</option>
                            <option value="debt">Debt Payoff</option>
                            <option value="purchase">Major Purchase</option>
                          </select>
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="goal-description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                          id="goal-description"
                          name="description"
                          value={form.description}
                          onChange={handleFormChange}
                          rows="3"
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="Describe your goal..."
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label htmlFor="target-amount" className="block text-sm font-medium text-gray-700">Target Amount</label>
                          <input
                            id="target-amount"
                            name="targetAmount"
                            value={form.targetAmount}
                            onChange={handleFormChange}
                            aria-label="Target Amount"
                            type="number"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label htmlFor="current-amount" className="block text-sm font-medium text-gray-700">Current Amount</label>
                          <input
                            id="current-amount"
                            name="currentAmount"
                            value={form.currentAmount}
                            onChange={handleFormChange}
                            aria-label="Current Amount"
                            type="number"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label htmlFor="monthly-contribution" className="block text-sm font-medium text-gray-700">Monthly Contribution</label>
                          <input
                            id="monthly-contribution"
                            name="monthlyContribution"
                            value={form.monthlyContribution}
                            onChange={handleFormChange}
                            aria-label="Monthly Contribution"
                            type="number"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label htmlFor="goal-type" className="block text-sm font-medium text-gray-700">Type</label>
                          <select
                            id="goal-type"
                            name="type"
                            value={form.type}
                            onChange={handleFormChange}
                            aria-label="Type"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="short-term">Short-term</option>
                            <option value="medium-term">Medium-term</option>
                            <option value="long-term">Long-term</option>
                            <option value="emergency-fund">Emergency Fund</option>
                            <option value="retirement">Retirement</option>
                            <option value="vacation">Vacation</option>
                            <option value="home">Home</option>
                            <option value="education">Education</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="goal-priority" className="block text-sm font-medium text-gray-700">Priority</label>
                          <select
                            id="goal-priority"
                            name="priority"
                            value={form.priority}
                            onChange={handleFormChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="goal-status" className="block text-sm font-medium text-gray-700">Status</label>
                          <select
                            id="goal-status"
                            name="status"
                            value={form.status}
                            onChange={handleFormChange}
                            aria-label="Status"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="paused">Paused</option>
                          </select>
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="goal-deadline" className="block text-sm font-medium text-gray-700">Deadline (Optional)</label>
                        <input
                          id="goal-deadline"
                          name="deadline"
                          value={form.deadline}
                          onChange={handleFormChange}
                          type="date"
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      
                      <div className="flex gap-2 mt-6">
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium flex-1"
                        >
                          {editingGoal ? 'Save Changes' : 'Create Goal'}
                        </button>
                        <button
                          type="button"
                          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md font-medium flex-1"
                          onClick={() => setShowForm(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default GoalTracking; 