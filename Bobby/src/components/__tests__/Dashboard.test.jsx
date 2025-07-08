import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Dashboard from '../Dashboard';

// Mock the API calls
vi.mock('../../utils/api', () => ({
  accountAPI: {
    getAccounts: vi.fn(),
    createAccount: vi.fn(),
  },
  transactionAPI: {
    getTransactions: vi.fn(),
    getSpendingByCategory: vi.fn(),
    createTransaction: vi.fn(),
  },
}));

const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders dashboard with loading state initially', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders dashboard title when loaded', async () => {
    // Mock successful API responses
    const { accountAPI, transactionAPI } = await import('../../utils/api');
    accountAPI.getAccounts.mockResolvedValue({
      status: 'SUCCESS',
      data: []
    });
    transactionAPI.getTransactions.mockResolvedValue({
      status: 'SUCCESS',
      data: []
    });
    transactionAPI.getSpendingByCategory.mockResolvedValue({
      status: 'SUCCESS',
      data: {}
    });

    renderWithProviders(<Dashboard />);
    
    // Wait for loading to complete and check for dashboard content
    // This will fall back to mock data since no real data is returned
    expect(await screen.findByText(/dashboard/i)).toBeInTheDocument();
  });
}); 