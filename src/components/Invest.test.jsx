import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Invest from './Invest';

vi.mock('../utils/storage', () => ({
  getWatchlist: vi.fn(() => []),
  saveWatchlist: vi.fn(),
  getPortfolio: vi.fn(() => ({ cash: 100000, holdings: {} })),
  savePortfolio: vi.fn(),
}));
vi.mock('../utils/marketApi', () => ({
  fetchLiveCrypto: vi.fn(async () => []),
  fetchLiveStock: vi.fn(async () => null),
  fetchStockCandles: vi.fn(async () => null),
}));

describe('Invest', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the paper portfolio and market overview', async () => {
    render(<Invest />);
    expect(screen.getByText('Market overview')).toBeInTheDocument();
    expect(screen.getByText('NIFTY 50')).toBeInTheDocument();
    expect(screen.getByText('S&P 500')).toBeInTheDocument();
    expect(screen.getByText('₹1,00,000', { selector: '.hero-amount span' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Reliance Industries · Energy')).toBeInTheDocument());
  });

  it('adds an asset to the watchlist', async () => {
    render(<Invest />);
    await waitFor(() => screen.getByText('HDFCBANK'));
    fireEvent.click(screen.getByText('HDFCBANK'));
    fireEvent.click(await screen.findByLabelText('Add to watchlist'));
    expect(screen.getByText('Watchlist')).toBeInTheDocument();
  });

  it('buys units through the trade sheet', async () => {
    render(<Invest />);
    await waitFor(() => screen.getByText('HDFCBANK'));
    fireEvent.click(screen.getByText('HDFCBANK'));
    fireEvent.click(await screen.findByRole('button', { name: 'Buy' }));
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
    fireEvent.click(screen.getByText(/Confirm buy/));
    expect(screen.getByText('Your holdings')).toBeInTheDocument();
  });

  it('never suggests securities based on the risk profile', async () => {
    render(<Invest profile={{ riskProfile: 'aggressive' }} />);
    await waitFor(() => screen.getByText('Explore & practise'));
    expect(screen.queryByText(/suggest|recommended for/i)).not.toBeInTheDocument();
    expect(screen.getByText(/does not recommend buying, selling or holding/)).toBeInTheDocument();
  });
});
