import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import * as api from '../../utils/api';
import { renderWithProviders, resolveAllApis } from '../../test/utils';
import Analytics from '../Analytics';

vi.mock('../../utils/api');

describe('Analytics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAllApis(api, { status: 'SUCCESS', data: {} });
    api.accountAPI.getAccounts.mockResolvedValue({ status: 'SUCCESS', data: [] });
    api.analyticsAPI.getTransactionAnalytics.mockResolvedValue({ status: 'SUCCESS', data: [] });
    api.analyticsAPI.getAccountAnalytics.mockResolvedValue({ status: 'SUCCESS', data: [] });
  });

  it('renders spending by category and account balances', async () => {
    api.transactionAPI.getSpendingByCategory.mockResolvedValue({
      status: 'SUCCESS',
      data: { Food: 400, Rent: 1200, Transportation: 200 },
    });
    api.transactionAPI.getTransactionSummary.mockResolvedValue({
      status: 'SUCCESS',
      data: { monthlyIncome: 3000, monthlyExpenses: 1800 },
    });
    api.accountAPI.getAccounts.mockResolvedValue({
      status: 'SUCCESS',
      data: [
        { id: 1, name: 'Main Checking', balance: 2500, accountType: 'CHECKING' },
        { id: 2, name: 'Savings Account', balance: 5000, accountType: 'SAVINGS' },
      ],
    });

    renderWithProviders(<Analytics />);

    expect(await screen.findByText('Spending by Category')).toBeInTheDocument();
    expect(screen.getByText('Account Balances')).toBeInTheDocument();
    expect(screen.getAllByText('Food').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rent').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Main Checking').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Savings Account').length).toBeGreaterThan(0);
    // Net worth is the sum of the account balances
    expect(screen.getAllByText('$7,500.00').length).toBeGreaterThan(0);
    // (3000 - 1800) / 3000 = 40%
    expect(screen.getAllByText('40.0%').length).toBeGreaterThan(0);
  });

  it('shows empty states when every analytics request fails', async () => {
    const failure = new Error('API error');
    Object.values(api.analyticsAPI).forEach((fn) => fn.mockRejectedValue?.(failure));
    api.transactionAPI.getTransactionSummary.mockRejectedValue(failure);
    api.transactionAPI.getSpendingByCategory.mockRejectedValue(failure);
    api.dashboardAPI.getDashboardSummary.mockRejectedValue(failure);
    api.accountAPI.getAccounts.mockRejectedValue(failure);

    renderWithProviders(<Analytics />);

    expect(await screen.findByText(/no spending data available/i)).toBeInTheDocument();
    expect(screen.getByText(/no accounts available/i)).toBeInTheDocument();
  });

  it('shows zero values and a savings tip when there is no data', async () => {
    renderWithProviders(<Analytics />);

    expect(await screen.findByText(/no spending data available/i)).toBeInTheDocument();
    expect(screen.getAllByText('$0.00').length).toBeGreaterThan(0);
    expect(screen.getByText(/consider increasing your savings rate/i)).toBeInTheDocument();
  });
});
