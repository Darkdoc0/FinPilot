import { render, screen } from '@testing-library/react';
import Plan from './Plan';

describe('Plan', () => {
  it('splits income into needs, wants and savings', () => {
    render(<Plan profile={{ income: 50000, essentialExpenses: 25000, goals: ['Laptop'] }} />);
    expect(screen.getByText('₹50,000')).toBeInTheDocument(); // income
    expect(screen.getByText('₹25,000')).toBeInTheDocument(); // needs
    expect(screen.getByText('₹15,000')).toBeInTheDocument(); // wants
    expect(screen.getByText('₹10,000')).toBeInTheDocument(); // savings (20%)
    expect(screen.getByText('Laptop')).toBeInTheDocument();
  });
});
