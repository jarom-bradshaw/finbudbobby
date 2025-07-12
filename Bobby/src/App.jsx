import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ApiFallbackProvider, useApiFallback } from './context/ApiFallbackContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import BudgetManagement from './components/BudgetManagement';
import GoalTracking from './components/GoalTracking';
import Analytics from './components/Analytics';
import Accessibility from './components/Accessibility';
import PWAFeatures from './components/PWAFeatures';
import InvestmentManagement from './components/InvestmentManagement';
import DebtManagement from './components/DebtManagement';
import APITest from './components/APITest';
import SchemaValidationTest from './components/SchemaValidationTest';
import ErrorBoundary from './components/ErrorBoundary';
import FullAPITestSuite from './components/FullAPITestSuite';
import ProfileManagement from './components/ProfileManagement';
import Notifications from './components/Notifications';
import ApiFallbackModal from './components/ApiFallbackModal';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store';
import { setFallbackPrompt } from './utils/api';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Public Route component (redirect to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

// AppContent component that includes the API fallback modal
const AppContent = () => {
  const { promptForFallback } = useApiFallback();
  
  // Set up the fallback prompt function
  React.useEffect(() => {
    setFallbackPrompt(promptForFallback);
  }, [promptForFallback]);
  
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/chat" 
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/budget" 
            element={
              <ProtectedRoute>
                <BudgetManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/goals" 
            element={
              <ProtectedRoute>
                <GoalTracking />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/analytics" 
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/accessibility" 
            element={
              <ProtectedRoute>
                <Accessibility />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pwa" 
            element={
              <ProtectedRoute>
                <PWAFeatures />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/investments" 
            element={
              <ProtectedRoute>
                <InvestmentManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/debts" 
            element={
              <ProtectedRoute>
                <DebtManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/api-test" 
            element={
              <ProtectedRoute>
                <APITest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/schema-test" 
            element={
              <ProtectedRoute>
                <SchemaValidationTest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/schema-validation" 
            element={
              <ProtectedRoute>
                <SchemaValidationTest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/full-api-test-suite" 
            element={
              <ProtectedRoute>
                <FullAPITestSuite />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfileManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/notifications" 
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } 
          />
        </Routes>
        <ApiFallbackModal />
      </div>
    </Router>
  );
};

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ErrorBoundary>
          <AuthProvider>
            <ApiFallbackProvider>
              <AppContent />
            </ApiFallbackProvider>
          </AuthProvider>
        </ErrorBoundary>
      </PersistGate>
    </Provider>
  );
}

export default App;
