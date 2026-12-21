import AnimatedNumber from './ui/AnimatedNumber';
import { useToast } from './ui/Toast';
import { formatINR } from './ui/hooks';

const DAY = 24 * 60 * 60 * 1000;

const greetingFor = (hour) => {
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
);

export function computeBudget(profile) {
  const income = Number(profile?.income) || 0;
  const essential = Number(profile?.essentialExpenses) || 0;
  const savingsTarget = income * 0.2;
  const safeToSpend = Math.max(0, income - essential - savingsTarget);
  return { income, essential, savingsTarget, safeToSpend };
}

function Home({ profile, onTabChange = () => {} }) {
  const toast = useToast();
  const now = new Date();
  const { income, essential, safeToSpend } = computeBudget(profile);

  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const daysLeft = Math.max(1, monthEnd.getDate() - now.getDate() + 1);
  const dailyPace = Math.floor(safeToSpend / daysLeft);

  // Current week, Monday → Sunday
  const mondayOffset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getTime() + i * DAY);
    const diff = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
    return {
      key: i,
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      isToday: diff === 0,
      isPast: diff < 0,
      height: diff === 0 ? 100 : diff < 0 ? 55 : 78,
    };
  });

  const essentialShare = income > 0 ? Math.round((essential / income) * 100) : 0;
  const overGuideline = essentialShare > 50;

  return (
    <div className="stagger">
      <header className="page-header">
        <h1 className="page-title">{greetingFor(now.getHours())}, {profile?.name || 'there'}</h1>
        <p className="page-subtitle">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>

      <section className="safe-card mb-6" aria-label="Safe to spend">
        <div className="flex items-center gap-1">
          <span className="font-semibold text-sm">
            Safe to spend until {monthEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
          <span className="text-muted" title="Income minus essentials minus a 20% savings target">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 16.5v-5" strokeLinecap="round" /><circle cx="12" cy="8" r="0.6" fill="currentColor" /></svg>
          </span>
        </div>

        <div className="safe-amount" style={{ margin: '0.75rem 0 0.35rem' }}>
          <AnimatedNumber value={safeToSpend} format={(n) => formatINR(n)} />
        </div>

        <p className="font-bold m-0" style={{ fontSize: '1.02rem' }}>
          {formatINR(dailyPace)} per day <span className="text-muted font-semibold text-sm">· {daysLeft} days left</span>
        </p>

        <div className="chart-container" aria-hidden="true">
          {week.map((bar, i) => (
            <div key={bar.key} className={`chart-col ${bar.isToday ? 'is-today' : ''} ${bar.isPast ? 'is-past' : ''}`}>
              <div className="chart-value tabular">{bar.isPast ? '' : formatINR(dailyPace)}</div>
              <div className="chart-bar-bg">
                <div className="chart-bar-fill" style={{ height: `${bar.height}%`, animationDelay: `${200 + i * 60}ms` }} />
              </div>
              <div className="chart-day">{bar.day}</div>
              <div className="chart-date">{bar.date}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="section-head">
        <h2 className="section-title">Upcoming payments</h2>
        <button className="link-btn" onClick={() => onTabChange('transactions')}>
          See all <Chevron />
        </button>
      </div>

      <div className="card mb-6 empty-state" style={{ padding: '1.5rem 1rem' }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></svg>
        <p className="text-sm mb-3">No upcoming payments added yet.</p>
        <button className="btn btn-sm" onClick={() => toast('Bill reminders are coming soon', 'info')}>
          + Add payment
        </button>
      </div>

      <button
        className={`insight-card interactive-card mb-6 ${overGuideline ? '' : 'is-good'}`}
        onClick={() => onTabChange('plan')}
      >
        <div className="insight-icon">
          {overGuideline ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 8v5M12 16.5v.01" /><circle cx="12" cy="12" r="9" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          )}
        </div>
        <div className="flex-1">
          <div className="eyebrow" style={{ color: overGuideline ? 'var(--color-danger-text)' : 'var(--color-success)' }}>Insight</div>
          <div className="font-bold" style={{ fontSize: '0.95rem', lineHeight: 1.35 }}>
            {overGuideline
              ? `Essentials take ${essentialShare}% of your income — above the 50% guideline.`
              : `Essentials are ${essentialShare}% of your income — within the 50% guideline.`}
          </div>
        </div>
        <span className="text-muted"><Chevron /></span>
      </button>

      <button className="btn-primary btn-block mb-4" onClick={() => onTabChange('plan')}>
        Review my plan <Chevron />
      </button>
    </div>
  );
}

export default Home;
