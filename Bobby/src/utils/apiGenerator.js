import apiDocs from '../../api-docs-complete.json';

// Parse API documentation and extract all endpoints
export const parseApiDocs = () => {
  const endpoints = [];
  const paths = apiDocs.paths;
  
  Object.entries(paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, details]) => {
      const endpoint = {
        path,
        method: method.toUpperCase(),
        operationId: details.operationId,
        summary: details.summary || details.operationId,
        tags: details.tags || [],
        parameters: details.parameters || [],
        requestBody: details.requestBody,
        responses: details.responses,
        security: details.security
      };
      endpoints.push(endpoint);
    });
  });
  
  return endpoints;
};

// Group endpoints by tag/category
export const groupEndpointsByTag = (endpoints) => {
  const grouped = {};
  
  endpoints.forEach(endpoint => {
    const tag = endpoint.tags[0] || 'Other';
    if (!grouped[tag]) {
      grouped[tag] = [];
    }
    grouped[tag].push(endpoint);
  });
  
  return grouped;
};

// Generate API function name from operation ID
export const generateFunctionName = (operationId) => {
  if (!operationId) return 'unknown';
  
  // Convert camelCase to snake_case for consistency
  return operationId
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/^_/, '');
};

// Generate API function from endpoint
export const generateApiFunction = (endpoint) => {
  const functionName = generateFunctionName(endpoint.operationId);
  const method = endpoint.method.toLowerCase();
  const path = endpoint.path.replace('/api', '');
  
  let params = '';
  let body = '';
  
  // Handle path parameters
  const pathParams = endpoint.parameters?.filter(p => p.in === 'path') || [];
  if (pathParams.length > 0) {
    params = pathParams.map(p => p.name).join(', ');
  }
  
  // Handle request body
  if (endpoint.requestBody) {
    body = 'data';
  }
  
  const functionCode = `
  // ${endpoint.summary}
  ${functionName}: async (${params}${body ? ', ' + body : ''}) => {
    return apiCall(
      async () => {
        const response = await fetch(\`\${API_BASE_URL}${path}\`, {
          method: '${method.toUpperCase()}',
          headers: createHeaders(),
          ${body ? `body: JSON.stringify(${body}),` : ''}
        });
        return handleResponse(response);
      },
      () => mockApi.${functionName}(${params}${body ? ', ' + body : ''})
    );
  },`;
  
  return {
    functionName,
    functionCode,
    endpoint
  };
};

// Generate complete API module
export const generateApiModule = () => {
  const endpoints = parseApiDocs();
  const grouped = groupEndpointsByTag(endpoints);
  
  let apiCode = `import axios from 'axios';
import { getUserFriendlyMessage, logError } from './errorHandler.js';
import mockApi from './mockApi.js';

// API configuration
const API_BASE_URL = 'http://localhost:8080/api';

// Flag to use mock API instead of real backend
const USE_MOCK_API = false; // Set to false to use real backend

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to create headers
const createHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = \`Bearer \${token}\`;
    }
  }
  
  return headers;
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || \`HTTP error! status: \${response.status}\`);
    error.response = { data: errorData, status: response.status };
    throw error;
  }
  return response.json();
};

// Wrapper function to use mock API or real API
const apiCall = async (realApiCall, mockApiCall) => {
  if (USE_MOCK_API) {
    return await mockApiCall();
  } else {
    try {
      return await realApiCall();
    } catch (error) {
      console.warn('Real API failed, falling back to mock API:', error);
      return await mockApiCall();
    }
  }
};

// Generated API functions
export const authAPI = {`;

  // Add all generated functions
  endpoints.forEach(endpoint => {
    const { functionCode } = generateApiFunction(endpoint);
    apiCode += functionCode;
  });

  apiCode += `
  // Logout (mock only)
  logout: async () => {
    localStorage.removeItem('authToken');
    return { status: 'SUCCESS', message: 'Logged out successfully' };
  }
};

// Legacy API exports for backward compatibility
export const accountAPI = authAPI;
export const transactionAPI = authAPI;
export const goalAPI = authAPI;
export const budgetAPI = authAPI;
export const analyticsAPI = authAPI;
export const aiAPI = authAPI;
export const debtAPI = authAPI;
export const investmentAPI = authAPI;
`;

  return apiCode;
};

// Generate test functions for APITest.jsx
export const generateTestFunctions = () => {
  const endpoints = parseApiDocs();
  const grouped = groupEndpointsByTag(endpoints);
  
  let testCode = '';
  
  Object.entries(grouped).forEach(([tag, tagEndpoints]) => {
    testCode += `\n      // ${tag} Tests\n`;
    testCode += `      console.log('Testing ${tag.toLowerCase()} endpoints...');\n`;
    
    tagEndpoints.forEach((endpoint, index) => {
      const functionName = generateFunctionName(endpoint.operationId);
      const testNumber = index + 1;
      
      testCode += `      
      // Test ${testNumber}: ${endpoint.summary}
      try {
        const ${functionName}Response = await authAPI.${functionName}();
        results.${functionName} = {
          success: true,
          data: ${functionName}Response.data,
          timestamp: new Date().toISOString(),
          category: '${tag}'
        };
      } catch (error) {
        results.${functionName} = {
          success: false,
          error: error.response?.data?.message || error.message,
          timestamp: new Date().toISOString(),
          category: '${tag}'
        };
      }
      updateProgress();`;
    });
  });
  
  return testCode;
};

// Generate summary of missing endpoints
export const getMissingEndpoints = () => {
  const currentEndpoints = [
    // Current endpoints in api.js
    'login', 'register', 'getProfile', 'updateProfile', 'validateToken', 'getUserByUsername',
    'deleteUserAccount', 'getAccounts', 'createAccount', 'updateAccount', 'deleteAccount',
    'deposit', 'withdraw', 'transfer', 'getTransactions', 'createTransaction', 'getTransactionSummary',
    'getSpendingByCategory', 'getBudgets', 'createBudget', 'updateBudget', 'deleteBudget',
    'getGoals', 'createGoal', 'updateGoal', 'deleteGoal', 'getInvestments', 'createInvestment',
    'updateInvestment', 'deleteInvestment', 'getDebts', 'createDebt', 'updateDebt', 'deleteDebt',
    'getAnalytics', 'getDashboardSummary', 'getHealth', 'logout'
  ];
  
  const allEndpoints = parseApiDocs();
  const allFunctionNames = allEndpoints.map(endpoint => generateFunctionName(endpoint.operationId));
  
  const missing = allFunctionNames.filter(name => !currentEndpoints.includes(name));
  
  return {
    current: currentEndpoints.length,
    total: allFunctionNames.length,
    missing: missing.length,
    missingEndpoints: missing
  };
};

// Export summary
export const generateApiSummary = () => {
  const endpoints = parseApiDocs();
  const grouped = groupEndpointsByTag(endpoints);
  const missing = getMissingEndpoints();
  
  return {
    totalEndpoints: endpoints.length,
    groupedEndpoints: grouped,
    missingEndpoints: missing,
    categories: Object.keys(grouped)
  };
}; 