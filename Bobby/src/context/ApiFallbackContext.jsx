import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

const ApiFallbackContext = createContext();

/**
 * Shows the "backend unreachable" prompt and reports the user's choice:
 * 'mock', 'retry' or 'cancel'. api.js decides what to do with it, and shares
 * one prompt between requests that fail at the same time.
 */
export const ApiFallbackProvider = ({ children }) => {
  const [showFallbackPrompt, setShowFallbackPrompt] = useState(false);
  const [errorDetails, setErrorDetails] = useState(null);
  const resolveRef = useRef(null);

  const promptForFallback = useCallback((error) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setErrorDetails(error);
      setShowFallbackPrompt(true);
    });
  }, []);

  const answer = (choice) => {
    setShowFallbackPrompt(false);
    setErrorDetails(null);
    const resolve = resolveRef.current;
    resolveRef.current = null;
    if (resolve) {
      resolve(choice);
    }
  };

  const value = {
    showFallbackPrompt,
    errorDetails,
    promptForFallback,
    handleUseMockApi: () => answer('mock'),
    handleRetryRealApi: () => answer('retry'),
    handleCancel: () => answer('cancel'),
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
