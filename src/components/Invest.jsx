import { useEffect, useRef, useState } from 'react';
import { getWatchlist, saveWatchlist, getPortfolio, savePortfolio } from '../utils/storage';
import { MOCK_INDICES, MOCK_EQUITIES } from '../utils/mockMarketData';
import { fetchLiveCrypto, fetchLiveStock, fetchStockCandles } from '../utils/marketApi';
import { CandlestickChart } from './CandlestickChart';
import Sheet from './ui/Sheet';
import AnimatedNumber from './ui/AnimatedNumber';
import { useToast } from './ui/Toast';
import { formatINR, useExitTransition } from './ui/hooks';

// Compliance: this screen must never rank or filter securities by the user's profile.
// Lists are neutral (alphabetical) — see .gsd/SPEC.md "Compliance boundaries".

const ChangePill = ({ value }) => {
  const v = Number(value) || 0;
  return (
    <span className={`change-pill tabular ${v >= 0 ? 'price-up' : 'price-down'}`}>
      {v >= 0 ? '▲' : '▼'} {Math.abs(v).toFixed(2)}%
    </span>
  );
};

const SkeletonCard = () => (
  <div className="card asset-card flex items-center gap-3" aria-hidden="true">
    <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
    <div className="flex-1">
      <div className="skeleton mb-2" style={{ width: '40%', height: 14 }} />
      <div className="skeleton" style={{ width: '65%', height: 11 }} />
    </div>
    <div>
      <div className="skeleton mb-2" style={{ width: 70, height: 14 }} />
      <div className="skeleton" style={{ width: 50, height: 11, marginLeft: 'auto' }} />
    </div>
  </div>
);

