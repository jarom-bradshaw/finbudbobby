import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DebtManagement from '../DebtManagement';
import { AuthProvider } from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../utils/api', () => ({
  debtAPI: {
    getDebts: vi.fn(),
    createDebt: vi.fn(),
    updateDebt: vi.fn(),
    deleteDebt: vi.fn(),
  }
}));

const renderWithProviders = (ui) => render(
  <BrowserRouter>
    <AuthProvider>{ui}</AuthProvider>
  </BrowserRouter>
);

describe('DebtManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders debts list', async () => {
    const { debtAPI } = await import('../../utils/api');
    debtAPI.getDebts.mockResolvedValue({ status: 'SUCCESS', data: [
      { id: 1, name: 'Credit Card', amount: 2000, paid: 500 },
      { id: 2, name: 'Car Loan', amount: 10000, paid: 2000 }
    ] });
    renderWithProviders(<DebtManagement />);
    expect(await screen.findByText(/credit card/i)).toBeTruthy();
    expect(screen.getByText(/car loan/i)).toBeTruthy();
  });

  it('allows adding a debt', async () => {
    const { debtAPI } = await import('../../utils/api');
    debtAPI.getDebts.mockResolvedValueOnce({ status: 'SUCCESS', data: [] })
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [
        { id: 1, name: 'Credit Card', amount: 2000, paid: 0 }
      ] });
    debtAPI.createDebt.mockResolvedValue({ status: 'SUCCESS', data: { id: 1, name: 'Credit Card', amount: 2000, paid: 0 } });
    renderWithProviders(<DebtManagement />);
    userEvent.click(await screen.findByRole('button', { name: /add debt/i }));
    userEvent.type(screen.getByLabelText(/debt name/i), 'Credit Card');
    userEvent.type(screen.getByLabelText(/amount/i), '2000');
    userEvent.click(screen.getByRole('button', { name: /create debt/i }));
    expect(await screen.findByText(/credit card/i)).toBeTruthy();
  });

  it('allows editing a debt', async () => {
    const { debtAPI } = await import('../../utils/api');
    debtAPI.getDebts.mockResolvedValue({ status: 'SUCCESS', data: [
      { id: 1, name: 'Credit Card', amount: 2000, paid: 500 }
    ] });
    debtAPI.updateDebt.mockResolvedValue({ status: 'SUCCESS', data: { id: 1, name: 'Visa', amount: 2500, paid: 500 } });
    renderWithProviders(<DebtManagement />);
    userEvent.click(await screen.findByRole('button', { name: /edit/i }));
    userEvent.clear(screen.getByLabelText(/debt name/i));
    userEvent.type(screen.getByLabelText(/debt name/i), 'Visa');
    userEvent.clear(screen.getByLabelText(/amount/i));
    userEvent.type(screen.getByLabelText(/amount/i), '2500');
    userEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(await screen.findByText(/visa/i)).toBeTruthy();
  });

  it('allows deleting a debt', async () => {
    const { debtAPI } = await import('../../utils/api');
    debtAPI.getDebts.mockResolvedValueOnce({ status: 'SUCCESS', data: [
      { id: 1, name: 'Credit Card', amount: 2000, paid: 500 }
    ] })
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [] });
    debtAPI.deleteDebt.mockResolvedValue({ status: 'SUCCESS' });
    renderWithProviders(<DebtManagement />);
    userEvent.click(await screen.findByRole('button', { name: /delete/i }));
    userEvent.click(screen.getByRole('button', { name: /confirm/i }));
    await waitFor(() => expect(screen.queryByText(/credit card/i)).toBeNull());
  });

  it('shows error if debt API fails', async () => {
    const { debtAPI } = await import('../../utils/api');
    debtAPI.getDebts.mockRejectedValue({ response: { data: { error: 'API error' } } });
    renderWithProviders(<DebtManagement />);
    expect(await screen.findByText(/failed to load debts/i)).toBeTruthy();
  });
}); 