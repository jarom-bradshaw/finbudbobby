import fetch from 'node-fetch';
import fs from 'fs';

// API configuration
const API_BASE_URL = 'http://localhost:8080/api';

// Test credentials
const TEST_CREDENTIALS = {
  email: 'wife@example.com',
  password: 'wife123'
};

let authToken = null;

// Helper function to create headers
const createHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (includeAuth && authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  return headers;
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`${response.status}: ${errorData.message || response.statusText}`);
  }
  return response.json();
};

// Test results storage
const testResults = {};

// Test function wrapper
const runTest = async (testName, testFunction) => {
  console.log(`\n🧪 Testing: ${testName}`);
  try {
    const result = await testFunction();
    testResults[testName] = {
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    };
    console.log(`✅ ${testName}: SUCCESS`);
    return true;
  } catch (error) {
    testResults[testName] = {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
    console.log(`❌ ${testName}: FAILED - ${error.message}`);
    return false;
  }
};

// Test 1: Login
const testLogin = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: createHeaders(false),
    body: JSON.stringify(TEST_CREDENTIALS),
  });
  const result = await handleResponse(response);
  
  if (result.data && result.data.token) {
    authToken = result.data.token;
    console.log(`🔑 Token received: ${authToken.substring(0, 20)}...`);
  }
  
  return result;
};

// Test 2: Profile
const testProfile = async () => {
  const response = await fetch(`${API_BASE_URL}/users/profile`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 3: Accounts GET
const testAccountsGet = async () => {
  const response = await fetch(`${API_BASE_URL}/accounts`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 4: Accounts POST (Create)
const testAccountsPost = async () => {
  const accountData = {
    name: "Test Account",
    accountType: "CHECKING",
    accountNumber: "1234567890",
    balance: 1000.00,
    userId: 8
  };
  
  const response = await fetch(`${API_BASE_URL}/accounts`, {
    method: 'POST',
    headers: createHeaders(),
    body: JSON.stringify(accountData),
  });
  return handleResponse(response);
};

// Test 5: Transactions GET
const testTransactionsGet = async () => {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 6: Transaction Summary
const testTransactionSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/transactions/summary`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 7: Spending by Category
const testSpendingByCategory = async () => {
  const response = await fetch(`${API_BASE_URL}/transactions/spending`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 8: Dashboard
const testDashboard = async () => {
  const response = await fetch(`${API_BASE_URL}/dashboard`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 9: Dashboard Summary
const testDashboardSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/dashboard/summary`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 10: Goals
const testGoals = async () => {
  const response = await fetch(`${API_BASE_URL}/goals`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 11: Goal Summary
const testGoalSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/goals/summary`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 12: Budgets
const testBudgets = async () => {
  const response = await fetch(`${API_BASE_URL}/budgets`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 13: Budget Summary
const testBudgetSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/budgets/summary`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 14: Analytics Summary
const testAnalyticsSummary = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/summary`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 15: Transaction Analytics
const testTransactionAnalytics = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/transactions`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 16: Spending Analytics
const testSpendingAnalytics = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/spending`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 17: Account Analytics
const testAccountAnalytics = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics/accounts`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 18: Health Check
const testHealth = async () => {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: createHeaders(false),
  });
  return handleResponse(response);
};

// Test 19: AI Chat Status
const testChatStatus = async () => {
  const response = await fetch(`${API_BASE_URL}/ai-chat/status`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Test 20: Token Validation
const testTokenValidation = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/validate`, {
    method: 'GET',
    headers: createHeaders(),
  });
  return handleResponse(response);
};

// Main test runner
const runAllTests = async () => {
  console.log('🚀 Starting Comprehensive API Test Suite');
  console.log('=' .repeat(50));
  
  const tests = [
    { name: 'Login', fn: testLogin },
    { name: 'Profile', fn: testProfile },
    { name: 'Accounts GET', fn: testAccountsGet },
    { name: 'Accounts POST', fn: testAccountsPost },
    { name: 'Transactions GET', fn: testTransactionsGet },
    { name: 'Transaction Summary', fn: testTransactionSummary },
    { name: 'Spending by Category', fn: testSpendingByCategory },
    { name: 'Dashboard', fn: testDashboard },
    { name: 'Dashboard Summary', fn: testDashboardSummary },
    { name: 'Goals', fn: testGoals },
    { name: 'Goal Summary', fn: testGoalSummary },
    { name: 'Budgets', fn: testBudgets },
    { name: 'Budget Summary', fn: testBudgetSummary },
    { name: 'Analytics Summary', fn: testAnalyticsSummary },
    { name: 'Transaction Analytics', fn: testTransactionAnalytics },
    { name: 'Spending Analytics', fn: testSpendingAnalytics },
    { name: 'Account Analytics', fn: testAccountAnalytics },
    { name: 'Health Check', fn: testHealth },
    { name: 'AI Chat Status', fn: testChatStatus },
    { name: 'Token Validation', fn: testTokenValidation },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const success = await runTest(test.name, test.fn);
    if (success) passed++;
    else failed++;
  }

  // Print summary
  console.log('\n' + '=' .repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('=' .repeat(50));
  console.log(`Total Tests: ${tests.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / tests.length) * 100)}%`);

  // Print detailed results
  console.log('\n📋 DETAILED RESULTS');
  console.log('=' .repeat(50));
  
  Object.entries(testResults).forEach(([testName, result]) => {
    const status = result.success ? '✅' : '❌';
    const timestamp = new Date(result.timestamp).toLocaleString();
    console.log(`${status} ${testName} (${timestamp})`);
    
    if (!result.success) {
      console.log(`   Error: ${result.error}`);
    }
  });

  // Save results to file
  const resultsFile = 'api-test-results.json';
  fs.writeFileSync(resultsFile, JSON.stringify(testResults, null, 2));
  console.log(`\n💾 Results saved to: ${resultsFile}`);

  return { passed, failed, total: tests.length };
};

// Run the tests
runAllTests().catch(console.error); 