import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../../utils/api';
import { renderWithProviders, resolveAllApis } from '../../test/utils';
import GoalTracking from '../GoalTracking';

vi.mock('../../utils/api');

const emergencyFund = {
  id: 1, name: 'Emergency Fund', targetAmount: 1000, currentAmount: 200, type: 'short-term', status: 'active',
};
const vacation = {
  id: 2, name: 'Vacation', targetAmount: 2000, currentAmount: 500, type: 'short-term', status: 'active',
};

const goalsResponse = (...goals) => ({ status: 'SUCCESS', data: goals });

describe('GoalTracking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAllApis(api, { status: 'SUCCESS', data: {} });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the goals list', async () => {
    api.goalAPI.getGoals.mockResolvedValue(goalsResponse(emergencyFund, vacation));

    renderWithProviders(<GoalTracking />);

    expect(await screen.findByRole('heading', { name: 'Emergency Fund' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Vacation' })).toBeInTheDocument();
  });

  it('adds a goal', async () => {
    const user = userEvent.setup();
    api.goalAPI.getGoals
      .mockResolvedValueOnce(goalsResponse())
      .mockResolvedValue(goalsResponse(emergencyFund));
    api.goalAPI.createGoal.mockResolvedValue({ status: 'SUCCESS', data: emergencyFund });

    renderWithProviders(<GoalTracking />);

    await screen.findByText(/no goals yet/i);
    await user.click(screen.getAllByRole('button', { name: 'Add Goal' })[0]);
    await user.type(screen.getByLabelText('Goal Name'), 'Emergency Fund');
    await user.type(screen.getByLabelText('Target Amount'), '1000');
    await user.type(screen.getByLabelText('Current Amount'), '200');
    await user.click(screen.getByRole('button', { name: 'Create Goal' }));

    expect(await screen.findByRole('heading', { name: 'Emergency Fund' })).toBeInTheDocument();
    expect(api.goalAPI.createGoal).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Emergency Fund', targetAmount: '1000' })
    );
  });

  it('edits a goal', async () => {
    const user = userEvent.setup();
    const rainyDay = { ...emergencyFund, name: 'Rainy Day Fund' };
    api.goalAPI.getGoals
      .mockResolvedValueOnce(goalsResponse(emergencyFund, vacation))
      .mockResolvedValue(goalsResponse(rainyDay, vacation));
    api.goalAPI.updateGoal.mockResolvedValue({ status: 'SUCCESS', data: rainyDay });

    renderWithProviders(<GoalTracking />);

    await screen.findByRole('heading', { name: 'Emergency Fund' });
    await user.click(screen.getByRole('button', { name: 'Edit Emergency Fund' }));
    const nameInput = screen.getByLabelText('Goal Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Rainy Day Fund');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByRole('heading', { name: 'Rainy Day Fund' })).toBeInTheDocument();
    expect(api.goalAPI.updateGoal).toHaveBeenCalledWith(1, expect.objectContaining({ name: 'Rainy Day Fund' }));
  });

  it('deletes a goal after confirmation', async () => {
    const user = userEvent.setup();
    api.goalAPI.getGoals
      .mockResolvedValueOnce(goalsResponse(emergencyFund, vacation))
      .mockResolvedValue(goalsResponse(vacation));
    api.goalAPI.deleteGoal.mockResolvedValue({ status: 'SUCCESS' });

    renderWithProviders(<GoalTracking />);

    await screen.findByRole('heading', { name: 'Emergency Fund' });
    await user.click(screen.getByTestId('delete-goal-1'));

    expect(window.confirm).toHaveBeenCalled();
    expect(api.goalAPI.deleteGoal).toHaveBeenCalledWith(1);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Emergency Fund' })).not.toBeInTheDocument()
    );
    expect(screen.getByRole('heading', { name: 'Vacation' })).toBeInTheDocument();
  });

  it('shows an error when goals fail to load', async () => {
    api.goalAPI.getGoals.mockRejectedValue({ response: { data: { error: 'API error' } } });

    renderWithProviders(<GoalTracking />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load goals');
  });
});
