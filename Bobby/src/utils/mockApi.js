// Mock API with in-memory H2-like database
class MockDatabase {
  constructor() {
    this.users = [
      {
        id: 1,
        username: 'demo',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        phone: '+1 (555) 123-4567',
        dateOfBirth: '1990-01-15',
        address: '123 Main Street',
        city: 'Anytown',
        state: 'CA',
        zipCode: '90210',
        country: 'USA',
        createdAt: '2024-01-01T00:00:00Z'
      }
    ];

    this.accounts = [
      {
        id: 1,
        userId: 1,
        name: 'Main Checking',
        accountNumber: '****1234',
        balance: 5420.50,
        accountType: 'CHECKING',
        color: '#3B82F6',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 2,
        userId: 1,
        name: 'Savings Account',
        accountNumber: '****5678',
        balance: 8500.00,
        accountType: 'SAVINGS',
        color: '#10B981',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 3,
        userId: 1,
        name: 'Investment Portfolio',
        accountNumber: '****9012',
        balance: 15000.00,
        accountType: 'INVESTMENT',
        color: '#F59E0B',
        createdAt: '2024-01-01T00:00:00Z'
      }
    ];

    this.transactions = [
      {
        id: 1,
        accountId: 1,
        type: 'expense',
        amount: -85.50,
        description: 'Grocery Store',
        category: 'Food & Dining',
        createdAt: '2024-01-15T10:30:00Z'
      },
      {
        id: 2,
        accountId: 1,
        type: 'income',
        amount: 4250.00,
        description: 'Salary Deposit',
        category: 'Salary',
        createdAt: '2024-01-14T09:00:00Z'
      },
      {
        id: 3,
        accountId: 1,
        type: 'expense',
        amount: -45.00,
        description: 'Gas Station',
        category: 'Transportation',
        createdAt: '2024-01-13T16:45:00Z'
      },
      {
        id: 4,
        accountId: 2,
        type: 'income',
        amount: 1000.00,
        description: 'Interest Payment',
        category: 'Interest',
        createdAt: '2024-01-12T12:00:00Z'
      }
    ];

    this.budgets = [
      {
        id: 1,
        userId: 1,
        name: 'Monthly Groceries',
        category: 'Food',
        amount: 500,
        spent: 320,
        period: 'monthly',
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      },
      {
        id: 2,
        userId: 1,
        name: 'Entertainment',
        category: 'Entertainment',
        amount: 200,
        spent: 150,
        period: 'monthly',
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      },
      {
        id: 3,
        userId: 1,
        name: 'Transportation',
        category: 'Transport',
        amount: 300,
        spent: 280,
        period: 'monthly',
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      }
    ];

    this.goals = [
      {
        id: 1,
        userId: 1,
        name: 'Emergency Fund',
        description: 'Build 6-month emergency fund',
        targetAmount: 15000,
        currentAmount: 8500,
        type: 'short-term',
        status: 'active',
        deadline: '2024-06-30'
      },
      {
        id: 2,
        userId: 1,
        name: 'Vacation Fund',
        description: 'Save for summer vacation',
        targetAmount: 3000,
        currentAmount: 1200,
        type: 'short-term',
        status: 'active',
        deadline: '2024-07-15'
      }
    ];

    this.investments = [
      {
        id: 1,
        userId: 1,
        name: 'Apple Inc. (AAPL)',
        symbol: 'AAPL',
        type: 'Stocks',
        quantity: 10,
        purchasePrice: 150.00,
        currentPrice: 175.50,
        purchaseDate: '2023-01-15',
        riskLevel: 'medium',
        account: 'Investment Account',
        notes: 'Tech stock investment'
      },
      {
        id: 2,
        userId: 1,
        name: 'Vanguard S&P 500 ETF',
        symbol: 'VOO',
        type: 'ETFs',
        quantity: 25,
        purchasePrice: 350.00,
        currentPrice: 380.25,
        purchaseDate: '2022-06-10',
        riskLevel: 'low',
        account: 'Investment Account',
        notes: 'Index fund for diversification'
      }
    ];

    this.debts = [
      {
        id: 1,
        userId: 1,
        name: 'Credit Card',
        debtType: 'credit_card',
        originalAmount: 5000,
        currentBalance: 3200,
        interestRate: 18.99,
        minimumPayment: 150,
        priority: 'high',
        status: 'active'
      },
      {
        id: 2,
        userId: 1,
        name: 'Student Loan',
        debtType: 'student_loan',
        originalAmount: 25000,
        currentBalance: 22000,
        interestRate: 5.5,
        minimumPayment: 300,
      }
    ];

    this.notifications = [
      {
        id: 1,
        userId: 1,
        title: 'Budget Alert',
        message: 'You\'ve spent 80% of your grocery budget this month.',
        type: 'warning',
        read: false,
        actionUrl: '/budget',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
      },
      {
        id: 2,
        userId: 1,
        title: 'Transaction Completed',
        message: 'Your deposit of $1,000 has been processed successfully.',
        type: 'success',
        read: false,
        actionUrl: '/dashboard',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4 hours ago
      },
      {
        id: 3,
        userId: 1,
        title: 'Goal Milestone',
        message: 'Congratulations! You\'ve reached 50% of your emergency fund goal.',
        type: 'info',
        read: true,
        actionUrl: '/goals',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      },
      {
        id: 4,
        userId: 1,
        title: 'Investment Update',
        message: 'Your Apple Inc. stock has increased by 5% this week.',
        type: 'success',
        read: true,
        actionUrl: '/investments',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
      },
      {
        id: 5,
        userId: 1,
        title: 'Payment Due',
        message: 'Your credit card payment of $150 is due in 3 days.',
        type: 'alert',
        read: false,
        actionUrl: '/debts',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6 hours ago
      }
    ];

    this.analytics = {
      insights: [
        {
          id: 1,
          type: 'savings',
          title: 'Great Savings Rate!',
          description: 'Your savings rate of 27% is above the recommended 20%. Keep it up!',
          icon: '💰',
          color: 'green',
          priority: 'high'
        },
        {
          id: 2,
          type: 'spending',
          title: 'Spending Alert',
          description: 'Your entertainment spending increased by 15% this month. Consider reviewing your budget.',
          icon: '⚠️',
          color: 'yellow',
          priority: 'medium'
        },
        {
          id: 3,
          type: 'investment',
          title: 'Investment Opportunity',
          description: 'Consider increasing your retirement contributions to maximize tax benefits.',
          icon: '📈',
          color: 'blue',
          priority: 'medium'
        }
      ],
      summary: {
        totalBalance: 28920.50,
        monthlyIncome: 5250.00,
        monthlyExpenses: 3200.00,
        savingsRate: 39.0,
        totalInvestments: 15000.00,
        totalDebt: 25200.00
      }
    };
  }

