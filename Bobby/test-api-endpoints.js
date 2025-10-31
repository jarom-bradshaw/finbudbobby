// Test script to verify backend API endpoints
const API_BASE_URL = 'http://localhost:8080/api';

const uniqueId = Math.floor(Math.random() * 100000);
const TEST_USER = {
  username: 'testuser_' + uniqueId,
  email: 'testuser_' + uniqueId + '@example.com',
  password: 'Password123!',
  firstName: 'Test',
  lastName: 'User'
};

async function testEndpoint(method, endpoint, data = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    if (data) {
      options.body = JSON.stringify(data);
    }
    
    console.log(`Testing ${method} ${endpoint}...`);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    
    if (response.ok) {
      const result = await response.json();
      console.log(`✅ SUCCESS: ${method} ${endpoint}`);
      console.log('Response:', result);
      return result;
    } else {
      const error = await response.text();
      console.log(`❌ ERROR: ${method} ${endpoint} - Status: ${response.status}`);
      console.log('Error:', error);
      return null;
    }
  } catch (error) {
    console.log(`❌ EXCEPTION: ${method} ${endpoint}`);
    console.log('Error:', error.message);
    return null;
  }
  console.log('---');
}

let authToken = null;

async function runTests() {
  console.log('Testing Backend API Endpoints\n');
  
  // Test registration
  await testEndpoint('POST', '/auth/register', TEST_USER);
  
  // Test login (with email)
  const loginResult = await testEndpoint('POST', '/auth/login', {
    email: TEST_USER.email,
    password: TEST_USER.password
  });
  if (loginResult && loginResult.token) {
    authToken = loginResult.token;
    console.log('Received JWT token:', authToken);
  }

  // Helper for authenticated requests
  async function testAuthEndpoint(method, endpoint, data = null) {
    try {
      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
      };
      if (data) options.body = JSON.stringify(data);
      console.log(`Testing ${method} ${endpoint} (auth)...`);
      const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
      if (response.ok) {
        const result = await response.json();
        console.log(`✅ SUCCESS: ${method} ${endpoint}`);
        console.log('Response:', result);
      } else {
        const error = await response.text();
        console.log(`❌ ERROR: ${method} ${endpoint} - Status: ${response.status}`);
        console.log('Error:', error);
      }
    } catch (error) {
      console.log(`❌ EXCEPTION: ${method} ${endpoint}`);
      console.log('Error:', error.message);
    }
    console.log('---');
  }

  if (authToken) {
    // Test user endpoints (with auth)
    await testAuthEndpoint('GET', '/users/profile');
    // Test accounts endpoints (with auth)
    await testAuthEndpoint('GET', '/accounts');
    // Test transactions endpoints (with auth)
    await testAuthEndpoint('GET', '/transactions');
    // Test budgets endpoints (with auth)
    await testAuthEndpoint('GET', '/budgets');
    // Test goals endpoints (with auth)
    await testAuthEndpoint('GET', '/goals');
  } else {
    console.log('Skipping authenticated endpoint tests due to missing token.');
  }

  console.log('Tests completed!');
}

runTests(); 