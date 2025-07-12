import { 
  authAPI, userAPI, accountAPI, transactionAPI, budgetAPI, goalAPI, 
  investmentAPI, debtAPI, categoryAPI, analyticsAPI, dashboardAPI, 
  monteCarloAPI, exportAPI, financialAnalysisAPI, healthAPI 
} from './src/utils/api.js';
import { validateCommonDTOs, logValidationResult } from './src/utils/schemaValidator.js';

console.log('🧪 Testing API Integration and Schema Validation\n');

// Test data for validation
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

  TransactionUpdateRequest: {
    amount: 150.0,
    description: 'Updated transaction',
    category: 'Food & Dining',
    type: 'deposit',
    transactionDate: new Date().toISOString(),
    accountId: 1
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

// Test API endpoints
const testAPIEndpoints = async () => {
  console.log('📡 Testing API Endpoints...\n');

  const tests = [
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

  for (const test of tests) {
    try {
      console.log(`Testing: ${test.name}...`);
      const result = await test.api(...test.params);
      
      if (result && (result.status === 'SUCCESS' || result.data !== undefined)) {
        console.log(`✅ ${test.name}: PASSED`);
        results.passed++;
      } else {
        console.log(`❌ ${test.name}: FAILED - Invalid response`);
        results.failed++;
        results.errors.push(`${test.name}: Invalid response`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: FAILED - ${error.message}`);
      results.failed++;
      results.errors.push(`${test.name}: ${error.message}`);
    }
  }

  console.log(`\n📊 API Test Results:`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${Math.round((results.passed / (results.passed + results.failed)) * 100)}%`);

  if (results.errors.length > 0) {
    console.log('\n❌ Errors:');
    results.errors.forEach(error => console.log(`  - ${error}`));
  }

  return results;
};

// Test schema validation
const testSchemaValidation = () => {
  console.log('\n🔍 Testing Schema Validation...\n');

  const results = {
    passed: 0,
    failed: 0,
    errors: []
  };

  for (const [schemaName, testData] of Object.entries(testData)) {
    try {
      const validator = validateCommonDTOs[schemaName];
      if (validator) {
        const validation = validator(testData);
        logValidationResult('Schema Test', schemaName, validation, testData);
        
        if (validation.isValid) {
          console.log(`✅ ${schemaName}: PASSED`);
          results.passed++;
        } else {
          console.log(`❌ ${schemaName}: FAILED`);
          results.failed++;
          results.errors.push(`${schemaName}: ${validation.errors.join(', ')}`);
        }
      } else {
        console.log(`⚠️  ${schemaName}: No validator found`);
      }
    } catch (error) {
      console.log(`❌ ${schemaName}: ERROR - ${error.message}`);
      results.failed++;
      results.errors.push(`${schemaName}: ${error.message}`);
    }
  }

  console.log(`\n📊 Schema Validation Results:`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${Math.round((results.passed / (results.passed + results.failed)) * 100)}%`);

  if (results.errors.length > 0) {
    console.log('\n❌ Validation Errors:');
    results.errors.forEach(error => console.log(`  - ${error}`));
  }

  return results;
};

// Test specific TODO items
const testTODOItems = () => {
  console.log('\n🔧 Testing TODO Items...\n');

  const todoTests = [
    {
      name: 'Investment Management - Use investmentAPI instead of accountAPI',
      test: () => {
        // This should use investmentAPI.getInvestments() instead of accountAPI.getInvestments()
        const currentCall = 'accountAPI.getInvestments()';
        const correctCall = 'investmentAPI.getInvestments()';
        console.log(`⚠️  TODO: Replace ${currentCall} with ${correctCall} in InvestmentManagement.jsx`);
        return false;
      }
    },
    {
      name: 'Analytics - Use proper analytics endpoints',
      test: () => {
        // These should use specific analytics endpoints instead of authAPI
        const currentCalls = [
          'authAPI.getAnalytics()',
          'authAPI.getTransactionSummary()',
          'authAPI.getSpendingByCategory()'
        ];
        const correctCalls = [
          'analyticsAPI.getAnalyticsSummary()',
          'transactionAPI.getTransactionSummary()',
          'transactionAPI.getSpendingByCategory()'
        ];
        console.log('⚠️  TODO: Replace analytics calls in Analytics.jsx:');
        currentCalls.forEach((call, index) => {
          console.log(`  - Replace ${call} with ${correctCalls[index]}`);
        });
        return false;
      }
    },
    {
      name: 'AddAccountModal - Add userId field',
      test: () => {
        console.log('⚠️  TODO: Add userId field to AccountDTO in AddAccountModal.jsx');
        console.log('  - Get userId from auth context or pass as prop');
        return false;
      }
    },
    {
      name: 'AddTransactionModal - Map fields correctly',
      test: () => {
        console.log('⚠️  TODO: Map frontend fields to backend TransactionRequest in AddTransactionModal.jsx');
        console.log('  - Ensure type mapping (income/expense -> deposit/withdraw)');
        console.log('  - Map date to transactionDate');
        return false;
      }
    },
    {
      name: 'DebtManagement - Add missing fields',
      test: () => {
        console.log('⚠️  TODO: Add missing fields to DebtDTO in DebtManagement.jsx');
        console.log('  - Add dueDate, startDate, endDate, status, priority, notes');
        return false;
      }
    }
  ];

  let todoCount = 0;
  for (const test of todoTests) {
    console.log(`Testing: ${test.name}...`);
    const result = test.test();
    if (!result) todoCount++;
  }

  console.log(`\n📋 TODO Items Found: ${todoCount}`);
  return todoCount;
};

// Main test runner
const runAllTests = async () => {
  console.log('🚀 Starting Comprehensive API Integration Test Suite\n');
  console.log('=' .repeat(60));

  try {
    // Test API endpoints
    const apiResults = await testAPIEndpoints();
    
    // Test schema validation
    const schemaResults = testSchemaValidation();
    
    // Test TODO items
    const todoCount = testTODOItems();

    // Summary
    console.log('\n' + '=' .repeat(60));
    console.log('📋 FINAL TEST SUMMARY');
    console.log('=' .repeat(60));
    console.log(`API Tests: ${apiResults.passed}/${apiResults.passed + apiResults.failed} passed`);
    console.log(`Schema Validation: ${schemaResults.passed}/${schemaResults.passed + schemaResults.failed} passed`);
    console.log(`TODO Items: ${todoCount} items need attention`);
    
    const totalTests = (apiResults.passed + apiResults.failed) + (schemaResults.passed + schemaResults.failed);
    const totalPassed = apiResults.passed + schemaResults.passed;
    const overallSuccessRate = Math.round((totalPassed / totalTests) * 100);
    
    console.log(`\n📈 Overall Success Rate: ${overallSuccessRate}%`);
    
    if (overallSuccessRate >= 80) {
      console.log('🎉 Excellent! Most tests are passing.');
    } else if (overallSuccessRate >= 60) {
      console.log('⚠️  Good progress, but some issues need attention.');
    } else {
      console.log('❌ Significant issues detected. Review and fix required.');
    }

  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
};

// Run the tests
runAllTests(); 