import { useState, useEffect } from 'react';
import { accountAPI, transactionAPI } from '../utils/api';

const AccountCard = ({ account, onUpdate, onEdit, onDelete }) => {
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showBalanceHistory, setShowBalanceHistory] = useState(false);
  const [transactionType, setTransactionType] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editForm, setEditForm] = useState({
    name: account.name || '',
    accountNumber: account.accountNumber || '',
    accountType: account.accountType || 'CHECKING',
    color: account.color || '#3B82F6'
  });
  const [balanceHistory, setBalanceHistory] = useState([]);

  useEffect(() => {
    loadBalanceHistory();
    // eslint-disable-next-line
  }, [account.id]);

  const loadBalanceHistory = async () => {
    try {
      // Try to fetch real transaction history for this account
      const response = await transactionAPI.getTransactions();
      if (response.status === 'SUCCESS' && Array.isArray(response.data)) {
        // Filter transactions for this account and sort by date descending
        const accountTxns = response.data
          .filter(txn => txn.accountId === account.id)
          .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
        // Build balance history (simple running total)
        let runningBalance = account.balance || 0;
        const history = accountTxns.map(txn => {
          const change = txn.type === 'deposit' || txn.amount > 0 ? Math.abs(txn.amount) : -Math.abs(txn.amount);
          const entry = {
            date: txn.createdAt || txn.date,
            balance: runningBalance,
            change,
            description: txn.description || '',
          };
          runningBalance -= change;
          return entry;
        });
        setBalanceHistory(history);
        return;
      }
    } catch (err) {
      // Fallback to mock data
    }
    // Mock balance history data as fallback
    setBalanceHistory([
      { date: '2024-01-15', balance: account.balance || 0, change: 0 },
      { date: '2024-01-14', balance: (account.balance || 0) - 500, change: 500 },
      { date: '2024-01-13', balance: (account.balance || 0) - 1000, change: -200 },
      { date: '2024-01-12', balance: (account.balance || 0) - 800, change: 300 },
      { date: '2024-01-11', balance: (account.balance || 0) - 1100, change: -150 }
    ]);
  };

  const accountTypes = [
    { value: 'CHECKING', label: 'Checking Account', icon: '🏦', color: 'blue' },
    { value: 'SAVINGS', label: 'Savings Account', icon: '💰', color: 'green' },
    { value: 'CREDIT_CARD', label: 'Credit Card', icon: '💳', color: 'red' },
    { value: 'INVESTMENT', label: 'Investment Account', icon: '📈', color: 'purple' },
    { value: 'LOAN', label: 'Loan Account', icon: '🏠', color: 'orange' },
    { value: 'MORTGAGE', label: 'Mortgage', icon: '🏘️', color: 'indigo' },
    { value: 'OTHER', label: 'Other', icon: '🏛️', color: 'gray' }
  ];

  const colors = [
    { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
    { value: 'green', label: 'Green', class: 'bg-green-500' },
    { value: 'red', label: 'Red', class: 'bg-red-500' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
    { value: 'orange', label: 'Orange', class: 'bg-orange-500' },
    { value: 'yellow', label: 'Yellow', class: 'bg-yellow-500' },
    { value: 'pink', label: 'Pink', class: 'bg-pink-500' },
    { value: 'indigo', label: 'Indigo', class: 'bg-indigo-500' }
  ];

  const getAccountIcon = (type) => {
    const accountType = accountTypes.find(t => t.value === type);
    return accountType ? accountType.icon : '🏦';
  };

  const getAccountColor = (type) => {
    const accountType = accountTypes.find(t => t.value === type);
    return accountType ? accountType.color : 'blue';
  };

  const handleTransaction = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const transactionData = {
        accountId: account.id,
        amount: parseFloat(amount),
        description: description || `${transactionType} to ${account.accountNumber}`,
      };

      // Make the API call
      if (transactionType === 'deposit') {
        await accountAPI.deposit(transactionData);
        console.log('Deposit successful via API');
      } else {
        await accountAPI.withdraw(transactionData);
        console.log('Withdrawal successful via API');
      }

      // Reset form
      setAmount('');
      setDescription('');
      setShowTransactionForm(false);
      
      // Show success message
      setError(''); // Clear any previous errors
      
      // Refresh dashboard data
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Transaction failed:', err);
      setError(err.response?.data?.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      const updatedAccount = {
        ...account,
        ...editForm
      };
      
      if (onEdit) {
        onEdit(updatedAccount);
      }
      
      setShowEditForm(false);
    } catch (err) {
      setError('Failed to update account');
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${editForm.name}? This action cannot be undone.`)) {
      if (onDelete) {
        onDelete(account.id);
      }
    }
  };

  const currentAccountType = accountTypes.find(t => t.value === editForm.accountType);
  const currentColor = colors.find(c => c.value === editForm.color);

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${currentColor?.class || 'bg-blue-500'}`}>
              <span className="text-lg">{getAccountIcon(editForm.accountType)}</span>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {editForm.name}
              </h3>
              <p className="text-sm text-gray-500">
                {editForm.accountNumber}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${(account.balance || 0) >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
              ${(account.balance || 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {currentAccountType?.label}
            </p>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => setShowTransactionForm(true)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-md text-sm font-medium"
          >
            Add Transaction
          </button>
          <button
            onClick={() => setShowEditForm(true)}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm"
            title="Edit account"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => setShowBalanceHistory(!showBalanceHistory)}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm"
            title="View balance history"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </button>
        </div>

        {/* Balance History */}
        {showBalanceHistory && (
          <div className="mb-4 p-3 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Recent Balance History</h4>
            <div className="space-y-1">
              {balanceHistory.map((entry, index) => (
                <div key={index} className="flex justify-between text-xs">
                  <span className="text-gray-600">{new Date(entry.date).toLocaleDateString()}</span>
                  <span className="font-medium">${entry.balance.toLocaleString()}</span>
                  <span className={`${entry.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {entry.change >= 0 ? '+' : ''}{entry.change.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Transaction Form */}
        {showTransactionForm && (
          <form onSubmit={handleTransaction} className="space-y-3 p-4 bg-gray-50 rounded-md">
            <div className="flex space-x-2">
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              >
                <option value="deposit">Deposit</option>
                <option value="withdraw">Withdraw</option>
              </select>
              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                required
              />
            </div>
            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            />
            {error && (
              <div className="text-red-600 text-xs">{error}</div>
            )}
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-xs font-medium disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowTransactionForm(false);
                  setError('');
                  setAmount('');
                  setDescription('');
                }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-3 py-2 rounded-md text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Edit Form */}
        {showEditForm && (
          <form onSubmit={handleEdit} className="space-y-3 p-4 bg-gray-50 rounded-md">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Name</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Number</label>
              <input
                type="text"
                value={editForm.accountNumber}
                onChange={(e) => setEditForm({...editForm, accountNumber: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Account Type</label>
              <select
                value={editForm.accountType}
                onChange={(e) => setEditForm({...editForm, accountType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              >
                {accountTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Color</label>
              <div className="flex space-x-2">
                {colors.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setEditForm({...editForm, color: color.value})}
                    className={`w-6 h-6 rounded-full ${color.class} ${editForm.color === color.value ? 'ring-2 ring-offset-2 ring-indigo-500' : ''}`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-md text-xs font-medium"
              >
                Update Account
              </button>
              <button
                type="button"
                onClick={() => setShowEditForm(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-3 py-2 rounded-md text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-md text-xs font-medium"
                title="Delete account"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AccountCard; 