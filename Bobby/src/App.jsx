import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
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

function App() {
  return (
    <ErrorBoundary>
    <AuthProvider>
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
              path="/full-api-test" 
              element={
                <ProtectedRoute>
                  <FullAPITestSuite />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
