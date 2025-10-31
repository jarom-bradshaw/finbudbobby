// Error handling utility with user-friendly messages and retry mechanisms

export const ErrorTypes = {
  NETWORK: 'NETWORK',
  AUTHENTICATION: 'AUTHENTICATION',
  VALIDATION: 'VALIDATION',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN'
};

export const getUserFriendlyMessage = (error) => {
  if (!error) return 'An unexpected error occurred.';

  // Network errors
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }

  // Authentication errors
  if (error.response?.status === 401) {
    return 'Your session has expired. Please log in again.';
  }

  if (error.response?.status === 403) {
    return 'You don\'t have permission to perform this action.';
  }

  // Validation errors
  if (error.response?.status === 400) {
    const message = error.response?.data?.message;
    if (message) {
      return message;
    }
    return 'Please check your input and try again.';
  }

  // Server errors
  if (error.response?.status >= 500) {
    return 'The server is experiencing issues. Please try again later.';
  }

  // Default error message
  return error.message || 'An unexpected error occurred. Please try again.';
};

export const getErrorType = (error) => {
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
    return ErrorTypes.NETWORK;
  }
  
  if (error.response?.status === 401 || error.response?.status === 403) {
    return ErrorTypes.AUTHENTICATION;
  }
  
  if (error.response?.status === 400) {
    return ErrorTypes.VALIDATION;
  }
  
  if (error.response?.status >= 500) {
    return ErrorTypes.SERVER;
  }
  
  return ErrorTypes.UNKNOWN;
};

export const shouldRetry = (error, retryCount = 0) => {
  const maxRetries = 3;
  const errorType = getErrorType(error);
  
  // Don't retry if we've already tried too many times
  if (retryCount >= maxRetries) {
    return false;
  }
  
  // Retry network errors and server errors
  if (errorType === ErrorTypes.NETWORK || errorType === ErrorTypes.SERVER) {
    return true;
  }
  
  // Don't retry authentication or validation errors
  return false;
};

export const getRetryDelay = (retryCount) => {
  // Exponential backoff: 1s, 2s, 4s
  return Math.min(1000 * Math.pow(2, retryCount), 10000);
};

export const withRetry = async (apiCall, maxRetries = 3) => {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      lastError = error;
      
      if (!shouldRetry(error, attempt)) {
        throw error;
      }
      
      if (attempt < maxRetries) {
        const delay = getRetryDelay(attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
};

export const logError = (error, context = '') => {
  const errorInfo = {
    message: error.message,
    status: error.response?.status,
    url: error.config?.url,
    method: error.config?.method,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error logged:', errorInfo);
  }
  
  // In production, you might want to send this to an error tracking service
  // like Sentry, LogRocket, etc.
  
  return errorInfo;
}; 