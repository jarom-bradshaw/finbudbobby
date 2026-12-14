import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import * as api from '../../utils/api';
import { renderWithProviders, resolveAllApis } from '../../test/utils';
import Dashboard from '../Dashboard';

vi.mock('../../utils/api');

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAllApis(api);
  });

  it('shows a loading skeleton while data loads', () => {
    const { container } = renderWithProviders(<Dashboard />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders the heading once data has loaded', async () => {
    renderWithProviders(<Dashboard />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });

  it('shows accounts that finish loading after the dashboard data', async () => {
    api.accountAPI.getAccounts.mockResolvedValue({
      status: 'SUCCESS',
      data: [{ id: 1, name: 'Main Checking', accountType: 'CHECKING', balance: 2500 }],
    });

    renderWithProviders(<Dashboard />);

    expect((await screen.findAllByText('Main Checking')).length).toBeGreaterThan(0);
    expect(screen.queryByText(/no accounts yet/i)).not.toBeInTheDocument();
  });

  it('shows the empty state when there are no accounts', async () => {
    renderWithProviders(<Dashboard />);
    expect(await screen.findByText(/no accounts yet/i)).toBeInTheDocument();
  });
});
