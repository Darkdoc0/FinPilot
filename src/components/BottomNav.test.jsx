import { render, screen, fireEvent } from '@testing-library/react';
import BottomNav from './BottomNav';

describe('BottomNav', () => {
  it('renders all 5 navigation tabs and marks the active one', () => {
    render(<BottomNav currentTab="plan" onTabChange={() => {}} />);
    ['Home', 'Transactions', 'Plan', 'Invest', 'Goals'].forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
    expect(screen.getByText('Plan').closest('button')).toHaveAttribute('aria-current', 'page');
  });

  it('calls onTabChange with the tab id', () => {
    const onTabChange = vi.fn();
    render(<BottomNav currentTab="home" onTabChange={onTabChange} />);
    fireEvent.click(screen.getByText('Invest'));
    expect(onTabChange).toHaveBeenCalledWith('invest');
  });
});
