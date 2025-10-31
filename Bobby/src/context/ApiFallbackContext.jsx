import React, { createContext, useContext, useState } from 'react';

const ApiFallbackContext = createContext();

export const ApiFallbackProvider = ({ children }) => {
  const [showFallbackPrompt, setShowFallbackPrompt] = useState(false);
  const [pendingApiCall, setPendingApiCall] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);

  const promptForFallback = (realApiCall, mockApiCall, error) => {
    return new Promise((resolve) => {
      setErrorDetails(error);
      setPendingApiCall({ realApiCall, mockApiCall, resolve });
      setShowFallbackPrompt(true);
    });
  };

  const handleUseMockApi = async () => {
    setShowFallbackPrompt(false);
    if (pendingApiCall) {
      try {
        const result = await pendingApiCall.mockApiCall();
        pendingApiCall.resolve(result);
      } catch (error) {
        pendingApiCall.resolve({ error: 'Mock API also failed' });
      }
      setPendingApiCall(null);
      setErrorDetails(null);
    }
  };

  const handleRetryRealApi = async () => {
    setShowFallbackPrompt(false);
    if (pendingApiCall) {
      try {
        const result = await pendingApiCall.realApiCall();
        pendingApiCall.resolve(result);
      } catch (error) {
        // If retry also fails, show the prompt again
        setErrorDetails(error);
        setPendingApiCall({ ...pendingApiCall, resolve: pendingApiCall.resolve });
        setShowFallbackPrompt(true);
      }
    }
  };

  const handleCancel = () => {
    setShowFallbackPrompt(false);
    if (pendingApiCall) {
      pendingApiCall.resolve({ error: 'Operation cancelled by user' });
      setPendingApiCall(null);
      setErrorDetails(null);
    }
  };

  const value = {
    showFallbackPrompt,
    errorDetails,
    promptForFallback,
    handleUseMockApi,
    handleRetryRealApi,
    handleCancel,
  };

  return (
    <ApiFallbackContext.Provider value={value}>
      {children}
    </ApiFallbackContext.Provider>
  );
};

export const useApiFallback = () => {
  const context = useContext(ApiFallbackContext);
  if (!context) {
    throw new Error('useApiFallback must be used within an ApiFallbackProvider');
  }
  return context;
}; 