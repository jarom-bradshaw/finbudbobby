import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { debtAPI } from '../utils/api';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import LoadingSkeleton from './LoadingSkeleton';

const DebtManagement = () => {
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDebt, setEditingDebt] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // overview, strategies, calendar, analysis
  const [monthlyIncome, setMonthlyIncome] = useState(5000); // Default for calculations
  const [form, setForm] = useState({ 
    name: '', 
    debtType: 'other', 
    originalAmount: '', 
    currentBalance: '', 
    interestRate: '', 
    minimumPayment: '', 
    priority: 'medium', 
    status: 'active',
    dueDate: 15,
    paymentSchedule: 'monthly'
  });

  const Sidebar = () => {
    const location = useLocation();
    return (
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-semibold text-gray-900">FinBud Bobby</h1>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
              <Link to="/dashboard" className={`${location.pathname === '/dashboard' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" /></svg>
                Dashboard
              </Link>
              <Link to="/chat" className={`${location.pathname === '/chat' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                AI Chat
              </Link>
              <Link to="/budget" className={`${location.pathname === '/budget' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                Budget Management
              </Link>
              <Link to="/goals" className={`${location.pathname === '/goals' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Goal Tracking
              </Link>
              <Link to="/analytics" className={`${location.pathname === '/analytics' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Analytics
              </Link>
              <Link to="/accessibility" className={`${location.pathname === '/accessibility' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                Accessibility
              </Link>
              <Link to="/pwa" className={`${location.pathname === '/pwa' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                PWA Features
              </Link>
              <Link to="/investments" className={`${location.pathname === '/investments' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                Investments
              </Link>
              <Link to="/debts" className={`${location.pathname === '/debts' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'} group flex items-center px-2 py-2 text-sm font-medium rounded-md`}>
                <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                Debt Management
              </Link>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  const loadDebts = async () => {
    try {
      setLoading(true);
      const res = await debtAPI.getDebts();
      setDebts(res.data || []);
      setError('');
    } catch (err) {
      setError('Failed to load debts: ' + (err.response?.data?.error || err.message));
      setDebts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDebts(); }, []);

  // Calculate debt-to-income ratio
  const calculateDebtToIncomeRatio = () => {
    const totalMonthlyDebtPayments = debts.reduce((sum, debt) => {
      return sum + (debt.minimumPayment || 0);
    }, 0);
    return monthlyIncome > 0 ? (totalMonthlyDebtPayments / monthlyIncome) * 100 : 0;
  };

  // Calculate total debt
  const calculateTotalDebt = () => {
    return debts.reduce((sum, debt) => sum + (debt.currentBalance || debt.originalAmount || 0), 0);
  };

  // Calculate total monthly payments
  const calculateTotalMonthlyPayments = () => {
    return debts.reduce((sum, debt) => sum + (debt.minimumPayment || 0), 0);
  };

  // Debt payoff strategies
  const calculatePayoffStrategies = () => {
    const activeDebts = debts.filter(debt => debt.status === 'active' && debt.currentBalance > 0);
    
    // Avalanche method (highest interest first)
    const avalancheOrder = [...activeDebts].sort((a, b) => (b.interestRate || 0) - (a.interestRate || 0));
    
    // Snowball method (lowest balance first)
    const snowballOrder = [...activeDebts].sort((a, b) => (a.currentBalance || 0) - (b.currentBalance || 0));
    
    // Calculate interest savings for avalanche vs minimum payments
    let totalInterestPaid = 0;
    let avalancheInterestPaid = 0;
    let currentBalance = 0;
    
    activeDebts.forEach(debt => {
      const balance = debt.currentBalance || debt.originalAmount || 0;
      const rate = debt.interestRate || 0;
      const monthlyPayment = debt.minimumPayment || 0;
      
      if (monthlyPayment > 0 && rate > 0) {
        // Simple interest calculation (monthly)
        const monthlyInterest = balance * (rate / 100) / 12;
        const monthsToPayoff = Math.ceil(balance / (monthlyPayment - monthlyInterest));
        totalInterestPaid += monthlyInterest * monthsToPayoff;
      }
    });
    
    return {
      avalanche: avalancheOrder,
      snowball: snowballOrder,
      totalInterestPaid: totalInterestPaid,
      totalDebt: calculateTotalDebt(),
      totalMonthlyPayments: calculateTotalMonthlyPayments()
    };
  };

  // Generate payment calendar for next 12 months
  const generatePaymentCalendar = () => {
    const calendar = [];
    const currentDate = new Date();
    
    for (let month = 0; month < 12; month++) {
      const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + month, 1);
      const monthPayments = debts
        .filter(debt => debt.status === 'active')
        .map(debt => ({
          debtId: debt.id,
          debtName: debt.name,
          amount: debt.minimumPayment || 0,
          dueDate: new Date(monthDate.getFullYear(), monthDate.getMonth(), debt.dueDate || 15),
          type: debt.debtType
        }))
        .filter(payment => payment.amount > 0);
      
      calendar.push({
        month: monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        payments: monthPayments,
        totalAmount: monthPayments.reduce((sum, payment) => sum + payment.amount, 0)
      });
    }
    
    return calendar;
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = () => {
    setForm({ 
      name: '', 
      debtType: 'other', 
      originalAmount: '', 
      currentBalance: '', 
      interestRate: '', 
      minimumPayment: '', 
      priority: 'medium', 
      status: 'active',
      dueDate: 15,
      paymentSchedule: 'monthly'
    });
    setEditingDebt(null);
    setShowForm(true);
    setError('');
  };

  const handleEdit = (debt) => {
    setForm({
      name: debt.name,
      debtType: debt.debtType || 'other',
      originalAmount: debt.originalAmount,
      currentBalance: debt.currentBalance || '',
      interestRate: debt.interestRate || '',
      minimumPayment: debt.minimumPayment || '',
      priority: debt.priority || 'medium',
      status: debt.status || 'active',
    });
    setEditingDebt(debt);
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (debt) => {
    if (!window.confirm('Delete this debt?')) return;
    try {
      await debtAPI.deleteDebt(debt.id);
      loadDebts();
    } catch (err) {
      setError('Failed to delete debt: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const debtData = {
        ...form,
        originalAmount: parseFloat(form.originalAmount),
        currentBalance: form.currentBalance ? parseFloat(form.currentBalance) : undefined,
        interestRate: form.interestRate ? parseFloat(form.interestRate) : undefined,
        minimumPayment: form.minimumPayment ? parseFloat(form.minimumPayment) : undefined,
      };
      // DebtDTO: { name, debtType, originalAmount, currentBalance, interestRate, minimumPayment, dueDate, startDate, endDate, status, priority, notes }
      const mappedData = {
        name: debtData.name,
        debtType: debtData.debtType,
        originalAmount: debtData.originalAmount,
        currentBalance: debtData.currentBalance || 0,
        interestRate: debtData.interestRate || 0,
        minimumPayment: debtData.minimumPayment || 0,
        dueDate: 15, // Default to 15th of month
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
        status: debtData.status,
        priority: debtData.priority,
        notes: ''
      };
      
      if (editingDebt) {
        await debtAPI.updateDebt(editingDebt.id, mappedData);
      } else {
        await debtAPI.createDebt(mappedData);
      }
      setShowForm(false);
      setEditingDebt(null);
      setForm({ name: '', debtType: 'other', originalAmount: '', currentBalance: '', interestRate: '', minimumPayment: '', priority: 'medium', status: 'active' });
      setError('');
      loadDebts();
    } catch (err) {
      setError('Failed to save debt: ' + (err.response?.data?.error || err.message));
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <div className="text-gray-600">Loading debts...</div>
        </div>
      </div>
    );

  return (
    <>
    <DesktopSidebar />
    <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
      <PageHeader />
      {/* Hamburger button for mobile */}
      <div className="sticky top-0 z-10 lg:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-100">
        <button
          type="button"
          className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
          onClick={() => setSidebarOpen(true)}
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
                Debt Management
              </h2>
              <button
                onClick={handleAdd}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Add Debt
              </button>
            </div>

            {/* Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'overview'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('strategies')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'strategies'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Payoff Strategies
                </button>
                <button
                  onClick={() => setActiveTab('calendar')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'calendar'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Payment Calendar
                </button>
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'analysis'
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Analysis
                </button>
              </nav>
            </div>

            {error && (
              <div role="alert" className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 font-semibold">
                {error}
              </div>
            )}

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <>
                {/* Debt Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                          </svg>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Total Debt</dt>
                            <dd className="text-lg font-medium text-gray-900">${calculateTotalDebt().toLocaleString()}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Monthly Payments</dt>
                            <dd className="text-lg font-medium text-gray-900">${calculateTotalMonthlyPayments().toLocaleString()}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Debt-to-Income</dt>
                            <dd className="text-lg font-medium text-gray-900">{calculateDebtToIncomeRatio().toFixed(1)}%</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">Active Debts</dt>
                            <dd className="text-lg font-medium text-gray-900">{debts.filter(d => d.status === 'active').length}</dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {debts.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <div className="text-4xl mb-4"></div>
                    <div className="text-lg font-medium mb-2">No debts tracked yet</div>
                    <div className="text-sm mb-4">Add your first debt to start managing your financial obligations</div>
                    <button
                      onClick={handleAdd}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md"
                    >
                      Add Debt
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {debts.map(debt => {
                      const progress = debt.currentBalance && debt.originalAmount 
                        ? Math.max(0, Math.min(100, ((debt.originalAmount - debt.currentBalance) / debt.originalAmount) * 100))
                        : 0;
            
                      return (
                        <div key={debt.id} className="bg-white shadow rounded-lg p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">{debt.name}</h3>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              debt.status === 'active' ? 'bg-red-100 text-red-800' :
                              debt.status === 'paid_off' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {(debt.status || 'active').replace('_', ' ')}
                            </span>
                          </div>
                          
                          <div className="space-y-3 mb-4">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Original Amount:</span>
                              <span className="font-medium">${debt.originalAmount?.toLocaleString()}</span>
                            </div>
                            {debt.currentBalance && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Current Balance:</span>
                                <span className="font-medium">${debt.currentBalance?.toLocaleString()}</span>
                              </div>
                            )}
                            {debt.interestRate && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Interest Rate:</span>
                                <span className="font-medium">{debt.interestRate}%</span>
                              </div>
                            )}
                            {debt.minimumPayment && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Min Payment:</span>
                                <span className="font-medium">${debt.minimumPayment}</span>
                              </div>
                            )}
                          </div>
                          
                          {debt.currentBalance && debt.originalAmount && (
                            <div className="mb-4">
                              <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Progress</span>
                                <span>{progress.toFixed(1)}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(debt)}
                              className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 px-3 py-2 rounded text-sm font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(debt)}
                              className="flex-1 bg-red-100 hover:bg-red-200 text-red-800 px-3 py-2 rounded text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Payoff Strategies Tab */}
            {activeTab === 'strategies' && (
              <div className="space-y-6">
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Debt Payoff Strategies</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Avalanche Method (Recommended)</h4>
                      <p className="text-sm text-gray-600 mb-4">Pay off debts with the highest interest rates first to minimize total interest paid.</p>
                      <div className="space-y-2">
                        {calculatePayoffStrategies().avalanche.map((debt, index) => (
                          <div key={debt.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm font-medium">{index + 1}. {debt.name}</span>
                            <span className="text-sm text-gray-600">{debt.interestRate}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Snowball Method</h4>
                      <p className="text-sm text-gray-600 mb-4">Pay off debts with the smallest balances first for quick wins and motivation.</p>
                      <div className="space-y-2">
                        {calculatePayoffStrategies().snowball.map((debt, index) => (
                          <div key={debt.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm font-medium">{index + 1}. {debt.name}</span>
                            <span className="text-sm text-gray-600">${debt.currentBalance?.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Interest Analysis</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">${calculatePayoffStrategies().totalInterestPaid.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Total Interest to Pay</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">${calculatePayoffStrategies().totalDebt.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Total Debt Balance</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">${calculatePayoffStrategies().totalMonthlyPayments.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Monthly Payments</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Calendar Tab */}
            {activeTab === 'calendar' && (
              <div className="space-y-6">
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Schedule</h3>
                  <div className="space-y-4">
                    {generatePaymentCalendar().map((month, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">{month.month}</h4>
                          <span className="text-sm font-medium text-gray-600">Total: ${month.totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="space-y-2">
                          {month.payments.map((payment, pIndex) => (
                            <div key={pIndex} className="flex items-center justify-between text-sm">
                              <span className="text-gray-700">{payment.debtName}</span>
                              <div className="flex items-center space-x-4">
                                <span className="text-gray-600">Due: {payment.dueDate.toLocaleDateString()}</span>
                                <span className="font-medium">${payment.amount.toLocaleString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Tab */}
            {activeTab === 'analysis' && (
              <div className="space-y-6">
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Debt-to-Income Ratio Analysis</h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Income</label>
                    <input
                      type="number"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Enter your monthly income"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{calculateDebtToIncomeRatio().toFixed(1)}%</div>
                      <div className="text-sm text-gray-600">Current DTI Ratio</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {calculateDebtToIncomeRatio() <= 28 ? 'Good' : 
                         calculateDebtToIncomeRatio() <= 36 ? 'Fair' : 'Poor'}
                      </div>
                      <div className="text-sm text-gray-600">DTI Status</div>
                    </div>
                  </div>
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">DTI Guidelines:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• <strong>Good (&le;28%):</strong> Excellent for loan applications</li>
                      <li>• <strong>Fair (29-36%):</strong> Generally acceptable</li>
                      <li>• <strong>Poor (&gt;36%):</strong> May limit loan options</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Debt Breakdown by Type</h3>
                  <div className="space-y-4">
                    {Object.entries(
                      debts.reduce((acc, debt) => {
                        const type = debt.debtType || 'other';
                        acc[type] = (acc[type] || 0) + (debt.currentBalance || debt.originalAmount || 0);
                        return acc;
                      }, {})
                    ).map(([type, amount]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 capitalize">{type ? type.replace('_', ' ') : 'Unknown'}</span>
                        <span className="text-sm font-medium text-gray-900">${amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <PageFooter />
    </div>

    {/* Modal for Add/Edit Debt */}
    {showForm && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
          <button
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
            onClick={() => setShowForm(false)}
            aria-label="Close"
          >
            <span aria-hidden>×</span>
          </button>
          <h3 className="text-lg font-bold mb-4">{editingDebt ? 'Edit Debt' : 'Add Debt'}</h3>
          <form onSubmit={handleSubmit}>
            <label htmlFor="debt-name">Debt Name</label>
            <input id="debt-name" name="name" value={form.name} onChange={handleFormChange} aria-label="Debt Name" required />
            <label htmlFor="debt-type">Debt Type</label>
            <select id="debt-type" name="debtType" value={form.debtType} onChange={handleFormChange} required>
              <option value="credit_card">Credit Card</option>
              <option value="student_loan">Student Loan</option>
              <option value="mortgage">Mortgage</option>
              <option value="personal_loan">Personal Loan</option>
              <option value="car_loan">Car Loan</option>
              <option value="medical_debt">Medical Debt</option>
              <option value="other">Other</option>
            </select>
            <label htmlFor="original-amount">Original Amount</label>
            <input id="original-amount" name="originalAmount" type="number" value={form.originalAmount} onChange={handleFormChange} aria-label="Original Amount" required />
            <label htmlFor="current-balance">Current Balance</label>
            <input id="current-balance" name="currentBalance" type="number" value={form.currentBalance} onChange={handleFormChange} aria-label="Current Balance" />
            <label htmlFor="interest-rate">Interest Rate (%)</label>
            <input id="interest-rate" name="interestRate" type="number" value={form.interestRate} onChange={handleFormChange} aria-label="Interest Rate" />
            <label htmlFor="minimum-payment">Minimum Payment</label>
            <input id="minimum-payment" name="minimumPayment" type="number" value={form.minimumPayment} onChange={handleFormChange} aria-label="Minimum Payment" />
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={form.priority} onChange={handleFormChange} required>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <label htmlFor="debt-status">Status</label>
            <select id="debt-status" name="status" value={form.status} onChange={handleFormChange} required>
              <option value="active">Active</option>
              <option value="paid_off">Paid Off</option>
              <option value="defaulted">Defaulted</option>
              <option value="in_collections">In Collections</option>
              <option value="settled">Settled</option>
            </select>
            
            <label htmlFor="due-date">Due Date (Day of Month)</label>
            <input id="due-date" name="dueDate" type="number" min="1" max="31" value={form.dueDate} onChange={handleFormChange} aria-label="Due Date" />
            
            <label htmlFor="payment-schedule">Payment Schedule</label>
            <select id="payment-schedule" name="paymentSchedule" value={form.paymentSchedule} onChange={handleFormChange} required>
              <option value="monthly">Monthly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="weekly">Weekly</option>
            </select>
            <button type="submit">{editingDebt ? 'Save' : 'Create Debt'}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditingDebt(null); setError(''); }}>Cancel</button>
          </form>
        </div>
      </div>
    )}
  </>
);
};

export default DebtManagement; 