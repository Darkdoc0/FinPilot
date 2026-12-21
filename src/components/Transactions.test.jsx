import { render, screen, fireEvent, act } from '@testing-library/react';
import Transactions from './Transactions';

vi.mock('../utils/cloudSync', () => ({ syncToCloud: vi.fn() }));

const addTx = (type, amount, description) => {
  fireEvent.click(screen.getByText('+ Add'));
  fireEvent.click(screen.getByRole('button', { name: type }));
  fireEvent.change(screen.getByPlaceholderText('0'), { target: { value: amount } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: description } });
  fireEvent.click(screen.getByText('Save transaction'));
};

describe('Transactions', () => {
  beforeEach(() => localStorage.clear());

  it('seeds an initial balance from income', () => {
    render(<Transactions profile={{ income: 40000 }} />);
    expect(screen.getByText('Initial Balance')).toBeInTheDocument();
  });

  it('adds an expense and filters by type', () => {
    render(<Transactions profile={{ income: 40000 }} />);
    addTx('Expense', '250', 'Grocery Store');
    expect(screen.getByText('Grocery Store')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Income' }));
    expect(screen.queryByText('Grocery Store')).not.toBeInTheDocument();
    expect(screen.getByText('Initial Balance')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Expense' }));
    expect(screen.getByText('Grocery Store')).toBeInTheDocument();
    expect(screen.queryByText('Initial Balance')).not.toBeInTheDocument();
  });

  it('deletes a transaction', () => {
    vi.useFakeTimers();
    render(<Transactions profile={{ income: 40000 }} />);
    fireEvent.click(screen.getByLabelText('Delete Initial Balance'));
    act(() => vi.advanceTimersByTime(400));
    expect(screen.queryByText('Initial Balance')).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
