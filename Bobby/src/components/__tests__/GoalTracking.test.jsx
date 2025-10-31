import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GoalTracking from '../GoalTracking';
import { AuthProvider } from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../../utils/api', () => ({
  goalAPI: {
    getGoals: vi.fn(),
    createGoal: vi.fn(),
    updateGoal: vi.fn(),
    deleteGoal: vi.fn(),
  }
}));

const renderWithProviders = (ui) => render(
  <BrowserRouter>
    <AuthProvider>{ui}</AuthProvider>
  </BrowserRouter>
);

describe('GoalTracking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders goals list', async () => {
    const { goalAPI } = await import('../../utils/api');
    goalAPI.getGoals.mockResolvedValue({ status: 'SUCCESS', data: [
      { id: 1, name: 'Emergency Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active' },
      { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
    ] });
    renderWithProviders(<GoalTracking />);
    const ef = await screen.findAllByText(/emergency fund/i);
    expect(ef[0]).to.exist;
    const vac = screen.getAllByText(/vacation/i);
    expect(vac[0]).to.exist;
  });

  it('allows adding a goal', async () => {
    const { goalAPI } = await import('../../utils/api');
    goalAPI.getGoals.mockResolvedValue({ status: 'SUCCESS', data: [] });
    goalAPI.createGoal.mockResolvedValue({ status: 'SUCCESS', data: { id: 1, name: 'Emergency Fund', targetAmount: 1000, currentAmount: 0, type: 'short-term', status: 'active' } });
    renderWithProviders(<GoalTracking />);
    userEvent.click(await screen.findByRole('button', { name: /add goal/i }));
    // Wait for the form to appear
    await screen.findByLabelText(/goal name/i);
    userEvent.type(screen.getByLabelText(/goal name/i), 'Emergency Fund');
    userEvent.type(screen.getByLabelText(/target amount/i), '1000');
    userEvent.type(screen.getByLabelText(/current amount/i), '0');
    userEvent.click(screen.getByRole('button', { name: /create goal/i }));
    await waitFor(() => {
      const ef = screen.getAllByText(/emergency fund/i);
      expect(ef[0]).to.exist;
    });
  });

  it('allows editing a goal', async () => {
    const { goalAPI } = await import('../../utils/api');
    goalAPI.getGoals.mockResolvedValueOnce({ status: 'SUCCESS', data: [
      { id: 1, name: 'Emergency Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active' },
      { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
    ] })
    .mockResolvedValueOnce({ status: 'SUCCESS', data: [
      { id: 1, name: 'Rainy Day Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active' },
      { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
    ] });
    goalAPI.updateGoal.mockResolvedValue({ status: 'SUCCESS', data: { id: 1, name: 'Rainy Day Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active' } });
    renderWithProviders(<GoalTracking />);
    await screen.findAllByText(/emergency fund/i);
    const editBtns = screen.getAllByRole('button', { name: /edit/i });
    userEvent.click(editBtns[0]);
    await screen.findByLabelText(/goal name/i);
    userEvent.clear(screen.getByLabelText(/goal name/i));
    userEvent.type(screen.getByLabelText(/goal name/i), 'Rainy Day Fund');
    userEvent.click(screen.getByRole('button', { name: /create goal/i }));
    await waitFor(() => {
      const rdf = screen.getAllByText(/rainy day fund/i);
      expect(rdf[0]).to.exist;
    });
  });

  it('allows deleting a goal', async () => {
    const { goalAPI } = await import('../../utils/api');
    let callCount = 0;
    goalAPI.getGoals.mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve({ status: 'SUCCESS', data: [
          { id: 1, name: 'Emergency Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active' },
          { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
        ] });
      } else {
        return Promise.resolve({ status: 'SUCCESS', data: [
          { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
        ] });
      }
    });
    goalAPI.deleteGoal.mockResolvedValue({ status: 'SUCCESS' });
    const { container } = renderWithProviders(<GoalTracking />);
    const efNodes = await screen.findAllByText(/emergency fund/i);
    const deleteBtns = screen.getAllByTestId('delete-goal-1');
    userEvent.click(deleteBtns[0]);
    goalAPI.getGoals.mockImplementation(() => Promise.resolve({ status: 'SUCCESS', data: [
      { id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active' },
    ] }));
    await waitFor(() => {
      const efNodes = within(container).queryAllByText(/emergency fund/i);
      expect(efNodes.length).to.equal(0);
    });
    screen.debug();
  });

  it('shows error if goal API fails', async () => {
    const { goalAPI } = await import('../../utils/api');
    goalAPI.getGoals.mockRejectedValue({ response: { data: { error: 'API error' } } });
    renderWithProviders(<GoalTracking />);
    const error = await screen.findByText('Failed to load goals');
    expect(error).to.exist;
  });
}); 