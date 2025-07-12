import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  runAllEndpointTests,
  fetchOpenApiSpec,
  parseEndpoints
} from '../utils/openApiTestRunner';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';

const TEST_CREDENTIALS = {
  email: 'wife@example.com',
  password: 'wife123',
};

const FullAPITestSuite = () => {
  const { user, login } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [spec, setSpec] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Helper to categorize results by tag
  const categorizeResults = (results) => {
    const categories = {};
    results.forEach(({ endpoint, result }) => {
      const tag = endpoint.tags[0] || 'Other';
      if (!categories[tag]) categories[tag] = [];
      categories[tag].push({ endpoint, result });
    });
    return categories;
  };

  const runTests = async () => {
    setIsRunning(true);
    setError(null);
    setResults([]);
    setProgress(0);
    try {
      // Ensure login
      let authToken = null;
      if (!user) {
        const loginResult = await login(TEST_CREDENTIALS);
        if (!loginResult.success) throw new Error('Login failed');
        authToken = loginResult.token;
      } else {
        authToken = localStorage.getItem('authToken');
      }
      // Fetch OpenAPI spec and endpoints
      const specData = await fetchOpenApiSpec();
      setSpec(specData);
      const allEndpoints = parseEndpoints(specData);
      setEndpoints(allEndpoints);
      // Run all endpoint tests (test every operation, skip destructive DELETEs unless allowed)
      const allResults = await runAllEndpointTests(authToken, { skipDeletes: true });
      setResults(allResults);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  // UI for a single endpoint result
  const renderResult = ({ endpoint, result }, idx) => {
    if (result.skipped) {
      return (
        <div key={idx} className="mb-4 p-4 rounded border border-yellow-300 bg-yellow-50">
          <div className="flex flex-wrap items-center justify-between mb-2">
            <span className="font-mono text-xs px-2 py-1 rounded bg-gray-200 mr-2">{endpoint.method}</span>
            <span className="font-semibold text-sm">{endpoint.path}</span>
            <span className="ml-2 text-xs text-gray-500">{endpoint.summary}</span>
            <span className="ml-2 font-bold text-yellow-700">SKIPPED</span>
          </div>
          <div className="text-xs text-yellow-700">{result.reason}</div>
        </div>
      );
    }
    return (
      <div key={idx} className={`mb-4 p-4 rounded border ${result.ok ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
        <div className="flex flex-wrap items-center justify-between mb-2">
          <span className="font-mono text-xs px-2 py-1 rounded bg-gray-200 mr-2">{endpoint.method}</span>
          <span className="font-semibold text-sm">{endpoint.path}</span>
          <span className="ml-2 text-xs text-gray-500">{endpoint.summary}</span>
          <span className={`ml-2 font-bold ${result.ok ? 'text-green-700' : 'text-red-700'}`}>{result.ok ? 'PASS' : 'FAIL'}</span>
          <span className="ml-2 text-xs text-gray-400">{result.status}</span>
        </div>
        <div className="text-xs text-gray-700 mb-1">
          <b>Request:</b> {result.method} {result.url}
        </div>
        {result.requestBody && (
          <pre className="text-xs bg-gray-100 p-2 rounded mb-1 overflow-x-auto">{JSON.stringify(result.requestBody, null, 2)}</pre>
        )}
        <div className="text-xs text-gray-700 mb-1">
          <b>Response:</b>
        </div>
        <pre className="text-xs bg-white p-2 rounded overflow-x-auto">{JSON.stringify(result.response, null, 2)}</pre>
        {result.error && <div className="text-xs text-red-600">Error: {result.error}</div>}
      </div>
    );
  };

  // Categorize results for display
  const categorized = categorizeResults(results);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Full API Test Suite (OpenAPI Driven)</h1>
      <p className="mb-4 text-gray-600">This will test every endpoint in your backend OpenAPI docs from the frontend, using real requests and generated data.</p>
      <button
        onClick={runTests}
        disabled={isRunning}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 mb-6"
      >
        {isRunning ? 'Running Tests...' : 'Run All API Tests'}
      </button>
      {isRunning && (
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
            <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="text-xs text-gray-500">Progress: {progress}%</div>
        </div>
      )}
      {results.length > 0 && (
        <div className="mb-4 text-sm text-gray-700">
          <b>Total endpoints:</b> {results.length} &nbsp;|&nbsp;
          <b>Tested:</b> {results.filter(r => !r.result.skipped).length} &nbsp;|&nbsp;
          <b>Skipped:</b> {results.filter(r => r.result.skipped).length}
        </div>
      )}
      {error && <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}
      {Object.keys(categorized).length > 0 && (
        <div>
          {Object.entries(categorized).map(([tag, endpoints]) => (
            <div key={tag} className="mb-8">
              <h2 className="text-lg font-semibold mb-2 text-indigo-700">{tag}</h2>
              {endpoints.map(renderResult)}
            </div>
          ))}
        </div>
      )}
      {!isRunning && results.length === 0 && (
        <div className="text-gray-500">No results yet. Click "Run All API Tests" to begin.</div>
      )}
    </div>
  );
};

export default FullAPITestSuite; 