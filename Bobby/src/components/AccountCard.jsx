import { useState } from 'react';
import { accountAPI } from '../utils/api';

const AccountCard = ({ account, onUpdate }) => {
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [transactionType, setTransactionType] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

      if (transactionType === 'deposit') {
        await accountAPI.deposit(transactionData);
      } else {
        await accountAPI.withdraw(transactionData);
      }

      // Reset form
      setAmount('');
      setDescription('');
      setShowTransactionForm(false);
      
      // Refresh dashboard data
      if (onUpdate) onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {account.accountType || 'Account'}
            </h3>
            <p className="text-sm text-gray-500">
              {account.accountNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              ${account.balance?.toLocaleString() || '0.00'}
            </p>
          </div>
        </div>
        
        <div className="mt-4">
          {!showTransactionForm ? (
            <button
              onClick={() => setShowTransactionForm(true)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Add Transaction
            </button>
          ) : (
            <form onSubmit={handleTransaction} className="space-y-3">
              <div>
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                >
                  <option value="deposit">Deposit</option>
                  <option value="withdraw">Withdraw</option>
                </select>
              </div>
              <div>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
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
        </div>
      </div>
    </div>
  );
};

export default AccountCard; 