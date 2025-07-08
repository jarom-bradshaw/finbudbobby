// openApiTestRunner.js
// Utility to fetch and parse OpenAPI spec, and run tests for every endpoint

const API_BASE_URL = 'http://localhost:8080';

// Fetch OpenAPI spec
export const fetchOpenApiSpec = async () => {
  const res = await fetch(`${API_BASE_URL}/v3/api-docs`);
  if (!res.ok) throw new Error('Failed to fetch OpenAPI spec');
  return res.json();
};

// Parse endpoints from OpenAPI spec
export const parseEndpoints = (spec) => {
  const endpoints = [];
  for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, details] of Object.entries(methods)) {
      endpoints.push({
        path,
        method: method.toUpperCase(),
        summary: details.summary || details.operationId || '',
        operationId: details.operationId,
        parameters: details.parameters || [],
        requestBody: details.requestBody,
        responses: details.responses,
        tags: details.tags || [],
        security: details.security || [],
      });
    }
  }
  return endpoints;
};

// Generate dummy data for a schema
export const generateDummyData = (schema, components) => {
  if (!schema) return null;
  if (schema.$ref) {
    // Resolve $ref
    const ref = schema.$ref.replace('#/components/schemas/', '');
    return generateDummyData(components.schemas[ref], components);
  }
  if (schema.type === 'object') {
    const obj = {};
    for (const [key, prop] of Object.entries(schema.properties || {})) {
      obj[key] = generateDummyData(prop, components);
    }
    return obj;
  }
  if (schema.type === 'array') {
    return [generateDummyData(schema.items, components)];
  }
  if (schema.enum) {
    return schema.enum[0];
  }
  switch (schema.type) {
    case 'string':
      if (schema.format === 'date-time' || schema.format === 'date') return new Date().toISOString();
      if (schema.pattern && schema.pattern.includes('email')) return 'test@example.com';
      return 'test';
    case 'integer':
      return 1;
    case 'number':
      return 1.0;
    case 'boolean':
      return false;
    default:
      return null;
  }
};

// Build request payload for an endpoint
export const buildRequestPayload = (endpoint, spec) => {
  if (!endpoint.requestBody) return undefined;
  const content = endpoint.requestBody.content;
  if (!content) return undefined;
  // Prefer application/json
  const jsonSchema = content['application/json']?.schema;
  if (jsonSchema) {
    return generateDummyData(jsonSchema, spec.components);
  }
  // Fallback: first available
  const firstSchema = Object.values(content)[0]?.schema;
  if (firstSchema) {
    return generateDummyData(firstSchema, spec.components);
  }
  return undefined;
};

// Build query/path params for an endpoint
export const buildParams = (endpoint) => {
  const params = {};
  for (const param of endpoint.parameters) {
    if (param.in === 'query' || param.in === 'path') {
      if (param.schema?.enum) {
        params[param.name] = param.schema.enum[0];
      } else if (param.schema?.type === 'integer') {
        params[param.name] = 1;
      } else if (param.schema?.type === 'number') {
        params[param.name] = 1.0;
      } else {
        params[param.name] = 'test';
      }
    }
  }
  return params;
};

// Replace path params in URL
export const fillPathParams = (path, params) => {
  let url = path;
  for (const [key, value] of Object.entries(params)) {
    url = url.replace(`{${key}}`, encodeURIComponent(value));
  }
  return url;
};

