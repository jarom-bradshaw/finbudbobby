import React from 'react';
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, userAPI } from '../utils/api';

const AuthContext = createContext();

// Mock mode flag - set to true to bypass backend authentication
const MOCK_MODE = false;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (MOCK_MODE) {
      // Mock user data for testing
      setUser({
        id: 1,
        username: 'demo',
        email: 'demo@example.com',
        name: 'Demo User',
        firstName: 'Demo',
        lastName: 'User'
      });
      setLoading(false);
    } else {
      // Check if user is already logged in
      const token = localStorage.getItem('authToken');
      if (token) {
        // Try to get user profile
        refreshProfile().finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }
  }, []);

  const login = async (credentials) => {
    try {
      console.log('Attempting backend login with credentials:', credentials);
      const response = await authAPI.login(credentials);
      console.log('Backend login response:', response);
      console.log('Backend login response data:', response.data);
      
      // Check if login was successful - the response structure is {status, message, data, timestamp}
      if (response.status === 'SUCCESS') {
        // Store the JWT token
        if (response.data && response.data.token) {
          localStorage.setItem('authToken', response.data.token);
        }
        
        // Create a user object from the response
        const userData = {
          id: 1, // We'll get this from profile later
          username: credentials.email.split('@')[0],
          email: credentials.email,
          name: credentials.email.split('@')[0].charAt(0).toUpperCase() + credentials.email.split('@')[0].slice(1)
        };
        
        setUser(userData);
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.message || 'Login failed' 
        };
      }
      
    } catch (error) {
      console.error('Login error:', error);
      console.error('Error response:', error.response);
      
      // Extract validation error details
      const errorData = error.response?.data;
      if (errorData?.details) {
        // Format validation errors
        const validationErrors = Object.entries(errorData.details)
          .map(([field, message]) => `${field}: ${message}`)
          .join(', ');
        return { 
          success: false, 
          error: validationErrors || errorData.error || 'Login failed. Please check your credentials.' 
        };
      }
      
      return { 
        success: false, 
        error: errorData?.message || errorData?.error || 'Login failed. Please check your credentials.' 
      };
    }
  };

  const register = async (userData) => {
    if (MOCK_MODE) {
      // Mock registration for testing
      console.log('Mock registration with userData:', userData);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return { success: true };
    }
    
    try {
      const response = await authAPI.register(userData);
      console.log('Registration response:', response);
      
      if (response.status === 'SUCCESS') {
        // Store the JWT token if provided
        if (response.data && response.data.token) {
          localStorage.setItem('authToken', response.data.token);
        }
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.message || 'Registration failed' 
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Extract validation error details
      const errorData = error.response?.data;
      if (errorData?.details) {
        // Format validation errors
        const validationErrors = Object.entries(errorData.details)
          .map(([field, message]) => `${field}: ${message}`)
          .join(', ');
        return { 
          success: false, 
          error: validationErrors || errorData.error || 'Registration failed' 
        };
      }
      
      return { 
        success: false, 
        error: errorData?.message || errorData?.error || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authToken');
    authAPI.logout().catch(() => {}); // Fire and forget
  };

  const refreshProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      if (response.status === 'SUCCESS') {
        setUser(response.data);
        return { success: true };
      } else {
        setUser(null);
        return { success: false };
      }
    } catch (error) {
      console.warn('Profile refresh failed:', error.response?.status);
      setUser(null);
      localStorage.removeItem('authToken');
      return { success: false };
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    refreshProfile,
    isAuthenticated: !!user,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Move useAuth hook definition here to fix Fast Refresh
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 