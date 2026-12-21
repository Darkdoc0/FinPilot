import { render, screen } from '@testing-library/react';
import Home, { computeBudget } from './Home';

describe('Home', () => {
  const profile = { name: 'Asha', income: 50000, essentialExpenses: 20000 };

  it('computes safe-to-spend as income minus essentials minus 20% savings', () => {
    expect(computeBudget(profile).safeToSpend).toBe(20000);
    expect(computeBudget({ income: 1000, essentialExpenses: 5000 }).safeToSpend).toBe(0);
  });

  it('renders the greeting, safe-to-spend amount and insight', () => {
    render(<Home profile={profile} onTabChange={() => {}} />);
    expect(screen.getByText(/, Asha$/)).toBeInTheDocument();
    expect(screen.getByText('₹20,000', { selector: '.safe-amount span' })).toBeInTheDocument();
    expect(screen.getByText(/Essentials are 40% of your income/)).toBeInTheDocument();
  });
});
