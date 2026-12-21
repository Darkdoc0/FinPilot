import { render, screen, fireEvent } from '@testing-library/react';
import Goals from './Goals';
import { syncToCloud } from '../utils/cloudSync';

vi.mock('../utils/cloudSync', () => ({ syncToCloud: vi.fn() }));

describe('Goals', () => {
  beforeEach(() => localStorage.clear());

  const addGoal = (name, target) => {
    fireEvent.change(screen.getByPlaceholderText('e.g. Emergency Fund, New Car'), { target: { value: name } });
    fireEvent.change(screen.getByPlaceholderText('50000'), { target: { value: target } });
    fireEvent.click(screen.getByText('Add Goal'));
  };

  it('adds a goal', () => {
    render(<Goals />);
    expect(screen.getByText('Financial Goals')).toBeInTheDocument();
    addGoal('New Laptop', '100000');
    expect(screen.getByText('New Laptop')).toBeInTheDocument();
    expect(screen.getByText('of ₹1,00,000')).toBeInTheDocument();
    expect(screen.getByText('0% Complete')).toBeInTheDocument();
    expect(syncToCloud).toHaveBeenCalled();
  });

  it('adds funds to a goal through the sheet', () => {
    render(<Goals />);
    addGoal('Trip', '50000');
    fireEvent.click(screen.getByText('+ Add Funds'));
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '10000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add funds' }));
    expect(screen.getByText('₹10,000')).toBeInTheDocument();
    expect(screen.getByText('20% Complete')).toBeInTheDocument();
  });

  it('seeds goals from the onboarding profile', () => {
    render(<Goals profile={{ goals: ['Vacation', ' '] }} />);
    expect(screen.getByText('Vacation')).toBeInTheDocument();
  });
});