  // Helper methods
  getNextId(collection) {
    return Math.max(...collection.map(item => item.id), 0) + 1;
  }

  findById(collection, id) {
    return collection.find(item => item.id === id);
  }

  findByUserId(collection, userId) {
    return collection.filter(item => item.userId === userId);
  }
}

// Create singleton instance
const db = new MockDatabase();

// Mock API functions
const mockApi = {
  // Authentication
  login: async (credentials) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    // Demo mode accepts any email and password and signs in as the sample user
    const user = db.users.find(u => u.email === credentials.email) || db.users[0];
    if (user) {
      return {
        status: 'SUCCESS',
        message: 'Login successful',
        data: {
          token: 'mock-jwt-token-' + Date.now(),
          user: user
        },
        timestamp: new Date().toISOString()
      };
    } else {
      throw new Error('Invalid credentials');
    }
  },

  register: async (userData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newUser = {
      id: db.getNextId(db.users),
      ...userData,
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    return {
      status: 'SUCCESS',
      message: 'Registration successful',
      data: {
        token: 'mock-jwt-token-' + Date.now(),
        user: newUser
      },
      timestamp: new Date().toISOString()
    };
  },

  getProfile: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      status: 'SUCCESS',
      data: db.users[0],
      timestamp: new Date().toISOString()
    };
  },

  updateProfile: async (profileData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const user = db.users[0];
    if (user) {
      Object.assign(user, profileData);
      return {
        status: 'SUCCESS',
        data: user,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('User not found');
  },

  validateToken: async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      status: 'SUCCESS',
      message: 'Token valid',
      timestamp: new Date().toISOString()
    };
  },

  getUserByUsername: async (username) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      status: 'SUCCESS',
      data: db.users.find(u => u.username === username),
      timestamp: new Date().toISOString()
    };
  },

  deleteUserAccount: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      status: 'SUCCESS',
      message: 'Account deleted successfully',
      timestamp: new Date().toISOString()
    };
  },

  // Accounts
  getAccounts: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.accounts,
      timestamp: new Date().toISOString()
    };
  },

  createAccount: async (accountData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newAccount = {
      id: db.getNextId(db.accounts),
      userId: 1,
      ...accountData,
      createdAt: new Date().toISOString()
    };
    db.accounts.push(newAccount);
    return {
      status: 'SUCCESS',
      data: newAccount,
      timestamp: new Date().toISOString()
    };
  },

  updateAccount: async (accountId, accountData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const account = db.findById(db.accounts, accountId);
    if (account) {
      Object.assign(account, accountData);
      return {
        status: 'SUCCESS',
        data: account,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Account not found');
  },

  deleteAccount: async (accountId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = db.accounts.findIndex(acc => acc.id === accountId);
    if (index !== -1) {
      db.accounts.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Account deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Account not found');
  },

  deposit: async (depositData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const account = db.findById(db.accounts, depositData.accountId);
    if (account) {
      account.balance += depositData.amount;
      const transaction = {
        id: db.getNextId(db.transactions),
        accountId: depositData.accountId,
        type: 'deposit',
        amount: depositData.amount,
        description: depositData.description || 'Deposit',
        category: 'Deposit',
        createdAt: new Date().toISOString()
      };
      db.transactions.push(transaction);
      return {
        status: 'SUCCESS',
        data: { account, transaction },
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Account not found');
  },

  withdraw: async (withdrawData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const account = db.findById(db.accounts, withdrawData.accountId);
    if (account && account.balance >= withdrawData.amount) {
      account.balance -= withdrawData.amount;
      const transaction = {
        id: db.getNextId(db.transactions),
        accountId: withdrawData.accountId,
        type: 'withdraw',
        amount: -withdrawData.amount,
        description: withdrawData.description || 'Withdrawal',
        category: 'Withdrawal',
        createdAt: new Date().toISOString()
      };
      db.transactions.push(transaction);
      return {
        status: 'SUCCESS',
        data: { account, transaction },
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Insufficient funds or account not found');
  },

  transfer: async (transferData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const fromAccount = db.findById(db.accounts, transferData.fromAccountId);
    const toAccount = db.findById(db.accounts, transferData.toAccountId);
    
    if (fromAccount && toAccount && fromAccount.balance >= transferData.amount) {
      fromAccount.balance -= transferData.amount;
      toAccount.balance += transferData.amount;
      
      const transaction = {
        id: db.getNextId(db.transactions),
        accountId: transferData.fromAccountId,
        type: 'transfer',
        amount: -transferData.amount,
        description: transferData.description || 'Transfer',
        category: 'Transfer',
        createdAt: new Date().toISOString()
      };
      db.transactions.push(transaction);
      
      return {
        status: 'SUCCESS',
        data: { fromAccount, toAccount, transaction },
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Transfer failed');
  },

  // Transactions
  getTransactions: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      timestamp: new Date().toISOString()
    };
  },

  createTransaction: async (transactionData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newTransaction = {
      id: db.getNextId(db.transactions),
      ...transactionData,
      createdAt: new Date().toISOString()
    };
    db.transactions.push(newTransaction);
    return {
      status: 'SUCCESS',
      data: newTransaction,
      timestamp: new Date().toISOString()
    };
  },

  getTransactionSummary: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const totalIncome = db.transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = db.transactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    return {
      status: 'SUCCESS',
      data: {
        totalIncome,
        totalExpenses,
        netAmount: totalIncome - totalExpenses,
        transactionCount: db.transactions.length
      },
      timestamp: new Date().toISOString()
    };
  },

  getSpendingByCategory: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const spending = {};
    db.transactions
      .filter(t => t.amount < 0)
      .forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + Math.abs(t.amount);
      });
    
    return {
      status: 'SUCCESS',
      data: spending,
      timestamp: new Date().toISOString()
    };
  },

  // Budgets
  getBudgets: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.budgets,
      timestamp: new Date().toISOString()
    };
  },

  createBudget: async (budgetData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newBudget = {
      id: db.getNextId(db.budgets),
      userId: 1,
      spent: 0,
      ...budgetData,
      createdAt: new Date().toISOString()
    };
    db.budgets.push(newBudget);
    return {
      status: 'SUCCESS',
      data: newBudget,
      timestamp: new Date().toISOString()
    };
  },

  updateBudget: async (budgetId, budgetData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const budget = db.findById(db.budgets, budgetId);
    if (budget) {
      Object.assign(budget, budgetData);
      return {
        status: 'SUCCESS',
        data: budget,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Budget not found');
  },

  deleteBudget: async (budgetId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = db.budgets.findIndex(b => b.id === budgetId);
    if (index !== -1) {
      db.budgets.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Budget deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Budget not found');
  },

  // Goals
  getGoals: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.goals,
      timestamp: new Date().toISOString()
    };
  },

  createGoal: async (goalData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newGoal = {
      id: db.getNextId(db.goals),
      userId: 1,
      currentAmount: 0,
      ...goalData,
      createdAt: new Date().toISOString()
    };
    db.goals.push(newGoal);
    return {
      status: 'SUCCESS',
      data: newGoal,
      timestamp: new Date().toISOString()
    };
  },

  updateGoal: async (goalId, goalData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const goal = db.findById(db.goals, goalId);
    if (goal) {
      Object.assign(goal, goalData);
      return {
        status: 'SUCCESS',
        data: goal,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Goal not found');
  },

  deleteGoal: async (goalId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = db.goals.findIndex(g => g.id === goalId);
    if (index !== -1) {
      db.goals.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Goal deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Goal not found');
  },

  // Investments
  getInvestments: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.investments,
      timestamp: new Date().toISOString()
    };
  },

  createInvestment: async (investmentData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newInvestment = {
      id: db.getNextId(db.investments),
      userId: 1,
      ...investmentData,
      createdAt: new Date().toISOString()
    };
    db.investments.push(newInvestment);
    return {
      status: 'SUCCESS',
      data: newInvestment,
      timestamp: new Date().toISOString()
    };
  },

  updateInvestment: async (investmentId, investmentData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const investment = db.findById(db.investments, investmentId);
    if (investment) {
      Object.assign(investment, investmentData);
      return {
        status: 'SUCCESS',
        data: investment,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Investment not found');
  },

  deleteInvestment: async (investmentId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = db.investments.findIndex(i => i.id === investmentId);
    if (index !== -1) {
      db.investments.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Investment deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Investment not found');
  },

  // Debts
  getDebts: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.debts,
      timestamp: new Date().toISOString()
    };
  },

  createDebt: async (debtData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newDebt = {
      id: db.getNextId(db.debts),
      userId: 1,
      ...debtData,
      createdAt: new Date().toISOString()
    };
    db.debts.push(newDebt);
    return {
      status: 'SUCCESS',
      data: newDebt,
      timestamp: new Date().toISOString()
    };
  },

  updateDebt: async (debtId, debtData) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const debt = db.findById(db.debts, debtId);
    if (debt) {
      Object.assign(debt, debtData);
      return {
        status: 'SUCCESS',
        data: debt,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Debt not found');
  },

  deleteDebt: async (debtId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const index = db.debts.findIndex(d => d.id === debtId);
    if (index !== -1) {
      db.debts.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Debt deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Debt not found');
  },

  // Analytics
  getAnalytics: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      status: 'SUCCESS',
      data: db.analytics,
      timestamp: new Date().toISOString()
    };
  },

  getDashboardSummary: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      status: 'SUCCESS',
      data: db.analytics.summary,
      timestamp: new Date().toISOString()
    };
  },

  // Notifications
  getNotifications: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      status: 'SUCCESS',
      data: db.notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      timestamp: new Date().toISOString()
    };
  },

  markNotificationAsRead: async (notificationId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const notification = db.findById(db.notifications, notificationId);
    if (notification) {
      notification.read = true;
      return {
        status: 'SUCCESS',
        data: notification,
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Notification not found');
  },

  markAllNotificationsAsRead: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    db.notifications.forEach(notification => {
      notification.read = true;
    });
    return {
      status: 'SUCCESS',
      message: 'All notifications marked as read',
      timestamp: new Date().toISOString()
    };
  },

  deleteNotification: async (notificationId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const index = db.notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      db.notifications.splice(index, 1);
      return {
        status: 'SUCCESS',
        message: 'Notification deleted',
        timestamp: new Date().toISOString()
      };
    }
    throw new Error('Notification not found');
  },

  createNotification: async (notificationData) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const newNotification = {
      id: db.getNextId(db.notifications),
      userId: 1,
      ...notificationData,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.push(newNotification);
    return {
      status: 'SUCCESS',
      data: newNotification,
      timestamp: new Date().toISOString()
    };
  },

  // Health check
  getHealth: async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      status: 'SUCCESS',
      data: { status: 'UP', timestamp: new Date().toISOString() },
      timestamp: new Date().toISOString()
    };
  },

  // AI Chat methods for compatibility
  chat: async (message) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      status: 'SUCCESS',
      data: {
        response: `I'm a mock AI assistant. For real CFP advice, please use the Chat feature which connects to Groq AI. Your message was: "${message}"`
      },
      timestamp: new Date().toISOString()
    };
  },

  getChatStatus: async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      status: 'SUCCESS',
      data: { status: 'available' },
      timestamp: new Date().toISOString()
    };
  },

  sendChatMessage: async (message) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      status: 'SUCCESS',
      data: {
        message: `Mock response: ${message}`,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };
  }
};

export default mockApi; 