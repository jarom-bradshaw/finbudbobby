import fetch from 'node-fetch';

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
  const responseText = await response.text();
  console.log(`Response Status: ${response.status}`);
  console.log(`Response Headers:`, Object.fromEntries(response.headers.entries()));
  console.log(`Response Body:`, responseText);
  
  if (!response.ok) {
    throw new Error(`${response.status}: ${responseText}`);
  }
  
  try {
    return JSON.parse(responseText);
  } catch (e) {
    console.log('Response is not JSON, returning as text');
    return { data: responseText };
  }
};

// Test function wrapper
const runTest = async (testName, testFunction) => {
  console.log(`\n🧪 Testing: ${testName}`);
  console.log('=' .repeat(50));
  try {
    const result = await testFunction();
    console.log(`✅ ${testName}: SUCCESS`);
    console.log('Result:', JSON.stringify(result, null, 2));
    return true;
  } catch (error) {
    console.log(`❌ ${testName}: FAILED`);
    console.log('Error:', error.message);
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

// Test 2: Create Goal
const testCreateGoal = async () => {
  const now = new Date();
  const goalData = {
    userId: 8,
    name: "Test Goal",
    description: "A test financial goal",
    targetAmount: 5000.00,
    currentAmount: 1000.00,
    type: "short-term",
    status: "active",
    deadline: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
  
  console.log('Goal data being sent:', JSON.stringify(goalData, null, 2));
  
  const response = await fetch(`${API_BASE_URL}/goals`, {
    method: 'POST',
    headers: createHeaders(),
    body: JSON.stringify(goalData),
  });
  return handleResponse(response);
};

// Test 3: Create Budget
const testCreateBudget = async () => {
  const now = new Date();
  const budgetData = {
    userId: 8,
    name: "Test Budget",
    category: "FOOD",
    amount: 500.00,
    period: "monthly",
    description: "A test monthly budget",
    spent: 0,
    startDate: now.toISOString(),
    endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  };
  
  console.log('Budget data being sent:', JSON.stringify(budgetData, null, 2));
  
  const response = await fetch(`${API_BASE_URL}/budgets`, {
    method: 'POST',
    headers: createHeaders(),
    body: JSON.stringify(budgetData),
  });
  return handleResponse(response);
};

// Test 4: Deposit Transaction
const testDeposit = async () => {
  const now = new Date();
  const depositData = {
    accountId: 1,
    amount: 100.00,
    description: "Test deposit",
    type: "deposit",
    createdAt: now.toISOString()
  };
  
  console.log('Deposit data being sent:', JSON.stringify(depositData, null, 2));
  
  const response = await fetch(`${API_BASE_URL}/transactions/deposit`, {
    method: 'POST',
    headers: createHeaders(),
    body: JSON.stringify(depositData),
  });
  return handleResponse(response);
};

// Test 5: Withdraw Transaction
const testWithdraw = async () => {
  const now = new Date();
  const withdrawData = {
    accountId: 1,
    amount: 50.00,
    description: "Test withdrawal",
    type: "withdraw",
    createdAt: now.toISOString()
  };
  
  console.log('Withdraw data being sent:', JSON.stringify(withdrawData, null, 2));
  
  const response = await fetch(`${API_BASE_URL}/transactions/withdraw`, {
    method: 'POST',
    headers: createHeaders(),
    body: JSON.stringify(withdrawData),
  });
  return handleResponse(response);
};

// Main test runner
const runSpecificTests = async () => {
  console.log('🚀 Starting Focused API Test for Failing Endpoints');
  console.log('=' .repeat(60));
  
  const tests = [
    { name: 'Login', fn: testLogin },
    { name: 'Create Goal', fn: testCreateGoal },
    { name: 'Create Budget', fn: testCreateBudget },
    { name: 'Deposit Transaction', fn: testDeposit },
    { name: 'Withdraw Transaction', fn: testWithdraw },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const success = await runTest(test.name, test.fn);
    if (success) passed++;
    else failed++;
  }

  // Print summary
  console.log('\n' + '=' .repeat(60));
  console.log('📊 FOCUSED TEST SUMMARY');
  console.log('=' .repeat(60));
  console.log(`Total Tests: ${tests.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / tests.length) * 100)}%`);

  return { passed, failed, total: tests.length };
};

// Run the tests
runSpecificTests().catch(console.error); 