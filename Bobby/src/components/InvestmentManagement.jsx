import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSkeleton from './LoadingSkeleton';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import { investmentAPI } from '../utils/api';

const InvestmentManagement = () => {
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('1Y');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const periods = [
    { value: '1M', label: '1 Month' },
    { value: '3M', label: '3 Months' },
    { value: '6M', label: '6 Months' },
    { value: '1Y', label: '1 Year' },
    { value: '3Y', label: '3 Years' },
    { value: '5Y', label: '5 Years' }
  ];

  const investmentTypes = [
    'Stocks', 'Bonds', 'ETFs', 'Mutual Funds', 'Real Estate', 
    'Cryptocurrency', 'Commodities', 'Options', 'Futures', 'Other'
  ];

  const riskLevels = [
    { value: 'low', label: 'Low Risk', color: 'bg-green-100 text-green-800' },
    { value: 'medium', label: 'Medium Risk', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'high', label: 'High Risk', color: 'bg-red-100 text-red-800' }
  ];

  useEffect(() => {
    loadInvestments();
  }, []);

  const loadInvestments = async () => {
    try {
      setLoading(true);
      const response = await investmentAPI.getInvestments();
      if (response.status === 'SUCCESS' && Array.isArray(response.data)) {
        setInvestments(response.data);
        setError('');
      } else {
        setError('No investment data available.');
      }
    } catch (err) {
      setError('Failed to load investments: ' + (err.response?.data?.error || err.message));
      console.error('Investment error:', err);
    } finally {
      setLoading(false);
    }
  };

  const [newInvestment, setNewInvestment] = useState({
    name: '',
    symbol: '',
    type: '',
    quantity: '',
    purchasePrice: '',
    currentPrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    riskLevel: 'medium',
    account: '',
    notes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const investmentData = {
        ...newInvestment,
        quantity: parseFloat(newInvestment.quantity),
        purchasePrice: parseFloat(newInvestment.purchasePrice),
        currentPrice: parseFloat(newInvestment.currentPrice)
      };
      // InvestmentRequest: { name, investmentType, symbol, shares, purchasePrice, currentPrice, purchaseDate }
      // TODO: Map frontend fields to backend InvestmentRequest fields
      const mappedData = {
        name: investmentData.name,
        investmentType: investmentData.type, // Map frontend type to backend investmentType
        symbol: investmentData.symbol,
        shares: investmentData.quantity, // Map quantity to shares
        purchasePrice: investmentData.purchasePrice,
        currentPrice: investmentData.currentPrice,
        purchaseDate: investmentData.purchaseDate
      };

      if (editingInvestment) {
        await investmentAPI.updateInvestment(editingInvestment.id, mappedData);
        setEditingInvestment(null);
      } else {
        await investmentAPI.createInvestment(mappedData);
      }
      
      // Refresh investments from API
      await loadInvestments();
      
      setNewInvestment({
        name: '',
        symbol: '',
        type: '',
        quantity: '',
        purchasePrice: '',
        currentPrice: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        riskLevel: 'medium',
        account: '',
        notes: ''
      });
      setShowForm(false);
    } catch (err) {
      setError('Failed to save investment: ' + (err.response?.data?.error || err.message));
      console.error('Save investment error:', err);
    }
  };

  const handleEdit = (investment) => {
    setEditingInvestment(investment);
    setNewInvestment({
      name: investment.name,
      symbol: investment.symbol,
      type: investment.type,
      quantity: investment.quantity.toString(),
      purchasePrice: investment.purchasePrice.toString(),
      currentPrice: investment.currentPrice.toString(),
      purchaseDate: investment.purchaseDate,
      riskLevel: investment.riskLevel,
      account: investment.account,
      notes: investment.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (investmentId) => {
    if (window.confirm('Are you sure you want to delete this investment?')) {
      try {
        await investmentAPI.deleteInvestment(investmentId);
        // Refresh investments from API
        await loadInvestments();
      } catch (err) {
        setError('Failed to delete investment: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const calculateMetrics = () => {
    const totalInvested = investments.reduce((sum, inv) => sum + (inv.quantity * inv.purchasePrice), 0);
    const totalCurrent = investments.reduce((sum, inv) => sum + (inv.quantity * inv.currentPrice), 0);
    const totalGainLoss = totalCurrent - totalInvested;
    const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;
    
    const bestPerformer = investments.reduce((best, inv) => {
      const gainPercent = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
      return gainPercent > best.gainPercent ? { ...inv, gainPercent } : best;
    }, { gainPercent: -Infinity });

    const worstPerformer = investments.reduce((worst, inv) => {
      const gainPercent = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
      return gainPercent < worst.gainPercent ? { ...inv, gainPercent } : worst;
    }, { gainPercent: Infinity });

    return {
      totalInvested,
      totalCurrent,
      totalGainLoss,
      totalGainLossPercent,
      bestPerformer,
      worstPerformer
    };
  };

  const getRiskLevelColor = (level) => {
    const risk = riskLevels.find(r => r.value === level);
    return risk ? risk.color : 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type) => {
    const icons = {
      'Stocks': '📈',
      'Bonds': '📋',
      'ETFs': '📊',
      'Mutual Funds': '🏦',
      'Real Estate': '🏠',
      'Cryptocurrency': '₿',
      'Commodities': '🪙',
      'Options': '⚡',
      'Futures': '📅',
      'Other': '💼'
    };
    return icons[type] || '💼';
  };

  if (loading) {
    return (
      <>
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <LoadingSkeleton type="grid" />
          </div>
        </div>
      </>
    );
  }

  const metrics = calculateMetrics();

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
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Investment Management</h1>
              </div>
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="text-red-800">{error}</div>
                </div>
              )}

              {/* Add Investment Button */}
              <div className="mb-6 flex justify-between items-center">
                <div></div>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Add Investment
                </button>
              </div>

              {/* Portfolio Summary */}
              <div className="mb-8">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Portfolio Summary</h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          ${metrics.totalInvested.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">Total Invested</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          ${metrics.totalCurrent.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">Current Value</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${metrics.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${metrics.totalGainLoss.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">Total Gain/Loss</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${metrics.totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {metrics.totalGainLossPercent.toFixed(2)}%
                        </div>
                        <div className="text-sm text-gray-500">Return</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Best Performer</h3>
                  {metrics.bestPerformer.name && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{metrics.bestPerformer.name}</span>
                        <span className="text-green-600 font-bold">
                          +{metrics.bestPerformer.gainPercent.toFixed(2)}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {metrics.bestPerformer.symbol} • {metrics.bestPerformer.type}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Worst Performer</h3>
                  {metrics.worstPerformer.name && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{metrics.worstPerformer.name}</span>
                        <span className="text-red-600 font-bold">
                          {metrics.worstPerformer.gainPercent.toFixed(2)}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {metrics.worstPerformer.symbol} • {metrics.worstPerformer.type}
                      </div>
                    </div>
                  )}
                </div>
              </div>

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
                        Get Recommendations
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Investments Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {investments.map((investment) => {
                  const gainLoss = (investment.currentPrice - investment.purchasePrice) * investment.quantity;
                  const gainLossPercent = ((investment.currentPrice - investment.purchasePrice) / investment.purchasePrice) * 100;
                  const riskLevel = riskLevels.find(r => r.value === investment.riskLevel);
                  
                  return (
                    <div key={investment.id} className="bg-white shadow rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">{getTypeIcon(investment.type)}</span>
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{investment.name}</h3>
                            <p className="text-sm text-gray-500">{investment.symbol}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${getRiskLevelColor(investment.riskLevel)}`}>
                          {riskLevel?.label}
                        </span>
                      </div>
                      
                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Quantity:</span>
                          <span className="font-medium">{investment.quantity}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Purchase Price:</span>
                          <span className="font-medium">${investment.purchasePrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Current Price:</span>
                          <span className="font-medium">${investment.currentPrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Gain/Loss:</span>
                          <span className={`font-medium ${gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {gainLoss >= 0 ? '+' : ''}${gainLoss.toFixed(2)} ({gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%)
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Account:</span>
                          <span className="font-medium">{investment.account}</span>
                        </div>
                      </div>

                      {investment.notes && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-md">
                          <p className="text-sm text-gray-600">{investment.notes}</p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(investment)}
                          className="flex-1 text-xs bg-gray-100 text-gray-700 px-3 py-2 rounded hover:bg-gray-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(investment.id)}
                          className="flex-1 text-xs bg-red-100 text-red-700 px-3 py-2 rounded hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {investments.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📈</div>
                  <div className="text-gray-500 text-lg mb-4">No investments added yet</div>
                  <div className="text-sm text-gray-400 mb-6">Start building your investment portfolio</div>
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
                  >
                    Add Your First Investment
                  </button>
                </div>
              )}
            </div>

            {/* Add/Edit Investment Modal */}
            {showForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium text-gray-900">
                      {editingInvestment ? 'Edit Investment' : 'Add Investment'}
                    </h2>
                    <button
                      onClick={() => {
                        setShowForm(false);
                        setEditingInvestment(null);
                        setNewInvestment({
                          name: '',
                          symbol: '',
                          type: '',
                          quantity: '',
                          purchasePrice: '',
                          currentPrice: '',
                          purchaseDate: new Date().toISOString().split('T')[0],
                          riskLevel: 'medium',
                          account: '',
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
                          Investment Name *
                        </label>
                        <input
                          type="text"
                          value={newInvestment.name}
                          onChange={(e) => setNewInvestment({...newInvestment, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Symbol/Ticker
                        </label>
                        <input
                          type="text"
                          value={newInvestment.symbol}
                          onChange={(e) => setNewInvestment({...newInvestment, symbol: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Investment Type *
                        </label>
                        <select
                          value={newInvestment.type}
                          onChange={(e) => setNewInvestment({...newInvestment, type: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          required
                        >
                          <option value="">Select investment type</option>
                          {investmentTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Quantity *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={newInvestment.quantity}
                            onChange={(e) => setNewInvestment({...newInvestment, quantity: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Risk Level
                          </label>
                          <select
                            value={newInvestment.riskLevel}
                            onChange={(e) => setNewInvestment({...newInvestment, riskLevel: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            {riskLevels.map((level) => (
                              <option key={level.value} value={level.value}>{level.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Purchase Price *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={newInvestment.purchasePrice}
                            onChange={(e) => setNewInvestment({...newInvestment, purchasePrice: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Current Price *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={newInvestment.currentPrice}
                            onChange={(e) => setNewInvestment({...newInvestment, currentPrice: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Purchase Date *
                        </label>
                        <input
                          type="date"
                          value={newInvestment.purchaseDate}
                          onChange={(e) => setNewInvestment({...newInvestment, purchaseDate: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Account
                        </label>
                        <input
                          type="text"
                          value={newInvestment.account}
                          onChange={(e) => setNewInvestment({...newInvestment, account: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="e.g., Investment Account, Crypto Wallet"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Notes
                        </label>
                        <textarea
                          value={newInvestment.notes}
                          onChange={(e) => setNewInvestment({...newInvestment, notes: e.target.value})}
                          rows="2"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="Optional notes about this investment"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setEditingInvestment(null);
                          setNewInvestment({
                            name: '',
                            symbol: '',
                            type: '',
                            quantity: '',
                            purchasePrice: '',
                            currentPrice: '',
                            purchaseDate: new Date().toISOString().split('T')[0],
                            riskLevel: 'medium',
                            account: '',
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
                        {editingInvestment ? 'Update Investment' : 'Add Investment'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
        <PageFooter />
      </div>
    </>
  );
};

export default InvestmentManagement; 