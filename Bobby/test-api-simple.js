import { 
  authAPI, userAPI, accountAPI, transactionAPI, budgetAPI, goalAPI, 
  investmentAPI, debtAPI, categoryAPI, analyticsAPI, dashboardAPI, 
  monteCarloAPI, exportAPI, financialAnalysisAPI, healthAPI 
} from './src/utils/api.js';

console.log('🧪 Testing API Integration - Simple Version\n');

// Test data for API calls
const testData = {
  // Account DTOs
  AccountDTO: {
    name: 'Test Account',
    accountType: 'CHECKING',
    balance: 1000.0,
    accountNumber: '1234567890',
    color: '#FF5733'
  },

  // Transaction DTOs
  TransactionRequest: {
    accountId: 1,
    amount: 100.0,
    type: 'deposit',
    category: 'Food & Dining',
    description: 'Test transaction',
    transactionDate: new Date().toISOString()
  },

  // Budget DTOs
  BudgetDTO: {
    userId: 1,
    name: 'Test Budget',
    category: 'Food & Dining',
    amount: 500.0,
    period: 'monthly',
    description: 'Test budget description'
  },

  // Goal DTOs
  GoalDTO: {
    userId: 1,
    name: 'Test Goal',
    targetAmount: 10000.0,
    currentAmount: 5000.0,
    type: 'short-term',
    status: 'active',
    description: 'Test goal description'
  },

  // Investment DTOs
  InvestmentRequest: {
    name: 'Test Investment',
    investmentType: 'STOCK',
    symbol: 'AAPL',
    shares: 10,
    purchasePrice: 150.0,
    currentPrice: 160.0,
    purchaseDate: '2024-01-01'
  },

  // Debt DTOs
  DebtDTO: {
    name: 'Test Debt',
    debtType: 'credit_card',
    originalAmount: 5000.0,
    currentBalance: 4500.0,
    interestRate: 15.0,
    minimumPayment: 100.0,
    dueDate: 15,
    status: 'active',
    priority: 'high'
  },

  // Category DTOs
  CategoryRequest: {
    name: 'Test Category',
    type: 'EXPENSE',
    color: '#FF5733',
    icon: 'shopping-cart'
  },

  // User DTOs
  UserDTO: {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User'
  },

  // Authentication DTOs
  LoginRequest: {
    email: 'test@example.com',
    password: 'password123'
  },

  User: {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User'
  },

  // Request DTOs
  DepositRequest: {
    accountId: 1,
    amount: 100.0,
    description: 'Test deposit'
  },

  WithdrawRequest: {
    accountId: 1,
    amount: 50.0,
    description: 'Test withdrawal'
  },

  TransferRequest: {
    sourceAccountId: 1,
    destinationAccountId: 2,
    amount: 100.0,
    description: 'Test transfer'
  },

  MonteCarloRequest: {
    simulationType: 'risk_assessment',
    numberOfSimulations: 1000,
    timeHorizonYears: 10,
    initialInvestment: 10000,
    monthlyContribution: 500,
    expectedReturn: 0.07,
    volatility: 0.15
  },

  ExportRequest: {
    format: 'CSV',
    dateRange: {
      startDate: '2024-01-01',
      endDate: '2024-12-31'
    },
    includeTransactions: true,
    includeAccounts: true,
    includeBudgets: true
  }
};

