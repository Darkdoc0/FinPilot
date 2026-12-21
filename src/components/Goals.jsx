import { useEffect, useState } from 'react';
import { getGoals, saveGoals } from '../utils/storage';
import Sheet from './ui/Sheet';
import AnimatedNumber from './ui/AnimatedNumber';
import { useToast } from './ui/Toast';
import { formatINR } from './ui/hooks';

const CONFETTI_COLORS = ['var(--color-primary)', 'var(--color-success)', 'var(--color-warning)', '#f472b6', '#60a5fa'];

function Confetti() {
  const pieces = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 80 + (i % 4) * 25;
    return {
      key: i,
      style: {
        background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        '--dx': `${Math.cos(angle) * dist}px`,
        '--dy': `${Math.sin(angle) * dist}px`,
        '--rot': `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
        animationDelay: `${(i % 3) * 40}ms`,
      },
    };
  });
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => <i key={p.key} style={p.style} />)}
    </div>
  );
}

const Goals = ({ profile }) => {
  const toast = useToast();
  const [goals, setGoals] = useState([]);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [fundingGoal, setFundingGoal] = useState(null);
  const [fundAmount, setFundAmount] = useState('');
  const [celebrateId, setCelebrateId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let savedGoals = getGoals();
    if (savedGoals.length === 0 && profile?.goals?.length > 0) {
      savedGoals = profile.goals
        .filter((g) => g && g.trim())
        .map((g, i) => ({ id: `seeded-${i}`, name: g.trim(), target: 100000, current: 0 }));
      saveGoals(savedGoals);
    }
    setGoals(savedGoals);
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [profile]);

  const persist = (list) => {
    setGoals(list);
    saveGoals(list);
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const target = parseFloat(newGoalTarget);
    if (!newGoalName.trim() || !(target > 0)) return;
    persist([...goals, { id: Date.now().toString(), name: newGoalName.trim(), target, current: 0 }]);
    setNewGoalName('');
    setNewGoalTarget('');
    toast(`Goal "${newGoalName.trim()}" created`, 'success');
  };

  const openFunding = (goal) => {
    setFundAmount('');
    setFundingGoal(goal);
  };

  const handleAddFunds = (e) => {
    e?.preventDefault();
    const amount = parseFloat(fundAmount);
    if (!fundingGoal || !(amount > 0)) return;
    const goal = fundingGoal;
    const wasComplete = goal.current >= goal.target;
    const updated = goals.map((g) => (g.id === goal.id ? { ...g, current: g.current + amount } : g));
    persist(updated);
    setFundingGoal(null);

    if (!wasComplete && goal.current + amount >= goal.target) {
      setCelebrateId(goal.id);
      setTimeout(() => setCelebrateId(null), 1400);
      toast(`🎉 "${goal.name}" reached!`, 'success', 3500);
    } else {
      toast(`${formatINR(amount)} added to ${goal.name}`, 'success');
    }
  };

  const handleDelete = (id) => {
    setRemovingId(id);
    setTimeout(() => {
      setGoals((list) => {
        const updated = list.filter((g) => g.id !== id);
        saveGoals(updated);
        return updated;
      });
      setRemovingId(null);
    }, 280);
  };

  const remaining = fundingGoal ? Math.max(0, fundingGoal.target - fundingGoal.current) : 0;
  const quickAmounts = [500, 1000, 5000].filter((a) => !remaining || a < remaining);

  return (
    <div className="stagger" style={{ paddingBottom: 24 }}>
      <header className="page-header">
        <h1 className="page-title">Financial Goals</h1>
        <p className="page-subtitle">Track your savings targets.</p>
      </header>

      <section className="card mb-6">
        <h3 className="mb-4 text-lg flex items-center gap-2">
          <span className="circle-icon tone-primary" style={{ width: 32, height: 32 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          </span>
          Create a new goal
        </h3>
        <form onSubmit={handleAddGoal} className="flex-col gap-3">
          <label className="field">
            <span className="field-label">Goal name</span>
            <input type="text" placeholder="e.g. Emergency Fund, New Car" value={newGoalName} onChange={(e) => setNewGoalName(e.target.value)} className="form-input" />
          </label>
          <label className="field">
            <span className="field-label">Target amount</span>
            <div className="input-prefix">
              <span>₹</span>
              <input type="number" inputMode="numeric" min="1" placeholder="50000" value={newGoalTarget} onChange={(e) => setNewGoalTarget(e.target.value)} className="form-input" />
            </div>
          </label>
          <button type="submit" className="btn-primary btn-block mt-2" disabled={!newGoalName.trim() || !(parseFloat(newGoalTarget) > 0)}>
            Add Goal
          </button>
        </form>
      </section>

      <section>
        <div className="section-head">
          <h2 className="section-title">Your goals</h2>
          {goals.length > 0 && <span className="text-muted text-sm">{goals.length}</span>}
        </div>

        {goals.length === 0 ? (
          <div className="card empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></svg>
            <p className="m-0 font-semibold">You haven't set any goals yet.</p>
          </div>
        ) : (
          <div className="flex-col gap-3 stagger">
            {goals.map((goal) => {
              const percent = goal.target > 0 ? Math.min(100, Math.round((goal.current / goal.target) * 100)) : 0;
              const complete = percent >= 100;
              return (
                <div
                  key={goal.id}
                  className={`card goal-card ${complete ? 'is-complete' : ''} ${removingId === goal.id ? 'is-removing' : ''}`}
                >
                  {celebrateId === goal.id && <Confetti />}
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="m-0 text-lg flex items-center gap-2">
                      {goal.name}
                      {complete && <span className="badge badge-live animate-pop">Done</span>}
                    </h4>
                    <button onClick={() => handleDelete(goal.id)} className="icon-btn danger" title="Delete goal" aria-label={`Delete ${goal.name}`} style={{ marginTop: -8, marginRight: -8 }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                    </button>
                  </div>
                  <div className="flex justify-between items-end mb-3">
                    <span className="font-bold" style={{ fontSize: '1.5rem', fontFamily: 'var(--font-heading)' }}>
                      <AnimatedNumber value={goal.current} format={(n) => formatINR(n)} />
                    </span>
                    <span className="text-sm text-muted font-semibold tabular">of {formatINR(goal.target)}</span>
                  </div>
                  <div className="progress mb-4" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                    <div className={`progress-fill ${complete ? 'is-complete' : ''}`} style={{ width: mounted ? `${percent}%` : 0 }} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm" style={{ color: complete ? 'var(--color-success)' : 'var(--color-primary)' }}>
                      {percent}% Complete
                    </span>
                    <button onClick={() => openFunding(goal)} className="btn btn-sm">
                      + Add Funds
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Sheet open={!!fundingGoal} onClose={() => setFundingGoal(null)} title={fundingGoal ? `Add to ${fundingGoal.name}` : ''}>
        {fundingGoal && (
          <form onSubmit={handleAddFunds} className="flex-col gap-4">
            <p className="text-muted text-sm m-0">
              {remaining > 0 ? `${formatINR(remaining)} to go.` : 'Target reached — keep growing it!'}
            </p>
            <div className="input-prefix">
              <span>₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                placeholder="Amount"
                className="form-input form-input-lg"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                aria-label="Amount"
              />
            </div>
            <div className="chip-row">
              {quickAmounts.map((a) => (
                <button type="button" key={a} className={`chip ${Number(fundAmount) === a ? 'is-active' : ''}`} onClick={() => setFundAmount(String(a))}>
                  {formatINR(a)}
                </button>
              ))}
              {remaining > 0 && (
                <button type="button" className={`chip ${Number(fundAmount) === remaining ? 'is-active' : ''}`} onClick={() => setFundAmount(String(remaining))}>
                  Complete it ({formatINR(remaining)})
                </button>
              )}
            </div>
            <button type="submit" className="btn-primary btn-block" disabled={!(parseFloat(fundAmount) > 0)}>
              Add funds
            </button>
          </form>
        )}
      </Sheet>
    </div>
  );
};

export default Goals;
