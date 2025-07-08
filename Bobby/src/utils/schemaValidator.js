// Schema validation utility for API testing
const API_BASE_URL = 'http://localhost:8080/api';

// Fetch live API documentation
export const fetchLiveAPISchemas = async () => {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/v3/api-docs`);
    if (!response.ok) {
      throw new Error(`Failed to fetch API docs: ${response.status}`);
    }
    const apiDocs = await response.json();
    return apiDocs.components?.schemas || {};
  } catch (error) {
    console.error('Error fetching live API schemas:', error);
    return {};
  }
};

// Validate test data against schema
export const validateTestData = (testData, schema) => {
  const errors = [];
  
  if (!schema || !testData) {
    return { isValid: false, errors: ['Schema or test data is missing'] };
  }

  // Check required fields
  if (schema.required) {
    for (const requiredField of schema.required) {
      if (!(requiredField in testData)) {
        errors.push(`Missing required field: ${requiredField}`);
      }
    }
  }

  // Check field types and constraints
  if (schema.properties) {
    for (const [fieldName, fieldSchema] of Object.entries(schema.properties)) {
      if (testData[fieldName] !== undefined) {
        const value = testData[fieldName];
        
        // Type validation
        if (fieldSchema.type === 'string') {
          if (typeof value !== 'string') {
            errors.push(`${fieldName} must be a string`);
          }
          
          // String constraints
          if (fieldSchema.minLength && value.length < fieldSchema.minLength) {
            errors.push(`${fieldName} must be at least ${fieldSchema.minLength} characters`);
          }
          if (fieldSchema.maxLength && value.length > fieldSchema.maxLength) {
            errors.push(`${fieldName} must be at most ${fieldSchema.maxLength} characters`);
          }
          if (fieldSchema.pattern) {
            const regex = new RegExp(fieldSchema.pattern);
            if (!regex.test(value)) {
              errors.push(`${fieldName} must match pattern: ${fieldSchema.pattern}`);
            }
          }
        } else if (fieldSchema.type === 'number') {
          if (typeof value !== 'number') {
            errors.push(`${fieldName} must be a number`);
          }
          
          // Number constraints
          if (fieldSchema.minimum !== undefined && value < fieldSchema.minimum) {
            errors.push(`${fieldName} must be at least ${fieldSchema.minimum}`);
          }
          if (fieldSchema.maximum !== undefined && value > fieldSchema.maximum) {
            errors.push(`${fieldName} must be at most ${fieldSchema.maximum}`);
          }
        } else if (fieldSchema.type === 'integer') {
          if (!Number.isInteger(value)) {
            errors.push(`${fieldName} must be an integer`);
          }
        } else if (fieldSchema.type === 'boolean') {
          if (typeof value !== 'boolean') {
            errors.push(`${fieldName} must be a boolean`);
          }
        }
        
        // Enum validation
        if (fieldSchema.enum && !fieldSchema.enum.includes(value)) {
          errors.push(`${fieldName} must be one of: ${fieldSchema.enum.join(', ')}`);
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Generate valid test data based on schema
export const generateValidTestData = (schema) => {
  if (!schema || !schema.properties) {
    return {};
  }

  const testData = {};

  for (const [fieldName, fieldSchema] of Object.entries(schema.properties)) {
    if (fieldSchema.type === 'string') {
      if (fieldSchema.enum) {
        testData[fieldName] = fieldSchema.enum[0];
      } else if (fieldSchema.pattern) {
        // Generate sample data based on pattern
        if (fieldSchema.pattern.includes('email')) {
          testData[fieldName] = 'test@example.com';
        } else if (fieldSchema.pattern.includes('date')) {
          testData[fieldName] = new Date().toISOString().split('T')[0];
        } else {
          testData[fieldName] = 'test_value';
        }
      } else {
        const length = fieldSchema.minLength || 5;
        testData[fieldName] = 'a'.repeat(length);
      }
    } else if (fieldSchema.type === 'number') {
      testData[fieldName] = fieldSchema.minimum || 1.0;
    } else if (fieldSchema.type === 'integer') {
      testData[fieldName] = fieldSchema.minimum || 1;
    } else if (fieldSchema.type === 'boolean') {
      testData[fieldName] = false;
    }
  }

  return testData;
};

// Compare schemas between live API and test data
export const compareSchemas = (liveSchemas, testSchemas) => {
  const differences = [];
  
  for (const [schemaName, liveSchema] of Object.entries(liveSchemas)) {
    const testSchema = testSchemas[schemaName];
    
    if (!testSchema) {
      differences.push(`Missing schema in tests: ${schemaName}`);
      continue;
    }
    
    // Compare properties
    if (liveSchema.properties && testSchema.properties) {
      for (const [propName, liveProp] of Object.entries(liveSchema.properties)) {
        const testProp = testSchema.properties[propName];
        
        if (!testProp) {
          differences.push(`Missing property in test schema ${schemaName}: ${propName}`);
        } else if (liveProp.type !== testProp.type) {
          differences.push(`Type mismatch in ${schemaName}.${propName}: live=${liveProp.type}, test=${testProp.type}`);
        }
      }
    }
    
    // Compare required fields
    if (liveSchema.required && testSchema.required) {
      const liveRequired = new Set(liveSchema.required);
      const testRequired = new Set(testSchema.required);
      
      for (const field of liveRequired) {
        if (!testRequired.has(field)) {
          differences.push(`Missing required field in test schema ${schemaName}: ${field}`);
        }
      }
    }
  }
  
  return differences;
};

// Export schema definitions for common DTOs
export const COMMON_SCHEMAS = {
  AccountDTO: {
    type: 'object',
    required: ['name', 'accountType', 'balance'],
    properties: {
      id: { type: 'integer', format: 'int64' },
      name: { type: 'string', minLength: 1, maxLength: 255 },
      accountNumber: { type: 'string', maxLength: 100 },
      accountType: { type: 'string', enum: ['CHECKING', 'SAVINGS', 'CREDIT', 'INVESTMENT', 'LOAN', 'CASH'] },
      balance: { type: 'number', minimum: 0.0 },
      color: { type: 'string', maxLength: 7 },
      userId: { type: 'integer', format: 'int64' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  
  TransactionRequest: {
    type: 'object',
    required: ['accountId', 'amount', 'type'],
    properties: {
      accountId: { type: 'integer', format: 'int64' },
      type: { type: 'string', pattern: '^(deposit|withdraw|transfer)$' },
      amount: { type: 'number', minimum: 0.01 },
      category: { type: 'string', maxLength: 50 },
      description: { type: 'string', maxLength: 255 },
      transactionDate: { type: 'string', format: 'date-time' }
    }
  },
  
  TransferRequest: {
    type: 'object',
    required: ['sourceAccountId', 'destinationAccountId', 'amount'],
    properties: {
      sourceAccountId: { type: 'integer', format: 'int64' },
      destinationAccountId: { type: 'integer', format: 'int64' },
      amount: { type: 'number', minimum: 0.01 },
      description: { type: 'string', maxLength: 255 },
      category: { type: 'string', maxLength: 50 }
    }
  },
  
  BudgetDTO: {
    type: 'object',
    required: ['name', 'category', 'amount', 'period', 'userId'],
    properties: {
      id: { type: 'integer', format: 'int64' },
      userId: { type: 'integer', format: 'int64' },
      name: { type: 'string', minLength: 1, maxLength: 100 },
      category: { type: 'string', maxLength: 50 },
      amount: { type: 'number', minimum: 0.01 },
      period: { type: 'string', pattern: '^(monthly|yearly)$' },
      description: { type: 'string', maxLength: 255 },
      spent: { type: 'number' },
      startDate: { type: 'string', format: 'date' },
      endDate: { type: 'string', format: 'date' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  
  GoalDTO: {
    type: 'object',
    required: ['name', 'targetAmount', 'currentAmount', 'type', 'status', 'userId'],
    properties: {
      id: { type: 'integer', format: 'int64' },
      userId: { type: 'integer', format: 'int64' },
      name: { type: 'string', minLength: 1, maxLength: 100 },
      description: { type: 'string', maxLength: 500 },
      targetAmount: { type: 'number', minimum: 0.01 },
      currentAmount: { type: 'number', minimum: 0.0 },
      deadline: { type: 'string', format: 'date' },
      type: { type: 'string', pattern: '^(short-term|long-term)$' },
      status: { type: 'string', pattern: '^(active|completed|cancelled)$' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  
  DebtDTO: {
    type: 'object',
    required: ['name', 'debtType', 'originalAmount'],
    properties: {
      id: { type: 'integer', format: 'int64' },
      name: { type: 'string', minLength: 1, maxLength: 100 },
      debtType: { type: 'string', pattern: '^(credit_card|student_loan|mortgage|personal_loan|car_loan|medical_debt|other)$' },
      originalAmount: { type: 'number', minimum: 0.01 },
      currentBalance: { type: 'number', minimum: 0.00 },
      interestRate: { type: 'number', minimum: 0.00 },
      minimumPayment: { type: 'number', minimum: 0.00 },
      dueDate: { type: 'integer', minimum: 1, maximum: 31, format: 'int32' },
      startDate: { type: 'string', format: 'date-time' },
      endDate: { type: 'string', format: 'date-time' },
      status: { type: 'string', pattern: '^(active|paid_off|defaulted|in_collections|settled)$' },
      priority: { type: 'string', pattern: '^(high|medium|low)$' },
      notes: { type: 'string', maxLength: 500 },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' }
    }
  },
  
  InvestmentRequest: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      investmentType: { type: 'string', enum: ['STOCK', 'BOND', 'ETF', 'MUTUAL_FUND', 'INDEX_FUND', 'REAL_ESTATE', 'CRYPTO', 'COMMODITY', 'OPTION', 'FUTURE', 'OTHER'] },
      symbol: { type: 'string' },
      shares: { type: 'number' },
      purchasePrice: { type: 'number' },
      currentPrice: { type: 'number' },
      purchaseDate: { type: 'string', format: 'date' }
    }
  }
}; 