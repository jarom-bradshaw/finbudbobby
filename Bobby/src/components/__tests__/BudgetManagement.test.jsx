import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../../utils/api';
import { renderWithProviders, resolveAllApis } from '../../test/utils';
import BudgetManagement from '../BudgetManagement';

vi.mock('../../utils/api');

const groceries = { id: 1, name: 'Groceries', category: 'Food', amount: 500, spent: 200, period: 'monthly' };
const utilities = { id: 2, name: 'Utilities', category: 'Utilities', amount: 300, spent: 100, period: 'monthly' };

const budgetsResponse = (...budgets) => ({ status: 'SUCCESS', data: budgets });

const fillBudgetForm = async (user) => {
  await user.type(screen.getByLabelText('Budget Name'), 'Utilities');
  await user.selectOptions(screen.getByLabelText('Category'), 'Utilities');
  await user.type(screen.getByLabelText('Amount'), '300');
  await user.selectOptions(screen.getByLabelText('Period'), 'monthly');
};

describe('BudgetManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAllApis(api);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a loading skeleton initially', () => {
    api.budgetAPI.getBudgets.mockReturnValue(new Promise(() => {}));
    const { container } = renderWithProviders(<BudgetManagement />);
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders budgets and the summary totals', async () => {
    api.budgetAPI.getBudgets.mockResolvedValue(budgetsResponse(groceries, utilities));

    renderWithProviders(<BudgetManagement />);

    expect(await screen.findByRole('heading', { level: 3, name: 'Groceries' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Utilities' })).toBeInTheDocument();
    expect(screen.getByText('$800')).toBeInTheDocument(); // total budget
    expect(screen.getByText('$300')).toBeInTheDocument(); // total spent
  });

  it('renders a budget that has no spending yet', async () => {
    api.budgetAPI.getBudgets.mockResolvedValue(budgetsResponse({ ...groceries, spent: undefined }));

    renderWithProviders(<BudgetManagement />);

    expect(await screen.findByRole('heading', { level: 3, name: 'Groceries' })).toBeInTheDocument();
    expect(screen.getByText('Remaining: $500')).toBeInTheDocument();
  });

  it('adds a budget', async () => {
    const user = userEvent.setup();
    api.budgetAPI.getBudgets
      .mockResolvedValueOnce(budgetsResponse(groceries))
      .mockResolvedValue(budgetsResponse(groceries, utilities));
    api.budgetAPI.createBudget.mockResolvedValue({ status: 'SUCCESS', data: utilities });

    renderWithProviders(<BudgetManagement />);

    await screen.findByRole('heading', { level: 3, name: 'Groceries' });
    await user.click(screen.getByRole('button', { name: 'Add Budget' }));
    await fillBudgetForm(user);
    await user.click(screen.getByRole('button', { name: 'Create Budget' }));

    expect(await screen.findByRole('heading', { level: 3, name: 'Utilities' })).toBeInTheDocument();
    expect(api.budgetAPI.createBudget).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Utilities', category: 'Utilities', amount: 300, period: 'monthly' })
    );
  });

  it('shows an error if adding a budget fails', async () => {
    const user = userEvent.setup();
    api.budgetAPI.getBudgets.mockResolvedValue(budgetsResponse());
    api.budgetAPI.createBudget.mockRejectedValue({ response: { data: { error: 'API error' } } });

    renderWithProviders(<BudgetManagement />);

    await screen.findByText(/no budgets created yet/i);
    await user.click(screen.getByRole('button', { name: 'Add Budget' }));
    await fillBudgetForm(user);
    await user.click(screen.getByRole('button', { name: 'Create Budget' }));

    expect(await screen.findByText('Failed to save budget: API error')).toBeInTheDocument();
  });

  it('deletes a budget after confirmation', async () => {
    const user = userEvent.setup();
    api.budgetAPI.getBudgets
      .mockResolvedValueOnce(budgetsResponse(groceries, utilities))
      .mockResolvedValue(budgetsResponse(utilities));
    api.budgetAPI.deleteBudget.mockResolvedValue({ status: 'SUCCESS' });

    renderWithProviders(<BudgetManagement />);

    await screen.findByRole('heading', { level: 3, name: 'Groceries' });
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(api.budgetAPI.deleteBudget).toHaveBeenCalledWith(1);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { level: 3, name: 'Groceries' })).not.toBeInTheDocument()
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Utilities' })).toBeInTheDocument();
  });

  it('shows an error if deleting a budget fails', async () => {
    const user = userEvent.setup();
    api.budgetAPI.getBudgets.mockResolvedValue(budgetsResponse(groceries));
    api.budgetAPI.deleteBudget.mockRejectedValue({ response: { data: { error: 'Delete error' } } });

    renderWithProviders(<BudgetManagement />);

    await screen.findByRole('heading', { level: 3, name: 'Groceries' });
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Failed to delete budget: Delete error')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Groceries' })).toBeInTheDocument();
  });
});
