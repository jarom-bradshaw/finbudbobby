import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../../utils/api';
import { renderWithProviders, resolveAllApis } from '../../test/utils';
import DebtManagement from '../DebtManagement';

vi.mock('../../utils/api');

const creditCard = {
  id: 1, name: 'Credit Card', debtType: 'credit_card', originalAmount: 2000,
  currentBalance: 1500, interestRate: 19.9, minimumPayment: 60, status: 'active',
};
const carLoan = {
  id: 2, name: 'Car Loan', debtType: 'auto_loan', originalAmount: 10000,
  currentBalance: 8000, interestRate: 5.5, minimumPayment: 250, status: 'active',
};

const debtsResponse = (...debts) => ({ status: 'SUCCESS', data: debts });

describe('DebtManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAllApis(api);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the debts list', async () => {
    api.debtAPI.getDebts.mockResolvedValue(debtsResponse(creditCard, carLoan));

    renderWithProviders(<DebtManagement />);

    expect(await screen.findByRole('heading', { name: 'Credit Card' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Car Loan' })).toBeInTheDocument();
  });

  it('adds a debt', async () => {
    const user = userEvent.setup();
    api.debtAPI.getDebts
      .mockResolvedValueOnce(debtsResponse())
      .mockResolvedValue(debtsResponse(creditCard));
    api.debtAPI.createDebt.mockResolvedValue({ status: 'SUCCESS', data: creditCard });

    renderWithProviders(<DebtManagement />);

    await screen.findByText(/no debts tracked yet/i);
    await user.click(screen.getAllByRole('button', { name: 'Add Debt' })[0]);
    await user.type(screen.getByLabelText('Debt Name'), 'Credit Card');
    await user.type(screen.getByLabelText('Original Amount'), '2000');
    await user.click(screen.getByRole('button', { name: 'Create Debt' }));

    expect(await screen.findByRole('heading', { name: 'Credit Card' })).toBeInTheDocument();
    expect(api.debtAPI.createDebt).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Credit Card', originalAmount: 2000 })
    );
  });

  it('edits a debt', async () => {
    const user = userEvent.setup();
    const visa = { ...creditCard, name: 'Visa' };
    api.debtAPI.getDebts
      .mockResolvedValueOnce(debtsResponse(creditCard))
      .mockResolvedValue(debtsResponse(visa));
    api.debtAPI.updateDebt.mockResolvedValue({ status: 'SUCCESS', data: visa });

    renderWithProviders(<DebtManagement />);

    await screen.findByRole('heading', { name: 'Credit Card' });
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const nameInput = screen.getByLabelText('Debt Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Visa');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading', { name: 'Visa' })).toBeInTheDocument();
    expect(api.debtAPI.updateDebt).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'Visa' }));
  });

  it('deletes a debt after confirmation', async () => {
    const user = userEvent.setup();
    api.debtAPI.getDebts
      .mockResolvedValueOnce(debtsResponse(creditCard))
      .mockResolvedValue(debtsResponse());
    api.debtAPI.deleteDebt.mockResolvedValue({ status: 'SUCCESS' });

    renderWithProviders(<DebtManagement />);

    await screen.findByRole('heading', { name: 'Credit Card' });
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(window.confirm).toHaveBeenCalled();
    expect(api.debtAPI.deleteDebt).toHaveBeenCalledWith(1);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Credit Card' })).not.toBeInTheDocument()
    );
  });

  it('shows an error when debts fail to load', async () => {
    api.debtAPI.getDebts.mockRejectedValue({ response: { data: { error: 'API error' } } });

    renderWithProviders(<DebtManagement />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load debts: API error');
  });
});
