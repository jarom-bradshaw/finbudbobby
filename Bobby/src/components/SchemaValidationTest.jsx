import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  fetchLiveAPISchemas, 
  validateTestData, 
  generateValidTestData, 
  compareSchemas,
  COMMON_SCHEMAS 
} from '../utils/schemaValidator';
import { authAPI } from '../utils/api';

const SchemaValidationTest = () => {
  const { user, login } = useAuth();
  const [liveSchemas, setLiveSchemas] = useState({});
  const [validationResults, setValidationResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [credentials] = useState({
    email: 'wife@example.com',
    password: 'wife123'
  });

  useEffect(() => {
    fetchSchemas();
  }, []);

  const fetchSchemas = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const schemas = await fetchLiveAPISchemas();
      setLiveSchemas(schemas);
      console.log('Live API schemas loaded:', Object.keys(schemas));
    } catch (err) {
      setError('Failed to fetch live API schemas: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const validateAllSchemas = async () => {
    if (!user) {
      await login(credentials);
    }

    setIsLoading(true);
    setError(null);
    const results = {};

    try {
      // Test Account DTO
      const accountSchema = liveSchemas.AccountDTO;
      if (accountSchema) {
        const validAccountData = generateValidTestData(accountSchema);
        const invalidAccountData = { name: '', accountType: 'INVALID', balance: -100 };
        
        results.accountDTO = {
          valid: validateTestData(validAccountData, accountSchema),
          invalid: validateTestData(invalidAccountData, accountSchema),
          generatedData: validAccountData
        };
      }

      // Test Transaction Request
      const transactionSchema = liveSchemas.TransactionRequest;
      if (transactionSchema) {
        const validTransactionData = generateValidTestData(transactionSchema);
        const invalidTransactionData = { accountId: 'invalid', amount: -50, type: 'invalid' };
        
        results.transactionRequest = {
          valid: validateTestData(validTransactionData, transactionSchema),
          invalid: validateTestData(invalidTransactionData, transactionSchema),
          generatedData: validTransactionData
        };
      }

      // Test Budget DTO
      const budgetSchema = liveSchemas.BudgetDTO;
      if (budgetSchema) {
        const validBudgetData = generateValidTestData(budgetSchema);
        const invalidBudgetData = { name: '', amount: -100, period: 'invalid' };
        
        results.budgetDTO = {
          valid: validateTestData(validBudgetData, budgetSchema),
          invalid: validateTestData(invalidBudgetData, budgetSchema),
          generatedData: validBudgetData
        };
      }

      // Test Goal DTO
      const goalSchema = liveSchemas.GoalDTO;
      if (goalSchema) {
        const validGoalData = generateValidTestData(goalSchema);
        const invalidGoalData = { name: '', targetAmount: -100, type: 'invalid' };
        
        results.goalDTO = {
          valid: validateTestData(validGoalData, goalSchema),
          invalid: validateTestData(invalidGoalData, goalSchema),
          generatedData: validGoalData
        };
      }

      // Test Debt DTO
      const debtSchema = liveSchemas.DebtDTO;
      if (debtSchema) {
        const validDebtData = generateValidTestData(debtSchema);
        const invalidDebtData = { name: '', debtType: 'invalid', originalAmount: -100 };
        
        results.debtDTO = {
          valid: validateTestData(validDebtData, debtSchema),
          invalid: validateTestData(invalidDebtData, debtSchema),
          generatedData: validDebtData
        };
      }

      // Test Investment Request
      const investmentSchema = liveSchemas.InvestmentRequest;
      if (investmentSchema) {
        const validInvestmentData = generateValidTestData(investmentSchema);
        const invalidInvestmentData = { investmentType: 'INVALID', shares: -10 };
        
        results.investmentRequest = {
          valid: validateTestData(validInvestmentData, investmentSchema),
          invalid: validateTestData(invalidInvestmentData, investmentSchema),
          generatedData: validInvestmentData
        };
      }

      // Compare our schemas with live schemas
      results.schemaComparison = compareSchemas(liveSchemas, COMMON_SCHEMAS);

      setValidationResults(results);
    } catch (err) {
      setError('Validation failed: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const testWithLiveData = async () => {
    if (!user) {
      await login(credentials);
    }

    setIsLoading(true);
    setError(null);
    const results = {};

    try {
      // Test creating an account with generated data
      const accountSchema = liveSchemas.AccountDTO;
      if (accountSchema) {
        const accountData = generateValidTestData(accountSchema);
        accountData.userId = user?.id || 8; // Set user ID
        
        try {
          const response = await authAPI.createAccount(accountData);
          results.accountCreation = {
            success: true,
            data: response.data,
            testData: accountData
          };
        } catch (err) {
          results.accountCreation = {
            success: false,
            error: err.response?.data?.message || err.message,
            testData: accountData
          };
        }
      }

      // Test creating a budget with generated data
      const budgetSchema = liveSchemas.BudgetDTO;
      if (budgetSchema) {
        const budgetData = generateValidTestData(budgetSchema);
        budgetData.userId = user?.id || 8;
        
        try {
          const response = await authAPI.createBudget(budgetData);
          results.budgetCreation = {
            success: true,
            data: response.data,
            testData: budgetData
          };
        } catch (err) {
          results.budgetCreation = {
            success: false,
            error: err.response?.data?.message || err.message,
            testData: budgetData
          };
        }
      }

      setValidationResults(prev => ({ ...prev, liveTests: results }));
    } catch (err) {
      setError('Live testing failed: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderValidationResult = (result, title) => {
    if (!result) return null;

    return (
      <div key={title} className="mb-6 p-4 border rounded-lg">
        <h3 className="text-lg font-semibold mb-3">{title}</h3>
        
        {result.valid && (
          <div className="mb-3">
            <h4 className="font-medium text-green-600">Valid Data Test:</h4>
            <div className={`p-2 rounded ${result.valid.isValid ? 'bg-green-100' : 'bg-red-100'}`}>
              <span className={`font-medium ${result.valid.isValid ? 'text-green-800' : 'text-red-800'}`}>
                {result.valid.isValid ? '✓ Valid' : '✗ Invalid'}
              </span>
              {result.valid.errors?.length > 0 && (
                <ul className="mt-1 text-sm">
                  {result.valid.errors.map((error, idx) => (
                    <li key={idx} className="text-red-600">• {error}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {result.invalid && (
          <div className="mb-3">
            <h4 className="font-medium text-red-600">Invalid Data Test:</h4>
            <div className={`p-2 rounded ${!result.invalid.isValid ? 'bg-green-100' : 'bg-red-100'}`}>
              <span className={`font-medium ${!result.invalid.isValid ? 'text-green-800' : 'text-red-800'}`}>
                {!result.invalid.isValid ? '✓ Correctly Rejected' : '✗ Should Have Been Rejected'}
              </span>
              {result.invalid.errors?.length > 0 && (
                <ul className="mt-1 text-sm">
                  {result.invalid.errors.map((error, idx) => (
                    <li key={idx} className="text-red-600">• {error}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {result.generatedData && (
          <div>
            <h4 className="font-medium text-blue-600">Generated Test Data:</h4>
            <pre className="mt-1 p-2 bg-gray-100 rounded text-sm overflow-x-auto">
              {JSON.stringify(result.generatedData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4">API Schema Validation Test</h1>
        <p className="text-gray-600 mb-4">
          This component validates test data against live API schemas and compares our schema definitions with the actual API.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="mb-6 flex gap-4">
        <button
          onClick={fetchSchemas}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? 'Loading...' : 'Fetch Live Schemas'}
        </button>
        
        <button
          onClick={validateAllSchemas}
          disabled={isLoading || Object.keys(liveSchemas).length === 0}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {isLoading ? 'Validating...' : 'Validate Schemas'}
        </button>
        
        <button
          onClick={testWithLiveData}
          disabled={isLoading || Object.keys(liveSchemas).length === 0}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          {isLoading ? 'Testing...' : 'Test with Live Data'}
        </button>
      </div>

      {Object.keys(liveSchemas).length > 0 && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded">
          <h3 className="font-semibold text-green-800 mb-2">Live Schemas Loaded</h3>
          <p className="text-green-700">
            Found {Object.keys(liveSchemas).length} schemas from live API
          </p>
          <div className="mt-2 text-sm text-green-600">
            Available schemas: {Object.keys(liveSchemas).join(', ')}
          </div>
        </div>
      )}

      {validationResults.schemaComparison && (
        <div className="mb-6 p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Schema Comparison Results</h3>
          {validationResults.schemaComparison.length === 0 ? (
            <p className="text-green-600">✓ All schemas match between live API and test definitions</p>
          ) : (
            <div>
              <p className="text-red-600 mb-2">Found {validationResults.schemaComparison.length} differences:</p>
              <ul className="list-disc list-inside text-sm text-red-600">
                {validationResults.schemaComparison.map((diff, idx) => (
                  <li key={idx}>{diff}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderValidationResult(validationResults.accountDTO, 'Account DTO')}
        {renderValidationResult(validationResults.transactionRequest, 'Transaction Request')}
        {renderValidationResult(validationResults.budgetDTO, 'Budget DTO')}
        {renderValidationResult(validationResults.goalDTO, 'Goal DTO')}
        {renderValidationResult(validationResults.debtDTO, 'Debt DTO')}
        {renderValidationResult(validationResults.investmentRequest, 'Investment Request')}
      </div>

      {validationResults.liveTests && (
        <div className="mt-6 p-4 border rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Live API Tests</h3>
          {Object.entries(validationResults.liveTests).map(([testName, result]) => (
            <div key={testName} className="mb-4">
              <h4 className="font-medium mb-2">{testName.replace(/([A-Z])/g, ' $1').trim()}:</h4>
              <div className={`p-3 rounded ${result.success ? 'bg-green-100' : 'bg-red-100'}`}>
                <span className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                  {result.success ? '✓ Success' : '✗ Failed'}
                </span>
                {result.error && (
                  <p className="mt-1 text-sm text-red-600">Error: {result.error}</p>
                )}
                {result.data && (
                  <div className="mt-2">
                    <p className="text-sm font-medium">Response:</p>
                    <pre className="text-xs bg-white p-2 rounded overflow-x-auto">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchemaValidationTest; 