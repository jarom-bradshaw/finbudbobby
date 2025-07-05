const TransactionList = ({ transactions }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500">
        No recent transactions
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'deposit':
        return 'text-green-600';
      case 'withdraw':
        return 'text-red-600';
      case 'transfer':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTransactionSign = (type) => {
    switch (type) {
      case 'deposit':
        return '+';
      case 'withdraw':
        return '-';
      case 'transfer':
        return '~';
      default:
        return '';
    }
  };

  return (
    <div className="overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h4 className="text-sm font-medium text-gray-900">Recent Activity</h4>
      </div>
      <ul className="divide-y divide-gray-200">
        {transactions.map((transaction) => (
          <li key={transaction.id} className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {transaction.description || `${transaction.type} transaction`}
                </p>
                <p className="text-sm text-gray-500">
                  {formatDate(transaction.createdAt)}
                </p>
              </div>
              <div className="flex items-center">
                <span className={`text-sm font-medium ${getTransactionColor(transaction.type)}`}>
                  {getTransactionSign(transaction.type)}${transaction.amount?.toLocaleString()}
                </span>
                <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                  {transaction.type}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {transactions.length >= 10 && (
        <div className="px-6 py-3 bg-gray-50 text-center">
          <span className="text-sm text-gray-500">Showing last 10 transactions</span>
        </div>
      )}
    </div>
  );
};

export default TransactionList; 