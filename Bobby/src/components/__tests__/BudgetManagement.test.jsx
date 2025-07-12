/// <reference types="vitest/globals" />
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import BudgetManagement from '../BudgetManagement';
import { AuthProvider } from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';

vi.mock('../../utils/api', () => ({
  budgetAPI: {
    getBudgets: vi.fn()
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [
        { id: 1, name: 'Groceries', amount: 500, spent: 200, period: 'monthly' }
      ] })
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [
        { id: 1, name: 'Groceries', amount: 500, spent: 200, period: 'monthly' },
        { id: 2, name: 'Utilities', amount: 300, spent: 100, period: 'monthly' }
      ] }),
    createBudget: vi.fn().mockResolvedValue({ status: 'SUCCESS', data: { id: 2, name: 'Utilities', amount: 300, spent: 100, period: 'monthly' } }),
  }
}));

// Basic smoke test for BudgetManagement

describe('BudgetManagement', () => {
  it('renders main container', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );
    // Check for the main container by class
    expect(document.querySelector('.max-w-7xl')).to.be.ok;
  });

  it('shows loading skeleton initially', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );
    // Check for the loading skeleton by class
    expect(document.querySelector('.animate-pulse')).to.be.ok;
  });

  it('renders a budget item when data is loaded', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );
    let budgetName;
    try {
      budgetName = await screen.findByText(/groceries/i, {}, { timeout: 3000 });
      expect(budgetName).to.be.ok;
    } catch (e) {
      // Fallback: use a robust selector
      const headings = screen.getAllByRole('heading', { name: /groceries/i });
      expect(headings.length).to.be.greaterThan(0);
    }
  });

  it('allows the user to add a new budget', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );
    // Open the add budget form
    const addButtons = await screen.findAllByRole('button', { name: /add budget/i });
    userEvent.click(addButtons[0]);
    // Fill out the form
    const nameInput = await screen.findByLabelText(/budget name/i);
    userEvent.type(nameInput, 'Utilities');
    const amountInput = screen.getByLabelText(/amount/i);
    userEvent.type(amountInput, '300');
    const categoryInput = screen.getByLabelText(/category/i);
    userEvent.selectOptions(categoryInput, 'Utilities');
    const periodInput = screen.getByLabelText(/period/i);
    userEvent.selectOptions(periodInput, 'monthly');
    const submitButton = screen.getByRole('button', { name: 'Create Budget' });
    userEvent.click(submitButton);
    // Wait for the new budget card to appear (h3 heading)
    const headings = await screen.findAllByRole('heading', { level: 3 });
    const found = headings.some(h => h.textContent.match(/utilities/i));
    expect(found).to.be.true;
  });

  it('shows an error message if adding a budget fails', async () => {
    const { budgetAPI } = await import('../../utils/api');
    budgetAPI.getBudgets.mockResolvedValue({ status: 'SUCCESS', data: [] });
    budgetAPI.createBudget.mockRejectedValue({ response: { data: { error: 'API error' } } });

    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );

    // Open the add budget form (fix: use findAllByRole)
    const addButtons = await screen.findAllByRole('button', { name: /add budget/i });
    userEvent.click(addButtons[0]);
    // Fill out the form (all required fields)
    const nameInput = await screen.findByLabelText(/budget name/i);
    userEvent.type(nameInput, 'Utilities');
    const amountInput = screen.getByLabelText(/amount/i);
    userEvent.type(amountInput, '300');
    const categoryInput = screen.getByLabelText(/category/i);
    userEvent.selectOptions(categoryInput, 'Utilities');
    const periodInput = screen.getByLabelText(/period/i);
    userEvent.selectOptions(periodInput, 'monthly');
    const submitButton = screen.getByRole('button', { name: 'Create Budget' });
    userEvent.click(submitButton);
    // Log the DOM after submitting the form
    // eslint-disable-next-line no-console
    console.log('DEBUG: DOM after add budget error:', screen.debug());
    // Wait for error message (use findAllByText for robustness)
    const errorMsgs = await screen.findAllByText(
      (content, node) => node.textContent.toLowerCase().includes('failed to create budget'),
      {},
      { timeout: 3000 }
    );
    expect(errorMsgs.length).to.be.greaterThan(0);
  });

  it('allows the user to delete a budget', async () => {
    // Robust mock for getBudgets: first call returns two, then only one
    const { budgetAPI } = await import('../../utils/api');
    let callCount = 0;
    budgetAPI.getBudgets.mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve({ status: 'SUCCESS', data: [
          { id: 1, name: 'Groceries', amount: 500, spent: 200, period: 'monthly' },
          { id: 2, name: 'Utilities', amount: 300, spent: 100, period: 'monthly' }
        ] });
      }
      return Promise.resolve({ status: 'SUCCESS', data: [
        { id: 2, name: 'Utilities', amount: 300, spent: 100, period: 'monthly' }
      ] });
    });
    budgetAPI.deleteBudget = vi.fn().mockResolvedValue({ status: 'SUCCESS' });
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );

    // Wait for both budgets to appear
    const groceriesHeadings = await screen.findAllByText(/groceries/i);
    const utilitiesHeadings = await screen.findAllByText(/utilities/i);
    expect(groceriesHeadings.length).to.be.greaterThan(0);
    expect(utilitiesHeadings.length).to.be.greaterThan(0);
    // Click the delete button for 'Groceries'
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    userEvent.click(deleteButtons[0]);
    // Wait for only 'Utilities' to remain
    await waitFor(async () => {
      const utilitiesHeadings = (await screen.findAllByRole('heading', { level: 3 }))
        .filter(h => h.textContent.trim() === 'Utilities');
      // eslint-disable-next-line no-console
      console.log('DEBUG: Utilities headings after delete:', (await screen.findAllByRole('heading', { level: 3 })).map(h => h.textContent));
      expect(utilitiesHeadings.length).to.equal(1);
      const groceriesHeadingsAfter = (await screen.findAllByText(/groceries/i));
      expect(groceriesHeadingsAfter.length).to.equal(0);
    });
  });

  it('shows an error message if deleting a budget fails', async () => {
    const { budgetAPI } = await import('../../utils/api');
    budgetAPI.getBudgets
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [
        { id: 1, name: 'Groceries', amount: 500, spent: 200, period: 'monthly' }
      ] })
      .mockResolvedValueOnce({ status: 'SUCCESS', data: [
        { id: 1, name: 'Groceries', amount: 500, spent: 200, period: 'monthly' }
      ] }); // No change after failed delete
    budgetAPI.deleteBudget = vi.fn().mockRejectedValue({ response: { data: { error: 'Delete error' } } });
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <BrowserRouter>
        <AuthProvider>
          <BudgetManagement />
        </AuthProvider>
      </BrowserRouter>
    );

    // Wait for the budget to appear
    const groceriesHeadings = await screen.findAllByRole('heading', { level: 3, name: /groceries/i });
    // eslint-disable-next-line no-console
    console.log('Groceries headings before delete:', groceriesHeadings.map(h => h.textContent));
    // Click the delete button (use getAllByRole and click the first)
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
    userEvent.click(deleteButtons[0]);
    // Log headings after failed delete
    const groceriesHeadingsAfter = await screen.findAllByRole('heading', { level: 3, name: /groceries/i });
    // eslint-disable-next-line no-console
    console.log('Groceries headings after failed delete:', groceriesHeadingsAfter.map(h => h.textContent));
    // Wait for error message
    const errorMsgs = await screen.findAllByText(
      (content) => content.toLowerCase().includes('failed to delete budget'),
      {},
      { timeout: 3000 }
    );
    expect(errorMsgs.length).to.be.greaterThan(0);
  });
}); 