function AssetCard({ asset, isExpanded, onToggle, isWatched, onToggleWatch, onTrade, candleData, isLoadingCandles, holding }) {
  const { mounted: showBody } = useExitTransition(isExpanded, 520);
  const isCrypto = asset.sector === 'Crypto';

  return (
    <div className={`card asset-card interactive-card ${isExpanded ? 'is-expanded' : ''}`}>
      <div
        className="flex justify-between items-center gap-3"
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={onToggle}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onToggle())}
      >
        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
          <div className={`circle-icon ${isCrypto ? 'tone-crypto' : 'tone-primary'}`}>{asset.id.charAt(0)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2">
              <h4 className="m-0" style={{ fontSize: '1.02rem' }}>{asset.id}</h4>
              {asset.isLive || isCrypto ? <span className="badge badge-live">Live</span> : <span className="badge badge-delayed">Demo</span>}
            </div>
            <div className="text-xs text-muted truncate">{asset.name} · {asset.sector}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="font-bold tabular">{formatINR(asset.price, 2)}</div>
            <ChangePill value={asset.changePercent} />
          </div>
          <svg className="chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg>
        </div>
      </div>

      <div className={`collapse ${isExpanded ? 'is-open' : ''}`}>
        <div className="collapse-inner">
          {showBody && (
            <div className="mt-4" style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
              {isLoadingCandles ? (
                <div className="skeleton" style={{ height: 260 }} />
              ) : candleData ? (
                <CandlestickChart data={candleData} />
              ) : (
                <div className="empty-state" style={{ padding: '2.5rem 1rem' }}>
                  <p className="m-0 text-sm">Chart data unavailable right now.</p>
                </div>
              )}

              {holding > 0 && (
                <p className="text-sm text-muted mt-2 mb-0">
                  You hold <strong style={{ color: 'var(--color-text)' }}>{holding}</strong> · worth {formatINR(holding * asset.price)}
                </p>
              )}

              <div className="flex gap-2 mt-4">
                <button onClick={() => onTrade(asset, 'Buy')} className="btn-primary btn-sm flex-1" style={{ padding: '0.7rem' }}>Buy</button>
                <button onClick={() => onTrade(asset, 'Sell')} className="btn btn-sm flex-1" style={{ padding: '0.7rem' }} disabled={!holding}>Sell</button>
                <button
                  onClick={onToggleWatch}
                  className="btn btn-sm"
                  style={{ padding: '0.7rem 1rem', color: isWatched ? 'var(--color-warning)' : undefined, background: isWatched ? 'var(--color-warning-bg)' : undefined }}
                  aria-pressed={isWatched}
                  aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
                >
                  <span key={String(isWatched)} className="animate-pop" style={{ fontSize: '1.1rem', lineHeight: 1 }}>{isWatched ? '★' : '☆'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const Invest = () => {
  const toast = useToast();
  const [watchlist, setWatchlist] = useState([]);
  const [portfolio, setPortfolio] = useState({ cash: 100000, holdings: {} });
  const [liveCrypto, setLiveCrypto] = useState([]);
  const [liveStocks, setLiveStocks] = useState(MOCK_EQUITIES);
  const [isLoadingLive, setIsLoadingLive] = useState(true);
  const [expandedAsset, setExpandedAsset] = useState(null);
  const [candleData, setCandleData] = useState(null);
  const [isLoadingCandles, setIsLoadingCandles] = useState(false);
  const [trade, setTrade] = useState(null); // { asset, type }
  const [qty, setQty] = useState(1);
  const candleRequestRef = useRef(0);

  useEffect(() => {
    setWatchlist(getWatchlist());
    setPortfolio(getPortfolio());

    let cancelled = false;
    (async () => {
      const [crypto, stockQuotes] = await Promise.all([
        fetchLiveCrypto(),
        Promise.all(MOCK_EQUITIES.map((s) => fetchLiveStock(s.id))),
      ]);
      if (cancelled) return;
      if (crypto?.length) setLiveCrypto(crypto);
      setLiveStocks(
        MOCK_EQUITIES.map((s, i) =>
          stockQuotes[i]
            ? { ...s, price: stockQuotes[i].price, change: stockQuotes[i].change, changePercent: stockQuotes[i].changePercent, isLive: true }
            : s
        )
      );
      setIsLoadingLive(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleExpand = async (assetId) => {
    if (expandedAsset === assetId) {
      setExpandedAsset(null);
      return;
    }
    setExpandedAsset(assetId);
    setIsLoadingCandles(true);
    setCandleData(null);
    const requestId = ++candleRequestRef.current;
    const data = await fetchStockCandles(assetId);
    if (requestId !== candleRequestRef.current) return; // a newer card was opened
    setCandleData(data);
    setIsLoadingCandles(false);
  };

  const MASTER_ASSETS = [...liveStocks, ...liveCrypto];
  const getAssetDetails = (id) => MASTER_ASSETS.find((e) => e.id === id) || MOCK_EQUITIES.find((e) => e.id === id) || null;

  const toggleWatchlist = (assetId) => {
    const adding = !watchlist.includes(assetId);
    const updated = adding ? [...watchlist, assetId] : watchlist.filter((id) => id !== assetId);
    setWatchlist(updated);
    saveWatchlist(updated);
    toast(adding ? `${assetId} added to watchlist` : `${assetId} removed from watchlist`, adding ? 'success' : 'info', 1800);
  };

  const openTrade = (asset, type) => {
    setQty(1);
    setTrade({ asset, type });
  };

  const holdingOf = (id) => portfolio.holdings[id] || 0;
  const tradeCost = trade ? trade.asset.price * qty : 0;
  const tradeError = !trade
    ? null
    : !Number.isInteger(qty) || qty <= 0
      ? 'Enter a whole number of units'
      : trade.type === 'Buy' && tradeCost > portfolio.cash
        ? 'Not enough virtual cash'
        : trade.type === 'Sell' && qty > holdingOf(trade.asset.id)
          ? `You only hold ${holdingOf(trade.asset.id)} units`
          : null;

  const confirmTrade = () => {
    if (!trade || tradeError) return;
    const { asset, type } = trade;
    const current = holdingOf(asset.id);
    const holdings = { ...portfolio.holdings };
    const next = type === 'Buy' ? current + qty : current - qty;
    if (next > 0) holdings[asset.id] = next;
    else delete holdings[asset.id];

    const newPortfolio = {
      ...portfolio,
      cash: type === 'Buy' ? portfolio.cash - tradeCost : portfolio.cash + tradeCost,
      holdings,
    };
    setPortfolio(newPortfolio);
    savePortfolio(newPortfolio);
    setTrade(null);
    toast(`${type === 'Buy' ? 'Bought' : 'Sold'} ${qty} ${asset.id}`, 'success');
  };

  const totalPortfolioValue =
    portfolio.cash + Object.entries(portfolio.holdings).reduce((t, [id, q]) => t + (getAssetDetails(id)?.price || 0) * q, 0);

  const exploreAssets = liveStocks
    .filter((e) => !watchlist.includes(e.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  const cryptoAssets = liveCrypto.filter((e) => !watchlist.includes(e.id));

  const renderAssetCard = (asset) => (
    <AssetCard
      key={asset.id}
      asset={asset}
      isExpanded={expandedAsset === asset.id}
      onToggle={() => handleExpand(asset.id)}
      isWatched={watchlist.includes(asset.id)}
      onToggleWatch={() => toggleWatchlist(asset.id)}
      onTrade={openTrade}
      candleData={expandedAsset === asset.id ? candleData : null}
      isLoadingCandles={expandedAsset === asset.id && isLoadingCandles}
      holding={holdingOf(asset.id)}
    />
  );

  return (
    <div className="stagger">
      <header className="page-header">
        <h1 className="page-title">Invest</h1>
        <p className="page-subtitle flex items-center gap-2">
          {isLoadingLive ? (
            <>
              <span className="spinner" style={{ width: 12, height: 12 }} /> Syncing market data…
            </>
          ) : (
            'Practice with virtual money — no real trades.'
          )}
        </p>
      </header>

      <section className="hero-card mb-6">
        <div className="eyebrow hero-muted">Paper portfolio</div>
        <div className="hero-amount" style={{ margin: '0.4rem 0' }}>
          <AnimatedNumber value={totalPortfolioValue} format={(n) => formatINR(n)} />
        </div>
        <p className="hero-muted m-0 text-sm">
          Available cash <span style={{ color: 'var(--hero-text)', fontWeight: 700 }}>{formatINR(portfolio.cash)}</span>
        </p>

        {Object.keys(portfolio.holdings).length > 0 && (
          <div className="mt-4 stagger" style={{ paddingTop: '1rem', borderTop: '1px solid var(--hero-border)' }}>
            <div className="eyebrow hero-muted mb-2">Your holdings</div>
            {Object.entries(portfolio.holdings).map(([id, q]) => {
              const asset = getAssetDetails(id);
              return (
                <div key={id} className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-sm">
                    {id} <span className="hero-muted" style={{ fontWeight: 400 }}>× {q}</span>
                  </span>
                  <span className="font-bold tabular">{formatINR((asset?.price || 0) * q)}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mb-6">
        <div className="section-head">
          <h2 className="section-title">Market overview</h2>
          <span className="badge badge-delayed">Demo data</span>
        </div>
        <div className="h-scroll stagger">
          {MOCK_INDICES.map((idx) => (
            <div key={idx.id} className="card index-tile">
              <div className="text-xs text-muted font-semibold mb-1">{idx.name}</div>
              <div className="font-bold tabular mb-1">{idx.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
              <ChangePill value={idx.changePercent} />
            </div>
          ))}
        </div>
      </section>

      {watchlist.length > 0 && (
        <section className="mb-6">
          <div className="section-head">
            <h2 className="section-title">Watchlist</h2>
            <span className="text-muted text-sm">{watchlist.length}</span>
          </div>
          {watchlist.map((id) => {
            const asset = getAssetDetails(id);
            return asset ? renderAssetCard(asset) : null;
          })}
        </section>
      )}

      {(isLoadingLive || cryptoAssets.length > 0) && (
        <section className="mb-6">
          <div className="section-head">
            <h2 className="section-title">Crypto</h2>
            <span className="text-muted text-xs">via CoinGecko</span>
          </div>
          <div className="h-scroll">
            {isLoadingLive
              ? [0, 1].map((i) => (
                  <div key={i} style={{ width: 290 }}>
                    <SkeletonCard />
                  </div>
                ))
              : cryptoAssets.map((asset) => (
                  <div key={asset.id} style={{ width: 300 }}>
                    {renderAssetCard(asset)}
                  </div>
                ))}
          </div>
        </section>
      )}

      <section className="mb-4">
        <div className="section-head">
          <h2 className="section-title">Explore & practise</h2>
          <span className="text-muted text-xs">A–Z</span>
        </div>
        {isLoadingLive ? [0, 1, 2].map((i) => <SkeletonCard key={i} />) : exploreAssets.map(renderAssetCard)}
        <p className="text-xs text-muted text-center mt-4">
          For learning only. FinPilot does not recommend buying, selling or holding any security.
          Trades here use virtual money.
        </p>
      </section>

      <Sheet open={!!trade} onClose={() => setTrade(null)} title={trade ? `${trade.type} ${trade.asset.id}` : ''}>
        {trade && (
          <div className="flex-col gap-4">
            <div className="flex justify-between items-center">
              <span className="text-muted text-sm">{trade.asset.name}</span>
              <span className="font-bold tabular">{formatINR(trade.asset.price, 2)}</span>
            </div>
            <div className="stepper">
              <button type="button" className="icon-btn" onClick={() => setQty((q) => Math.max(1, (q || 1) - 1))} aria-label="Decrease quantity">−</button>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                className={`form-input ${tradeError ? 'is-invalid' : ''}`}
                value={qty || ''}
                onChange={(e) => setQty(parseInt(e.target.value, 10) || 0)}
                onKeyDown={(e) => e.key === 'Enter' && confirmTrade()}
                aria-label="Quantity"
              />
              <button type="button" className="icon-btn" onClick={() => setQty((q) => (q || 0) + 1)} aria-label="Increase quantity">+</button>
            </div>
            <div>
              <div className="summary-row"><span className="text-muted">{trade.type === 'Buy' ? 'Cost' : 'Proceeds'}</span><span className="font-bold tabular">{formatINR(tradeCost, 2)}</span></div>
              <div className="summary-row">
                <span className="text-muted">Cash after</span>
                <span className="font-bold tabular">{formatINR(trade.type === 'Buy' ? portfolio.cash - tradeCost : portfolio.cash + tradeCost)}</span>
              </div>
              <div className="summary-row"><span className="text-muted">You hold</span><span className="font-bold tabular">{holdingOf(trade.asset.id)}</span></div>
            </div>
            {tradeError && <p className="text-danger text-sm m-0 animate-fade-in">{tradeError}</p>}
            <button className={trade.type === 'Buy' ? 'btn-primary btn-block' : 'btn btn-block'} disabled={!!tradeError} onClick={confirmTrade}>
              Confirm {trade.type.toLowerCase()} · virtual
            </button>
          </div>
        )}
      </Sheet>
    </div>
  );
};

export default Invest;
