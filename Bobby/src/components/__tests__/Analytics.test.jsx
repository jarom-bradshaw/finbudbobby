import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Analytics from '../Analytics';
import { AuthProvider } from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../utils/api', () => ({
  authAPI: {
    getAnalytics: vi.fn(),
    getTransactionAnalytics: vi.fn(),
    getSpendingAnalytics: vi.fn(),
    getAccountAnalytics: vi.fn(),
    getTransactionSummary: vi.fn(),
    getSpendingByCategory: vi.fn(),
    getDashboardSummary: vi.fn(),
    getAccounts: vi.fn(),
  }
}));

const renderWithProviders = (ui) => render(
  <BrowserRouter>
    <AuthProvider>{ui}</AuthProvider>
  </BrowserRouter>
);

describe('Analytics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders analytics charts and summaries', async () => {
    const { authAPI } = await import('../../utils/api');
    
    // Mock all analytics endpoints with comprehensive data
    authAPI.getAnalytics.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: {
        netWorthChange: 5.2,
        incomeChange: 2.1,
        expenseChange: -1.5,
        savingsRateChange: 3.0
      }
    });
    
    authAPI.getTransactionAnalytics.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: [
        { id: 1, type: 'deposit', amount: 1000, description: 'Salary', transactionDate: '2024-01-15T10:00:00Z' },
        { id: 2, type: 'withdraw', amount: 50, description: 'Grocery shopping', transactionDate: '2024-01-14T15:30:00Z' }
      ]
    });
    
    authAPI.getSpendingAnalytics.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: { 'Food': 200, 'Transportation': 150, 'Entertainment': 100 }
    });
    
    authAPI.getAccountAnalytics.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: [
        { id: 1, name: 'Checking', balance: 2500, accountType: 'CHECKING' },
        { id: 2, name: 'Savings', balance: 5000, accountType: 'SAVINGS' }
      ]
    });
    
    authAPI.getTransactionSummary.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: {
        monthlyIncome: 3000,
        monthlyExpenses: 1800
      }
    });
    
    authAPI.getSpendingByCategory.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: {
        'Food': 400,
        'Rent': 1200,
        'Transportation': 200,
        'Entertainment': 150
      }
    });
    
    authAPI.getDashboardSummary.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: {
        totalAccounts: 2,
        totalTransactions: 15
      }
    });
    
    authAPI.getAccounts.mockResolvedValue({ 
      status: 'SUCCESS', 
      data: [
        { id: 1, name: 'Main Checking', balance: 2500, accountType: 'CHECKING' },
        { id: 2, name: 'Savings Account', balance: 5000, accountType: 'SAVINGS' }
      ]
    });

    renderWithProviders(<Analytics />);
    
    // Wait for loading to complete and check for analytics content
    expect(await screen.findByText(/analytics & insights/i)).toBeTruthy();
    expect(screen.getByText(/spending by category/i)).toBeTruthy();
    expect(screen.getByText(/account balances/i)).toBeTruthy();
    expect(screen.getByText(/food/i)).toBeTruthy();
    expect(screen.getByText(/rent/i)).toBeTruthy();
    expect(screen.getByText(/main checking/i)).toBeTruthy();
    expect(screen.getByText(/savings account/i)).toBeTruthy();
  });

  it('shows error if analytics API fails', async () => {
    const { authAPI } = await import('../../utils/api');
    authAPI.getAnalytics.mockRejectedValue(new Error('API error'));
    renderWithProviders(<Analytics />);
    expect(await screen.findByText(/failed to load analytics data/i)).toBeTruthy();
  });

  it('shows zero values when no analytics data is available', async () => {
    const { authAPI } = await import('../../utils/api');
    
    // Mock all endpoints to return empty data
    authAPI.getAnalytics.mockResolvedValue({ status: 'SUCCESS', data: {} });
    authAPI.getTransactionAnalytics.mockResolvedValue({ status: 'SUCCESS', data: [] });
    authAPI.getSpendingAnalytics.mockResolvedValue({ status: 'SUCCESS', data: {} });
    authAPI.getAccountAnalytics.mockResolvedValue({ status: 'SUCCESS', data: [] });
    authAPI.getTransactionSummary.mockResolvedValue({ status: 'SUCCESS', data: {} });
    authAPI.getSpendingByCategory.mockResolvedValue({ status: 'SUCCESS', data: {} });
    authAPI.getDashboardSummary.mockResolvedValue({ status: 'SUCCESS', data: {} });
    authAPI.getAccounts.mockResolvedValue({ status: 'SUCCESS', data: [] });

    renderWithProviders(<Analytics />);
    
    // Wait for loading to complete and check for zero values
    expect(await screen.findByText(/analytics & insights/i)).toBeTruthy();
    expect(screen.getAllByText(/\$0\.00/).length).toBeGreaterThan(0); // Net worth and others
    expect(screen.getByText(/0%/)).toBeTruthy(); // Savings rate
    expect(screen.getByText(/no spending data available/i)).toBeTruthy();
    expect(screen.getByText(/no accounts available/i)).toBeTruthy();
    expect(screen.getByText(/consider increasing your savings rate/i)).toBeTruthy();
  });
}); 