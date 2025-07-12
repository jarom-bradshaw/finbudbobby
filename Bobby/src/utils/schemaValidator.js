import apiDocs from '../../api-docs-complete.json';

// Extract schemas from OpenAPI spec
const schemas = apiDocs.components?.schemas || {};

/**
 * Validate a request object against a specific schema
 * @param {string} schemaName - The name of the schema to validate against
 * @param {object} data - The data to validate
 * @returns {object} - Validation result with isValid, errors, and warnings
 */
export const validateSchema = (schemaName, data) => {
  const schema = schemas[schemaName];
  if (!schema) {
    return {
      isValid: false,
      errors: [`Schema '${schemaName}' not found in OpenAPI spec`],
      warnings: []
    };
  }

  const errors = [];
  const warnings = [];

  // Validate required fields
  if (schema.required) {
    for (const requiredField of schema.required) {
      if (data[requiredField] === undefined || data[requiredField] === null) {
        errors.push(`Missing required field: ${requiredField}`);
      }
    }
  }

  // Validate properties
  if (schema.properties) {
    for (const [fieldName, fieldValue] of Object.entries(data)) {
      const fieldSchema = schema.properties[fieldName];
      if (fieldSchema) {
        const fieldValidation = validateField(fieldName, fieldValue, fieldSchema);
        errors.push(...fieldValidation.errors);
        warnings.push(...fieldValidation.warnings);
      } else {
        warnings.push(`Unknown field: ${fieldName}`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

/**
 * Validate a single field against its schema
 * @param {string} fieldName - The name of the field
 * @param {any} value - The value to validate
 * @param {object} fieldSchema - The schema for this field
 * @returns {object} - Validation result with errors and warnings
 */
const validateField = (fieldName, value, fieldSchema) => {
  const errors = [];
  const warnings = [];

  // Type validation
  if (fieldSchema.type) {
    const isValidType = validateType(value, fieldSchema.type, fieldSchema.format);
    if (!isValidType) {
      errors.push(`Field '${fieldName}' has invalid type. Expected ${fieldSchema.type}${fieldSchema.format ? ` (${fieldSchema.format})` : ''}`);
    }
  }

  // Pattern validation
  if (fieldSchema.pattern && typeof value === 'string') {
    const regex = new RegExp(fieldSchema.pattern);
    if (!regex.test(value)) {
      errors.push(`Field '${fieldName}' does not match pattern: ${fieldSchema.pattern}`);
    }
  }

  // Enum validation
  if (fieldSchema.enum && !fieldSchema.enum.includes(value)) {
    errors.push(`Field '${fieldName}' must be one of: ${fieldSchema.enum.join(', ')}`);
  }

  // Min/Max validation for numbers
  if (typeof value === 'number') {
    if (fieldSchema.minimum !== undefined) {
      const isValid = fieldSchema.exclusiveMinimum ? value > fieldSchema.minimum : value >= fieldSchema.minimum;
      if (!isValid) {
        errors.push(`Field '${fieldName}' must be ${fieldSchema.exclusiveMinimum ? 'greater than' : 'greater than or equal to'} ${fieldSchema.minimum}`);
      }
    }
    if (fieldSchema.maximum !== undefined) {
      const isValid = fieldSchema.exclusiveMaximum ? value < fieldSchema.maximum : value <= fieldSchema.maximum;
      if (!isValid) {
        errors.push(`Field '${fieldName}' must be ${fieldSchema.exclusiveMaximum ? 'less than' : 'less than or equal to'} ${fieldSchema.maximum}`);
      }
    }
  }

  // Min/Max length validation for strings
  if (typeof value === 'string') {
    if (fieldSchema.minLength !== undefined && value.length < fieldSchema.minLength) {
      errors.push(`Field '${fieldName}' must be at least ${fieldSchema.minLength} characters long`);
    }
    if (fieldSchema.maxLength !== undefined && value.length > fieldSchema.maxLength) {
      errors.push(`Field '${fieldName}' must be no more than ${fieldSchema.maxLength} characters long`);
    }
  }

  return { errors, warnings };
};

/**
 * Validate type and format
 * @param {any} value - The value to validate
 * @param {string} type - The expected type
 * @param {string} format - The expected format
 * @returns {boolean} - Whether the type is valid
 */
const validateType = (value, type, format) => {
  switch (type) {
    case 'string':
      if (typeof value !== 'string') return false;
      if (format === 'date-time') {
        return !isNaN(Date.parse(value));
      }
      if (format === 'date') {
        return /^\d{4}-\d{2}-\d{2}$/.test(value);
      }
      return true;

    case 'number':
      return typeof value === 'number' && !isNaN(value);

    case 'integer':
      return Number.isInteger(value);

    case 'boolean':
      return typeof value === 'boolean';

    case 'array':
      return Array.isArray(value);

    case 'object':
      return typeof value === 'object' && value !== null && !Array.isArray(value);

    default:
      return true;
  }
};

/**
 * Get all available schema names
 * @returns {string[]} - Array of schema names
 */
export const getAvailableSchemas = () => {
  return Object.keys(schemas);
};

/**
 * Get schema details
 * @param {string} schemaName - The name of the schema
 * @returns {object|null} - The schema details or null if not found
 */
export const getSchemaDetails = (schemaName) => {
  return schemas[schemaName] || null;
};

/**
 * Validate API request against endpoint schema
 * @param {string} method - HTTP method (GET, POST, PUT, etc.)
 * @param {string} path - API path
 * @param {object} data - Request data
 * @returns {object} - Validation result
 */
export const validateApiRequest = (method, path, data) => {
  const pathData = apiDocs.paths[path];
  if (!pathData) {
    return {
      isValid: false,
      errors: [`API endpoint '${method} ${path}' not found in OpenAPI spec`],
      warnings: []
    };
  }

  const methodData = pathData[method.toLowerCase()];
  if (!methodData) {
    return {
      isValid: false,
      errors: [`Method '${method}' not supported for endpoint '${path}'`],
      warnings: []
    };
  }

  // Check if there's a request body schema
  if (methodData.requestBody?.content?.['application/json']?.schema) {
    const schema = methodData.requestBody.content['application/json'].schema;
    if (schema.$ref) {
      const schemaName = schema.$ref.split('/').pop();
      return validateSchema(schemaName, data);
    } else {
      // Inline schema validation
      return validateSchema('inline', { ...schema, properties: schema.properties || {} });
    }
  }

  return {
    isValid: true,
    errors: [],
    warnings: ['No request body schema defined for this endpoint']
  };
};

/**
 * Common schema names used in the application
 */
export const COMMON_SCHEMAS = [
  'AccountDTO', 'AccountUpdateRequest',
  'TransactionRequest', 'TransactionUpdateRequest', 'TransactionDTO',
  'BudgetDTO', 'BudgetUpdateRequest',
  'GoalDTO', 'GoalUpdateRequest',
  'InvestmentRequest', 'InvestmentPatchRequest', 'InvestmentDTO',
  'DebtDTO', 'DebtPatchRequest', 'DebtStrategyDTO', 'DebtReminderDTO',
  'CategoryRequest', 'CategoryDTO',
  'UserDTO', 'UserUpdateRequest',
  'LoginRequest', 'User',
  'DepositRequest', 'WithdrawRequest', 'TransferRequest', 'MonteCarloRequest', 'ExportRequest'
];

/**
 * Validate common DTOs used in the application
 */
export const validateCommonDTOs = {
  // Account DTOs
  AccountDTO: (data) => validateSchema('AccountDTO', data),
  AccountUpdateRequest: (data) => validateSchema('AccountUpdateRequest', data),
  
  // Transaction DTOs
  TransactionRequest: (data) => validateSchema('TransactionRequest', data),
  TransactionUpdateRequest: (data) => validateSchema('TransactionUpdateRequest', data),
  TransactionDTO: (data) => validateSchema('TransactionDTO', data),
  
  // Budget DTOs
  BudgetDTO: (data) => validateSchema('BudgetDTO', data),
  BudgetUpdateRequest: (data) => validateSchema('BudgetUpdateRequest', data),
  
  // Goal DTOs
  GoalDTO: (data) => validateSchema('GoalDTO', data),
  GoalUpdateRequest: (data) => validateSchema('GoalUpdateRequest', data),
  
  // Investment DTOs
  InvestmentRequest: (data) => validateSchema('InvestmentRequest', data),
  InvestmentPatchRequest: (data) => validateSchema('InvestmentPatchRequest', data),
  InvestmentDTO: (data) => validateSchema('InvestmentDTO', data),
  
  // Debt DTOs
  DebtDTO: (data) => validateSchema('DebtDTO', data),
  DebtPatchRequest: (data) => validateSchema('DebtPatchRequest', data),
  DebtStrategyDTO: (data) => validateSchema('DebtStrategyDTO', data),
  DebtReminderDTO: (data) => validateSchema('DebtReminderDTO', data),
  
  // Category DTOs
  CategoryRequest: (data) => validateSchema('CategoryRequest', data),
  CategoryDTO: (data) => validateSchema('CategoryDTO', data),
  
  // User DTOs
  UserDTO: (data) => validateSchema('UserDTO', data),
  UserUpdateRequest: (data) => validateSchema('UserUpdateRequest', data),
  
  // Authentication DTOs
  LoginRequest: (data) => validateSchema('LoginRequest', data),
  User: (data) => validateSchema('User', data),
  
  // Request DTOs
  DepositRequest: (data) => validateSchema('DepositRequest', data),
  WithdrawRequest: (data) => validateSchema('WithdrawRequest', data),
  TransferRequest: (data) => validateSchema('TransferRequest', data),
  MonteCarloRequest: (data) => validateSchema('MonteCarloRequest', data),
  ExportRequest: (data) => validateSchema('ExportRequest', data)
};

/**
 * Log validation results to console
 * @param {string} context - Context for the validation (e.g., "API Call", "Form Submission")
 * @param {string} schemaName - Name of the schema being validated
 * @param {object} validationResult - Result from validateSchema
 * @param {object} data - The data that was validated
 */
export const logValidationResult = (context, schemaName, validationResult, data) => {
  console.group(`🔍 Schema Validation: ${context} - ${schemaName}`);
  console.log('Data:', data);
  
  if (validationResult.isValid) {
    console.log('✅ Validation passed');
  } else {
    console.error('❌ Validation failed');
    validationResult.errors.forEach(error => console.error(`  - ${error}`));
  }
  
  if (validationResult.warnings.length > 0) {
    console.warn('⚠️  Warnings:');
    validationResult.warnings.forEach(warning => console.warn(`  - ${warning}`));
  }
  
  console.groupEnd();
};

/**
 * Fetch live API schemas from the backend
 * @returns {Promise<object>} - Object containing schema definitions
 */
export const fetchLiveAPISchemas = async () => {
  try {
    const response = await fetch('http://localhost:8080/v3/api-docs');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const apiDocs = await response.json();
    return apiDocs.components?.schemas || {};
  } catch (error) {
    console.warn('Failed to fetch live API schemas, using local schemas:', error.message);
    return schemas; // Fallback to local schemas
  }
};

/**
 * Validate test data against a schema
 * @param {object} data - The data to validate
 * @param {object} schema - The schema to validate against
 * @returns {object} - Validation result
 */
export const validateTestData = (data, schema) => {
  if (!schema) {
    return {
      isValid: false,
      errors: ['Schema not provided'],
      warnings: []
    };
  }

  const errors = [];
  const warnings = [];

  // Validate required fields
  if (schema.required) {
    for (const requiredField of schema.required) {
      if (data[requiredField] === undefined || data[requiredField] === null) {
        errors.push(`Missing required field: ${requiredField}`);
      }
    }
  }

  // Validate properties
  if (schema.properties) {
    for (const [fieldName, fieldValue] of Object.entries(data)) {
      const fieldSchema = schema.properties[fieldName];
      if (fieldSchema) {
        const fieldValidation = validateField(fieldName, fieldValue, fieldSchema);
        errors.push(...fieldValidation.errors);
        warnings.push(...fieldValidation.warnings);
      } else {
        warnings.push(`Unknown field: ${fieldName}`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

/**
 * Generate valid test data based on a schema
 * @param {object} schema - The schema to generate data for
 * @returns {object} - Generated test data
 */
export const generateValidTestData = (schema) => {
  if (!schema || !schema.properties) {
    return {};
  }

  const testData = {};

  for (const [fieldName, fieldSchema] of Object.entries(schema.properties)) {
    testData[fieldName] = generateFieldValue(fieldName, fieldSchema);
  }

  return testData;
};

/**
 * Generate a value for a specific field based on its schema
 * @param {string} fieldName - The name of the field
 * @param {object} fieldSchema - The schema for this field
 * @returns {any} - Generated value
 */
const generateFieldValue = (fieldName, fieldSchema) => {
  // Handle enums
  if (fieldSchema.enum && fieldSchema.enum.length > 0) {
    return fieldSchema.enum[0];
  }

  // Handle patterns
    if (fieldSchema.pattern) {
    if (fieldSchema.pattern.includes('email')) {
      return 'test@example.com';
    }
    if (fieldSchema.pattern.includes('date')) {
      return new Date().toISOString().split('T')[0];
    }
  }

  // Handle types
  switch (fieldSchema.type) {
    case 'string':
      if (fieldSchema.format === 'date-time') {
        return new Date().toISOString();
      }
      if (fieldSchema.format === 'date') {
        return new Date().toISOString().split('T')[0];
      }
      if (fieldSchema.minLength) {
        return 'a'.repeat(Math.max(fieldSchema.minLength, 3));
      }
      return 'Test ' + fieldName;

    case 'number':
      if (fieldSchema.minimum !== undefined) {
        return Math.max(fieldSchema.minimum, 1);
      }
      return 100.0;

    case 'integer':
      if (fieldSchema.minimum !== undefined) {
        return Math.max(fieldSchema.minimum, 1);
      }
      return 1;

    case 'boolean':
      return true;

    case 'array':
      return [];

    case 'object':
      return {};

    default:
      return null;
  }
};

/**
 * Compare local schemas with live API schemas
 * @param {object} liveSchemas - Schemas from live API
 * @param {array} commonSchemas - Array of common schema names
 * @returns {object} - Comparison results
 */
export const compareSchemas = (liveSchemas, commonSchemas) => {
  const results = {
    matched: [],
    missing: [],
    differences: []
  };

  for (const schemaName of commonSchemas) {
    const localSchema = schemas[schemaName];
    const liveSchema = liveSchemas[schemaName];

    if (!localSchema) {
      results.missing.push(`${schemaName} (not in local schemas)`);
    } else if (!liveSchema) {
      results.missing.push(`${schemaName} (not in live API)`);
    } else {
      results.matched.push(schemaName);
      
      // Compare schema structures
      const differences = compareSchemaStructures(localSchema, liveSchema, schemaName);
      if (differences.length > 0) {
        results.differences.push({
          schema: schemaName,
          differences
        });
      }
    }
  }

  return results;
};

/**
 * Compare two schema structures for differences
 * @param {object} schema1 - First schema
 * @param {object} schema2 - Second schema
 * @param {string} schemaName - Name of the schema being compared
 * @returns {array} - Array of differences
 */
const compareSchemaStructures = (schema1, schema2, schemaName) => {
  const differences = [];
  
  // Compare required fields
  const required1 = new Set(schema1.required || []);
  const required2 = new Set(schema2.required || []);
  
  for (const field of required1) {
    if (!required2.has(field)) {
      differences.push(`Required field '${field}' missing in live API`);
    }
  }
  
  for (const field of required2) {
    if (!required1.has(field)) {
      differences.push(`Required field '${field}' added in live API`);
    }
  }

  // Compare properties
  const props1 = Object.keys(schema1.properties || {});
  const props2 = Object.keys(schema2.properties || {});
  
  for (const prop of props1) {
    if (!props2.includes(prop)) {
      differences.push(`Property '${prop}' missing in live API`);
    }
  }
  
  for (const prop of props2) {
    if (!props1.includes(prop)) {
      differences.push(`Property '${prop}' added in live API`);
    }
  }
  
  return differences;
};

export default {
  validateSchema,
  validateApiRequest,
  validateCommonDTOs,
  getAvailableSchemas,
  getSchemaDetails,
  logValidationResult,
  fetchLiveAPISchemas,
  validateTestData,
  generateValidTestData,
  compareSchemas
}; 