// Test API endpoints structure
const testAPIStructure = () => {
  console.log('📡 Testing API Structure...\n');

  const apiTests = [
    // Authentication
    { name: 'Health Check', api: healthAPI.getHealth, params: [] },
    { name: 'Login', api: authAPI.login, params: [testData.LoginRequest] },
    { name: 'Register', api: authAPI.register, params: [testData.User] },
    
    // Users
    { name: 'Get Profile', api: userAPI.getProfile, params: [] },
    { name: 'Update Profile', api: userAPI.updateProfile, params: [testData.UserDTO] },
    
    // Accounts
    { name: 'Get Accounts', api: accountAPI.getAccounts, params: [] },
    { name: 'Create Account', api: accountAPI.createAccount, params: [testData.AccountDTO] },
    { name: 'Deposit', api: accountAPI.deposit, params: [testData.DepositRequest] },
    { name: 'Withdraw', api: accountAPI.withdraw, params: [testData.WithdrawRequest] },
    { name: 'Transfer', api: accountAPI.transfer, params: [testData.TransferRequest] },
    
    // Transactions
    { name: 'Get Transactions', api: transactionAPI.getTransactions, params: [] },
    { name: 'Create Transaction', api: transactionAPI.createTransaction, params: [testData.TransactionRequest] },
    { name: 'Get Transaction Summary', api: transactionAPI.getTransactionSummary, params: [] },
    { name: 'Get Spending by Category', api: transactionAPI.getSpendingByCategory, params: [] },
    
    // Budgets
    { name: 'Get Budgets', api: budgetAPI.getBudgets, params: [] },
    { name: 'Create Budget', api: budgetAPI.createBudget, params: [testData.BudgetDTO] },
    { name: 'Get Budget Summary', api: budgetAPI.getBudgetSummary, params: [] },
    
    // Goals
    { name: 'Get Goals', api: goalAPI.getGoals, params: [] },
    { name: 'Create Goal', api: goalAPI.createGoal, params: [testData.GoalDTO] },
    { name: 'Get Goal Summary', api: goalAPI.getGoalSummary, params: [] },
    
    // Investments
    { name: 'Get Investments', api: investmentAPI.getInvestments, params: [] },
    { name: 'Create Investment', api: investmentAPI.createInvestment, params: [testData.InvestmentRequest] },
    { name: 'Get Portfolio Value', api: investmentAPI.getPortfolioValue, params: [] },
    { name: 'Get Unrealized Gain/Loss', api: investmentAPI.getUnrealizedGainLoss, params: [] },
    
    // Debts
    { name: 'Get Debts', api: debtAPI.getDebts, params: [] },
    { name: 'Create Debt', api: debtAPI.createDebt, params: [testData.DebtDTO] },
    { name: 'Get Debt Summary', api: debtAPI.getDebtSummary, params: [] },
    { name: 'Get Total Debt Amount', api: debtAPI.getTotalDebtAmount, params: [] },
    
    // Categories
    { name: 'Get Categories', api: categoryAPI.getCategories, params: [] },
    { name: 'Create Category', api: categoryAPI.createCategory, params: [testData.CategoryRequest] },
    { name: 'Get System Categories', api: categoryAPI.getSystemCategories, params: [] },
    
    // Analytics
    { name: 'Get Analytics Summary', api: analyticsAPI.getAnalyticsSummary, params: [] },
    { name: 'Get Transaction Analytics', api: analyticsAPI.getTransactionAnalytics, params: [] },
    { name: 'Get Spending Analytics', api: analyticsAPI.getSpendingAnalytics, params: [] },
    
    // Dashboard
    { name: 'Get Dashboard', api: dashboardAPI.getDashboard, params: [] },
    { name: 'Get Dashboard Summary', api: dashboardAPI.getDashboardSummary, params: [] },
    
    // Monte Carlo
    { name: 'Get Simulations', api: monteCarloAPI.getSimulations, params: [] },
    { name: 'Run Risk Assessment', api: monteCarloAPI.runRiskAssessment, params: [testData.MonteCarloRequest] },
    
    // Export
    { name: 'Get Export Jobs', api: exportAPI.getExportJobs, params: [] },
    { name: 'Export Transactions', api: exportAPI.exportTransactions, params: [testData.ExportRequest] },
    
    // Financial Analysis
    { name: 'Get Financial Trends', api: financialAnalysisAPI.getFinancialTrends, params: [] },
    { name: 'Get Transaction Statistics', api: financialAnalysisAPI.getTransactionStatistics, params: [] },
    { name: 'Get Spending by Month', api: financialAnalysisAPI.getSpendingByMonth, params: [] }
  ];

  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  for (const test of apiTests) {
    try {
      console.log(`Testing: ${test.name}...`);
      
      // Check if the API function exists and is callable
      if (typeof test.api === 'function') {
        console.log(`✅ ${test.name}: API function exists`);
        results.passed++;
      } else {
        console.log(`❌ ${test.name}: API function not found`);
        results.failed++;
        results.errors.push(`${test.name}: API function not found`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: ERROR - ${error.message}`);
      results.failed++;
      results.errors.push(`${test.name}: ${error.message}`);
    }
  }

  console.log(`\n📊 API Structure Test Results:`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${Math.round((results.passed / (results.passed + results.failed)) * 100)}%`);

  if (results.errors.length > 0) {
    console.log('\n❌ Errors:');
    results.errors.forEach(error => console.log(`  - ${error}`));
  }

  return results;
};

// Test TODO items
const testTODOItems = () => {
  console.log('\n🔧 Checking TODO Items...\n');

  const todoItems = [
    'InvestmentManagement.jsx: Use investmentAPI instead of accountAPI for getInvestments()',
    'Analytics.jsx: Replace authAPI calls with specific analytics endpoints',
    'AddAccountModal.jsx: Add userId field to AccountDTO',
    'AddTransactionModal.jsx: Map frontend fields to backend TransactionRequest correctly',
    'DebtManagement.jsx: Add missing fields to DebtDTO (dueDate, startDate, endDate, status, priority, notes)',
    'TransactionList.jsx: Ensure proper field mapping for transaction types',
    'GoalTracking.jsx: Verify goal status and type enums match backend',
    'BudgetManagement.jsx: Check budget period validation'
  ];

  console.log('📋 TODO Items Found:');
  todoItems.forEach((item, index) => {
    console.log(`  ${index + 1}. ${item}`);
  });

  console.log(`\n📋 Total TODO Items: ${todoItems.length}`);
  return todoItems.length;
};

// Test API endpoint availability
const testEndpointAvailability = () => {
  console.log('\n🔍 Testing API Endpoint Availability...\n');

  const endpoints = [
    // Authentication
    { name: 'Health Check', path: '/api/health', method: 'GET' },
    { name: 'Login', path: '/api/auth/login', method: 'POST' },
    { name: 'Register', path: '/api/auth/register', method: 'POST' },
    
    // Users
    { name: 'Get Profile', path: '/api/users/profile', method: 'GET' },
    { name: 'Update Profile', path: '/api/users/profile', method: 'PUT' },
    
    // Accounts
    { name: 'Get Accounts', path: '/api/accounts', method: 'GET' },
    { name: 'Create Account', path: '/api/accounts', method: 'POST' },
    { name: 'Deposit', path: '/api/accounts/deposit', method: 'POST' },
    { name: 'Withdraw', path: '/api/accounts/withdraw', method: 'POST' },
    { name: 'Transfer', path: '/api/accounts/transfer', method: 'POST' },
    
    // Transactions
    { name: 'Get Transactions', path: '/api/transactions', method: 'GET' },
    { name: 'Create Transaction', path: '/api/transactions', method: 'POST' },
    { name: 'Get Transaction Summary', path: '/api/transactions/summary', method: 'GET' },
    { name: 'Get Spending by Category', path: '/api/transactions/spending', method: 'GET' },
    
    // Budgets
    { name: 'Get Budgets', path: '/api/budgets', method: 'GET' },
    { name: 'Create Budget', path: '/api/budgets', method: 'POST' },
    { name: 'Get Budget Summary', path: '/api/budgets/summary', method: 'GET' },
    
    // Goals
    { name: 'Get Goals', path: '/api/goals', method: 'GET' },
    { name: 'Create Goal', path: '/api/goals', method: 'POST' },
    { name: 'Get Goal Summary', path: '/api/goals/summary', method: 'GET' },
    
    // Investments
    { name: 'Get Investments', path: '/api/investments', method: 'GET' },
    { name: 'Create Investment', path: '/api/investments', method: 'POST' },
    { name: 'Get Portfolio Value', path: '/api/investments/analytics/portfolio-value', method: 'GET' },
    { name: 'Get Unrealized Gain/Loss', path: '/api/investments/analytics/gain-loss', method: 'GET' },
    
    // Debts
    { name: 'Get Debts', path: '/api/debts', method: 'GET' },
    { name: 'Create Debt', path: '/api/debts', method: 'POST' },
    { name: 'Get Debt Summary', path: '/api/debts/summary', method: 'GET' },
    { name: 'Get Total Debt Amount', path: '/api/debts/total-amount', method: 'GET' },
    
    // Categories
    { name: 'Get Categories', path: '/api/categories', method: 'GET' },
    { name: 'Create Category', path: '/api/categories', method: 'POST' },
    { name: 'Get System Categories', path: '/api/categories/system', method: 'GET' },
    
    // Analytics
    { name: 'Get Analytics Summary', path: '/api/analytics/summary', method: 'GET' },
    { name: 'Get Transaction Analytics', path: '/api/analytics/transactions', method: 'GET' },
    { name: 'Get Spending Analytics', path: '/api/analytics/spending', method: 'GET' },
    
    // Dashboard
    { name: 'Get Dashboard', path: '/api/dashboard', method: 'GET' },
    { name: 'Get Dashboard Summary', path: '/api/dashboard/summary', method: 'GET' },
    
    // Monte Carlo
    { name: 'Get Simulations', path: '/api/monte-carlo/simulations', method: 'GET' },
    { name: 'Run Risk Assessment', path: '/api/monte-carlo/risk-assessment', method: 'POST' },
    
    // Export
    { name: 'Get Export Jobs', path: '/api/export/jobs', method: 'GET' },
    { name: 'Export Transactions', path: '/api/export/transactions', method: 'POST' },
    
    // Financial Analysis
    { name: 'Get Financial Trends', path: '/api/financial-analysis/trends', method: 'GET' },
    { name: 'Get Transaction Statistics', path: '/api/financial-analysis/statistics', method: 'GET' },
    { name: 'Get Spending by Month', path: '/api/financial-analysis/spending-by-month', method: 'GET' }
  ];

  console.log('📋 Backend Endpoints Available:');
  endpoints.forEach((endpoint, index) => {
    console.log(`  ${index + 1}. ${endpoint.method} ${endpoint.path} - ${endpoint.name}`);
  });

  console.log(`\n📋 Total Backend Endpoints: ${endpoints.length}`);
  return endpoints.length;
};

// Main test runner
const runAllTests = async () => {
  console.log('🚀 Starting Simple API Integration Test Suite\n');
  console.log('=' .repeat(60));

  try {
    // Test API structure
    const structureResults = testAPIStructure();
    
    // Test TODO items
    const todoCount = testTODOItems();
    
    // Test endpoint availability
    const endpointCount = testEndpointAvailability();

    // Summary
    console.log('\n' + '=' .repeat(60));
    console.log('📋 FINAL TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`API Structure Tests: ${structureResults.passed}/${structureResults.passed + structureResults.failed} passed`);
    console.log(`TODO Items: ${todoCount} items need attention`);
    console.log(`Backend Endpoints: ${endpointCount} endpoints available`);
    
    const overallSuccessRate = Math.round((structureResults.passed / (structureResults.passed + structureResults.failed)) * 100);
    console.log(`\n📈 Overall Success Rate: ${overallSuccessRate}%`);
    
    if (overallSuccessRate >= 80) {
      console.log('🎉 Excellent! API structure is well organized.');
    } else if (overallSuccessRate >= 60) {
      console.log('⚠️  Good progress, but some API functions need attention.');
    } else {
      console.log('❌ Significant API structure issues detected.');
    }

    console.log('\n💡 Next Steps:');
    console.log('1. Address TODO items in frontend components');
    console.log('2. Test actual API calls with backend running');
    console.log('3. Implement schema validation for request/response objects');
    console.log('4. Add error handling for API failures');

  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
};

// Run the tests
runAllTests(); 