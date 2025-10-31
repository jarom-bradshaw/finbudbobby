import React from 'react';
import { useApiFallback } from '../context/ApiFallbackContext';

const ApiFallbackModal = () => {
  const {
    showFallbackPrompt,
    errorDetails,
    handleUseMockApi,
    handleRetryRealApi,
    handleCancel,
  } = useApiFallback();

  if (!showFallbackPrompt) {
    return null;
  }

  const getErrorMessage = () => {
    if (!errorDetails) return 'Unknown error occurred';
    
    if (errorDetails.response?.status === 401) {
      return 'Authentication failed. Please log in again.';
    }
    
    if (errorDetails.response?.status === 404) {
      return 'The requested resource was not found.';
    }
    
    if (errorDetails.response?.status >= 500) {
      return 'Server error. The backend service may be down.';
    }
    
    if (errorDetails.message?.includes('fetch')) {
      return 'Network error. Unable to connect to the backend server.';
    }
    
    return errorDetails.message || 'An unexpected error occurred';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex items-center mb-4">
          <div className="flex-shrink-0">
            <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-gray-900">
              Backend Connection Failed
            </h3>
          </div>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-3">
            The real backend API is not responding. What would you like to do?
          </p>
          
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-sm text-red-800">
              <strong>Error:</strong> {getErrorMessage()}
            </p>
            {errorDetails?.response?.status && (
              <p className="text-xs text-red-600 mt-1">
                Status: {errorDetails.response.status}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <button
            onClick={handleRetryRealApi}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Retry Real API
          </button>
          
          <button
            onClick={handleUseMockApi}
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Use Mock Data
          </button>
          
          <button
            onClick={handleCancel}
            className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Cancel
          </button>
        </div>
        
        <div className="mt-4 text-xs text-gray-500">
          <p><strong>Mock Data:</strong> Uses simulated data for demonstration purposes.</p>
          <p><strong>Real API:</strong> Connects to your actual backend server.</p>
        </div>
      </div>
    </div>
  );
};

export default ApiFallbackModal; 