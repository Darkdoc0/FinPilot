import { useEffect, useState } from 'react';
import AnimatedNumber from './ui/AnimatedNumber';
import { useToast } from './ui/Toast';
import { formatINR } from './ui/hooks';

const RING = 'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831';

function Plan({ profile }) {
  const toast = useToast();
  const income = Number(profile?.income) || 30000;
  const essential = Number(profile?.essentialExpenses) || income * 0.5;
  const savingsTarget = income * 0.2;
  const wantsTarget = Math.max(0, income - essential - savingsTarget);

  const pct = (v) => (income > 0 ? Math.min(100, (v / income) * 100) : 0);
  const rows = [
    { key: 'needs', label: 'Essential needs', desc: 'Fixed expenses (rent, bills)', value: essential, color: 'var(--cat-needs)' },
    { key: 'wants', label: 'Wants & lifestyle', desc: 'Variable (dining, shopping)', value: wantsTarget, color: 'var(--cat-wants)' },
    {
      key: 'save',
      label: 'Savings & invest',
      desc: profile?.goals?.length > 0 ? profile.goals.join(', ') : 'Wealth building',
      value: savingsTarget,
      color: 'var(--cat-save)',
    },
  ].map((r) => ({ ...r, percent: pct(r.value) }));

  // Animate the donut from empty on mount
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  let offset = 0;
  const segments = rows.map((r) => {
    const seg = { ...r, dash: drawn ? r.percent : 0, offset: drawn ? -offset : 0 };
    offset += r.percent;
    return seg;
  });

  return (
    <div className="stagger" style={{ paddingBottom: 20 }}>
      <header className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Allocation plan</h1>
          <p className="page-subtitle">How your income is split each month.</p>
        </div>
      </header>

      <section className="hero-card mb-6 flex items-center gap-4">
        <div className="donut">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <path d={RING} fill="none" stroke="var(--hero-border)" strokeWidth="3.6" />
            {segments.map((s) => (
              <path
                key={s.key}
                className="donut-seg"
                d={RING}
                fill="none"
                stroke={s.color}
                strokeWidth="3.6"
                strokeDasharray={`${s.dash} 100`}
                strokeDashoffset={s.offset}
              />
            ))}
          </svg>
          <div className="donut-center">
            <span style={{ fontSize: '1.05rem', fontWeight: 900 }}>{Math.round(rows[2].percent)}%</span>
            <span className="hero-muted" style={{ fontSize: '0.6rem', fontWeight: 600 }}>saved</span>
          </div>
        </div>
        <div>
          <div className="hero-muted text-sm font-semibold mb-1">Monthly income</div>
          <div className="hero-amount" style={{ fontSize: '2rem' }}>
            <AnimatedNumber value={income} format={(n) => formatINR(n)} />
          </div>
        </div>
      </section>

      <section className="card mb-6" style={{ padding: '0.25rem 1.25rem' }}>
        {rows.map((r, i) => (
          <div key={r.key} className="alloc-row">
            <span className="alloc-dot" style={{ background: r.color, color: r.color }} />
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <h4 className="m-0" style={{ fontSize: '1rem' }}>{r.label}</h4>
                <span className="font-bold tabular">{formatINR(r.value)}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted text-sm truncate">{r.desc}</span>
                <span className="text-muted text-sm tabular">{r.percent.toFixed(1)}%</span>
              </div>
              <div className="progress progress-sm">
                <div
                  className="progress-fill"
                  style={{ width: drawn ? `${r.percent}%` : 0, background: r.color, transitionDelay: `${150 + i * 120}ms` }}
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      <button className="btn-primary btn-block" onClick={() => toast('Allocation optimisation is coming soon', 'info')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /></svg>
        Optimise allocation
      </button>
    </div>
  );
}

export default Plan;
