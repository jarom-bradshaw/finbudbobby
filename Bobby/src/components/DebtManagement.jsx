import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from './LoadingSkeleton';
import PageHeader from './PageHeader';

const DebtManagement = () => {
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [selectedStrategy, setSelectedStrategy] = useState('avalanche');
  const { user } = useAuth();

  const debtTypes = [
    'Credit Card', 'Student Loan', 'Mortgage', 'Auto Loan', 
    'Personal Loan', 'Business Loan', 'Medical Debt', 'Other'
  ];

  const payoffStrategies = [
    { 
      value: 'avalanche', 
      label: 'Avalanche Method', 
      description: 'Pay off highest interest rate first',
      icon: '🏔️'
    },
    { 
      value: 'snowball', 
      label: 'Snowball Method', 
      description: 'Pay off smallest balance first',
      icon: '⛄'
    },
    { 
      value: 'custom', 
      label: 'Custom Strategy', 
      description: 'Create your own payoff plan',
      icon: '⚙️'
    }
  ];

  const paymentFrequencies = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' }
  ];

  useEffect(() => {
    loadDebts();
  }, []);

  const loadDebts = async () => {
    try {
      setLoading(true);
      // Mock data for now
      setDebts([
        {
          id: 1,
          name: 'Chase Credit Card',
          type: 'Credit Card',
          balance: 5000.00,
          interestRate: 18.99,
          minimumPayment: 150.00,
          paymentFrequency: 'monthly',
          dueDate: '2024-01-15',
          accountNumber: '****1234',
          lender: 'Chase Bank',
          notes: 'High interest credit card'
        },
        {
          id: 2,
          name: 'Student Loan',
          type: 'Student Loan',
          balance: 25000.00,
          interestRate: 5.50,
          minimumPayment: 300.00,
          paymentFrequency: 'monthly',
          dueDate: '2024-01-20',
          accountNumber: '****5678',
          lender: 'Federal Student Aid',
          notes: 'Federal student loan'
        },
        {
          id: 3,
          name: 'Car Loan',
          type: 'Auto Loan',
          balance: 15000.00,
          interestRate: 4.25,
          minimumPayment: 350.00,
          paymentFrequency: 'monthly',
          dueDate: '2024-01-25',
          accountNumber: '****9012',
          lender: 'Local Credit Union',
          notes: 'Auto loan for 2020 Honda'
        },
        {
          id: 4,
          name: 'Medical Debt',
          type: 'Medical Debt',
          balance: 3000.00,
          interestRate: 0.00,
          minimumPayment: 100.00,
          paymentFrequency: 'monthly',
          dueDate: '2024-01-30',
          accountNumber: '****3456',
          lender: 'City Hospital',
          notes: 'Emergency room visit'
        }
      ]);
    } catch (err) {
      setError('Failed to load debts');
      console.error('Debt error:', err);
    } finally {
      setLoading(false);
    }
  };

  const [newDebt, setNewDebt] = useState({
    name: '',
    type: '',
    balance: '',
    interestRate: '',
    minimumPayment: '',
    paymentFrequency: 'monthly',
    dueDate: new Date().toISOString().split('T')[0],
    accountNumber: '',
    lender: '',
    notes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const debtData = {
        ...newDebt,
        balance: parseFloat(newDebt.balance),
        interestRate: parseFloat(newDebt.interestRate),
        minimumPayment: parseFloat(newDebt.minimumPayment),
        id: editingDebt ? editingDebt.id : Date.now()
      };

      if (editingDebt) {
        setDebts(prev => prev.map(debt => 
          debt.id === editingDebt.id 
            ? { ...debt, ...debtData }
            : debt
        ));
        setEditingDebt(null);
      } else {
        setDebts(prev => [...prev, debtData]);
      }
      
      setNewDebt({
        name: '',
        type: '',
        balance: '',
        interestRate: '',
        minimumPayment: '',
        paymentFrequency: 'monthly',
        dueDate: new Date().toISOString().split('T')[0],
        accountNumber: '',
        lender: '',
        notes: ''
      });
      setShowForm(false);
    } catch (err) {
      setError('Failed to save debt');
      console.error('Save debt error:', err);
    }
  };

  const handleEdit = (debt) => {
    setEditingDebt(debt);
    setNewDebt({
      name: debt.name,
      type: debt.type,
      balance: debt.balance.toString(),
      interestRate: debt.interestRate.toString(),
      minimumPayment: debt.minimumPayment.toString(),
      paymentFrequency: debt.paymentFrequency,
      dueDate: debt.dueDate,
      accountNumber: debt.accountNumber,
      lender: debt.lender,
      notes: debt.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = (debtId) => {
    if (window.confirm('Are you sure you want to delete this debt?')) {
      setDebts(prev => prev.filter(debt => debt.id !== debtId));
    }
  };

  const calculateMetrics = () => {
    const totalDebt = debts.reduce((sum, debt) => sum + debt.balance, 0);
    const totalMonthlyPayments = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
    const averageInterestRate = debts.length > 0 
      ? debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length 
      : 0;
    
    const highInterestDebts = debts.filter(debt => debt.interestRate > 10);
    const lowInterestDebts = debts.filter(debt => debt.interestRate <= 10);
    
    return {
      totalDebt,
      totalMonthlyPayments,
      averageInterestRate,
      highInterestDebts,
      lowInterestDebts
    };
  };

  const calculatePayoffPlan = (strategy) => {
    let sortedDebts = [...debts];
    
    switch (strategy) {
      case 'avalanche':
        sortedDebts.sort((a, b) => b.interestRate - a.interestRate);
        break;
      case 'snowball':
        sortedDebts.sort((a, b) => a.balance - b.balance);
        break;
      default:
        // Custom strategy - keep original order
        break;
    }
    
    return sortedDebts.map((debt, index) => ({
      ...debt,
      priority: index + 1,
      estimatedPayoff: calculatePayoffTime(debt)
    }));
  };

  const calculatePayoffTime = (debt) => {
    if (debt.interestRate === 0) {
      return Math.ceil(debt.balance / debt.minimumPayment);
    }
    
    // Simple calculation - in reality, this would be more complex
    const monthlyRate = debt.interestRate / 100 / 12;
    const payment = debt.minimumPayment;
    const balance = debt.balance;
    
    if (payment <= balance * monthlyRate) {
      return 'Never (payment too low)';
    }
    
    // Simplified formula for months to payoff
    const months = Math.log(payment / (payment - balance * monthlyRate)) / Math.log(1 + monthlyRate);
    return Math.ceil(months);
  };

  const getDebtTypeIcon = (type) => {
    const icons = {
      'Credit Card': '💳',
      'Student Loan': '🎓',
      'Mortgage': '🏠',
      'Auto Loan': '🚗',
      'Personal Loan': '💰',
      'Business Loan': '🏢',
      'Medical Debt': '🏥',
      'Other': '📋'
    };
    return icons[type] || '📋';
  };

  const getInterestRateColor = (rate) => {
    if (rate > 15) return 'text-red-600';
    if (rate > 10) return 'text-orange-600';
    if (rate > 5) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title="Debt Management">
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Add Debt
          </button>
        </PageHeader>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <LoadingSkeleton type="grid" />
        </div>
      </div>
    );
  }

  const metrics = calculateMetrics();
  const payoffPlan = calculatePayoffPlan(selectedStrategy);

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="Debt Management">
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          Add Debt
        </button>
      </PageHeader>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="text-red-800">{error}</div>
          </div>
        )}

        {/* Debt Summary */}
        <div className="mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Debt Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    ${metrics.totalDebt.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Total Debt</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    ${metrics.totalMonthlyPayments.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Monthly Payments</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {metrics.averageInterestRate.toFixed(2)}%
                  </div>
                  <div className="text-sm text-gray-500">Avg Interest Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {debts.length}
                  </div>
                  <div className="text-sm text-gray-500">Active Debts</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payoff Strategy */}
        <div className="mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Payoff Strategy</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {payoffStrategies.map((strategy) => (
                <button
                  key={strategy.value}
                  onClick={() => setSelectedStrategy(strategy.value)}
                  className={`p-4 rounded-lg border-2 text-left transition-colors ${
                    selectedStrategy === strategy.value
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-2">{strategy.icon}</div>
                  <div className="font-medium text-gray-900">{strategy.label}</div>
                  <div className="text-sm text-gray-500">{strategy.description}</div>
                </button>
              ))}
            </div>
            
            {selectedStrategy !== 'custom' && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Recommended Payoff Order:</h4>
                <div className="space-y-2">
                  {payoffPlan.map((debt, index) => (
                    <div key={debt.id} className="flex items-center justify-between p-3 bg-white rounded-md">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{debt.name}</div>
                          <div className="text-sm text-gray-500">
                            ${debt.balance.toLocaleString()} • {debt.interestRate}% APR
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        ~{debt.estimatedPayoff} months
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Debt Categories */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">High Interest Debts</h3>
            <div className="space-y-3">
              {metrics.highInterestDebts.map((debt) => (
                <div key={debt.id} className="flex justify-between items-center p-3 bg-red-50 rounded-md">
                  <div>
                    <div className="font-medium text-gray-900">{debt.name}</div>
                    <div className="text-sm text-gray-500">${debt.balance.toLocaleString()}</div>
                  </div>
                  <div className={`font-bold ${getInterestRateColor(debt.interestRate)}`}>
                    {debt.interestRate}%
                  </div>
                </div>
              ))}
              {metrics.highInterestDebts.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No high interest debts
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Low Interest Debts</h3>
            <div className="space-y-3">
              {metrics.lowInterestDebts.map((debt) => (
                <div key={debt.id} className="flex justify-between items-center p-3 bg-green-50 rounded-md">
                  <div>
                    <div className="font-medium text-gray-900">{debt.name}</div>
                    <div className="text-sm text-gray-500">${debt.balance.toLocaleString()}</div>
                  </div>
                  <div className={`font-bold ${getInterestRateColor(debt.interestRate)}`}>
                    {debt.interestRate}%
                  </div>
                </div>
              ))}
              {metrics.lowInterestDebts.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  No low interest debts
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Debts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {debts.map((debt) => {
            const monthlyInterest = (debt.balance * debt.interestRate / 100) / 12;
            const payoffMonths = calculatePayoffTime(debt);
            
            return (
              <div key={debt.id} className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getDebtTypeIcon(debt.type)}</span>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{debt.name}</h3>
                      <p className="text-sm text-gray-500">{debt.lender}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                    {debt.type}
                  </span>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Balance:</span>
                    <span className="font-medium text-red-600">${debt.balance.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Interest Rate:</span>
                    <span className={`font-medium ${getInterestRateColor(debt.interestRate)}`}>
                      {debt.interestRate}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monthly Payment:</span>
                    <span className="font-medium">${debt.minimumPayment}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monthly Interest:</span>
                    <span className="font-medium text-red-600">${monthlyInterest.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Due Date:</span>
                    <span className="font-medium">{new Date(debt.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Account:</span>
                    <span className="font-medium">{debt.accountNumber}</span>
                  </div>
                </div>

                {debt.notes && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-600">{debt.notes}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(debt)}
                    className="flex-1 text-xs bg-gray-100 text-gray-700 px-3 py-2 rounded hover:bg-gray-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(debt.id)}
                    className="flex-1 text-xs bg-red-100 text-red-700 px-3 py-2 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {debts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">💳</div>
            <div className="text-gray-500 text-lg mb-4">No debts added yet</div>
            <div className="text-sm text-gray-400 mb-6">Start tracking your debt to create a payoff plan</div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
            >
              Add Your First Debt
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Debt Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                {editingDebt ? 'Edit Debt' : 'Add Debt'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingDebt(null);
                  setNewDebt({
                    name: '',
                    type: '',
                    balance: '',
                    interestRate: '',
                    minimumPayment: '',
                    paymentFrequency: 'monthly',
                    dueDate: new Date().toISOString().split('T')[0],
                    accountNumber: '',
                    lender: '',
                    notes: ''
                  });
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Debt Name *
                  </label>
                  <input
                    type="text"
                    value={newDebt.name}
                    onChange={(e) => setNewDebt({...newDebt, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Debt Type *
                  </label>
                  <select
                    value={newDebt.type}
                    onChange={(e) => setNewDebt({...newDebt, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Select debt type</option>
                    {debtTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lender
                  </label>
                  <input
                    type="text"
                    value={newDebt.lender}
                    onChange={(e) => setNewDebt({...newDebt, lender: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., Chase Bank, Federal Student Aid"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Balance *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newDebt.balance}
                      onChange={(e) => setNewDebt({...newDebt, balance: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interest Rate (%) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newDebt.interestRate}
                      onChange={(e) => setNewDebt({...newDebt, interestRate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Payment *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newDebt.minimumPayment}
                      onChange={(e) => setNewDebt({...newDebt, minimumPayment: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Frequency
                    </label>
                    <select
                      value={newDebt.paymentFrequency}
                      onChange={(e) => setNewDebt({...newDebt, paymentFrequency: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {paymentFrequencies.map((freq) => (
                        <option key={freq.value} value={freq.value}>{freq.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={newDebt.dueDate}
                    onChange={(e) => setNewDebt({...newDebt, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={newDebt.accountNumber}
                    onChange={(e) => setNewDebt({...newDebt, accountNumber: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., ****1234"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={newDebt.notes}
                    onChange={(e) => setNewDebt({...newDebt, notes: e.target.value})}
                    rows="2"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Optional notes about this debt"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingDebt(null);
                    setNewDebt({
                      name: '',
                      type: '',
                      balance: '',
                      interestRate: '',
                      minimumPayment: '',
                      paymentFrequency: 'monthly',
                      dueDate: new Date().toISOString().split('T')[0],
                      accountNumber: '',
                      lender: '',
                      notes: ''
                    });
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  {editingDebt ? 'Update Debt' : 'Add Debt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebtManagement; 