// Run a test for a single endpoint
export const runEndpointTest = async (endpoint, spec, authToken) => {
  const params = buildParams(endpoint);
  const url = fillPathParams(endpoint.path, params);
  let fullUrl = `${API_BASE_URL}${url}`;
  // Add query params
  const queryParams = Object.entries(params)
    .filter(([k, v]) => endpoint.parameters.find(p => p.name === k && p.in === 'query'))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  if (queryParams) {
    fullUrl += (fullUrl.includes('?') ? '&' : '?') + queryParams;
  }
  const headers = { 'Content-Type': 'application/json' };
  if (endpoint.security && endpoint.security.length > 0 && authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  let body;
  if (['POST', 'PUT', 'PATCH'].includes(endpoint.method)) {
    body = JSON.stringify(buildRequestPayload(endpoint, spec));
  }
  try {
    const res = await fetch(fullUrl, {
      method: endpoint.method,
      headers,
      body,
    });
    const result = {
      status: res.status,
      ok: res.ok,
      url: fullUrl,
      method: endpoint.method,
      requestBody: body ? JSON.parse(body) : undefined,
      response: null,
    };
    try {
      result.response = await res.json();
    } catch {
      result.response = await res.text();
    }
    return result;
  } catch (err) {
    return { status: 0, ok: false, url: fullUrl, method: endpoint.method, error: err.message };
  }
};

// Run all endpoint tests (test every operation, skip destructive DELETEs unless allowed)
export const runAllEndpointTests = async (authToken, options = {}) => {
  const { skipDeletes = true } = options;
  const spec = await fetchOpenApiSpec();
  const endpoints = parseEndpoints(spec); // This already returns every method+path
  const results = [];
  for (const endpoint of endpoints) {
    // Skip destructive DELETEs unless allowed
    if (
      skipDeletes &&
      endpoint.method === 'DELETE' &&
      !/test|sample|cleanup/i.test(endpoint.path)
    ) {
      results.push({ endpoint, result: { skipped: true, reason: 'Skipped destructive DELETE' } });
      continue;
    }
    // For parameterized endpoints, try to create/use valid test data
    // e.g., for /api/accounts/{accountId}, create an account and use its ID
    let paramOverrides = {};
    if (endpoint.path.includes('{accountId}')) {
      // Create an account if needed
      if (!runAllEndpointTests._testAccountId) {
        const createRes = await runEndpointTest({
          ...endpoint,
          method: 'POST',
          path: '/api/accounts',
          requestBody: {
            name: 'Test Account',
            accountType: 'CHECKING',
            balance: 1000.0
          }
        }, spec, authToken);
        runAllEndpointTests._testAccountId = createRes.response?.data?.id || 1;
      }
      paramOverrides.accountId = runAllEndpointTests._testAccountId;
    }
    if (endpoint.path.includes('{debtId}')) {
      // Create a debt if needed
      if (!runAllEndpointTests._testDebtId) {
        const createRes = await runEndpointTest({
          ...endpoint,
          method: 'POST',
          path: '/api/debts',
          requestBody: {
            name: 'Test Debt',
            debtType: 'credit_card',
            originalAmount: 1000.0
          }
        }, spec, authToken);
        runAllEndpointTests._testDebtId = createRes.response?.data?.id || 1;
      }
      paramOverrides.debtId = runAllEndpointTests._testDebtId;
    }
    if (endpoint.path.includes('{id}')) {
      // Use test account or debt ID if available
      paramOverrides.id = runAllEndpointTests._testAccountId || runAllEndpointTests._testDebtId || 1;
    }
    // Build params with overrides
    const params = { ...buildParams(endpoint), ...paramOverrides };
    const url = fillPathParams(endpoint.path, params);
    // Build request body
    let body;
    if (['POST', 'PUT', 'PATCH'].includes(endpoint.method)) {
      body = JSON.stringify(buildRequestPayload(endpoint, spec));
    }
    // Run the test
    const headers = { 'Content-Type': 'application/json' };
    if (endpoint.security && endpoint.security.length > 0 && authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    let fullUrl = `${API_BASE_URL}${url}`;
    // Add query params
    const queryParams = Object.entries(params)
      .filter(([k, v]) => endpoint.parameters.find(p => p.name === k && p.in === 'query'))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    if (queryParams) {
      fullUrl += (fullUrl.includes('?') ? '&' : '?') + queryParams;
    }
    try {
      const res = await fetch(fullUrl, {
        method: endpoint.method,
        headers,
        body,
      });
      const result = {
        status: res.status,
        ok: res.ok,
        url: fullUrl,
        method: endpoint.method,
        requestBody: body ? JSON.parse(body) : undefined,
        response: null,
      };
      try {
        result.response = await res.json();
      } catch {
        result.response = await res.text();
      }
      results.push({ endpoint, result });
    } catch (err) {
      results.push({ endpoint, result: { status: 0, ok: false, url: fullUrl, method: endpoint.method, error: err.message } });
    }
  }
  return results;
}; 