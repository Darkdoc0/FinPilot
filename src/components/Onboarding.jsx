import { useState } from 'react';
import { formatINR } from './ui/hooks';

const TOTAL_STEPS = 9;

const MODES = [
  { value: 'student', label: 'Student', emoji: '🎓' },
  { value: 'salaried', label: 'Salaried', emoji: '💼' },
  { value: 'freelancer', label: 'Freelancer', emoji: '🧑‍💻' },
  { value: 'household', label: 'Household', emoji: '🏡' },
];

const EMERGENCY = [
  { value: 'none', label: 'Starting out', desc: 'Little or nothing set aside yet' },
  { value: 'partial', label: '1–2 months saved', desc: 'A cushion, but still building' },
  { value: 'full', label: '3–6 months saved', desc: 'Well covered for surprises' },
];

const RISK = [
  { value: 'conservative', label: 'Conservative', emoji: '🛡️', desc: 'Stability first, slower growth' },
  { value: 'moderate', label: 'Moderate', emoji: '⚖️', desc: 'A balance of growth and safety' },
  { value: 'aggressive', label: 'Aggressive', emoji: '🚀', desc: 'Comfortable with big swings' },
];

const THEMES = [
  { value: 'dark', label: 'Dark', bg: '#0b1120', accent: '#00e69d' },
  { value: 'light', label: 'Light', bg: '#f6f7fb', accent: '#3b6cf6' },
  { value: 'midnight', label: 'Midnight', bg: '#0f0a1e', accent: '#a78bfa' },
  { value: 'ocean', label: 'Ocean', bg: '#0a1628', accent: '#22d3ee' },
];

const Check = () => (
  <span className="option-check" aria-hidden="true">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  </span>
);

function OptionGroup({ options, value, onChange, oneCol = false }) {
  return (
    <div className={`option-grid ${oneCol ? 'one-col' : ''}`} role="radiogroup">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          className={`option-card ${value === o.value ? 'is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.emoji && <span className="option-emoji">{o.emoji}</span>}
          {o.swatch}
          <span>
            {o.label}
            {o.desc && <span className="option-desc">{o.desc}</span>}
          </span>
          <Check />
        </button>
      ))}
    </div>
  );
}

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState('forward');
  const [touched, setTouched] = useState(false);
  const [goalsText, setGoalsText] = useState('');
  const [profile, setProfile] = useState({
    name: '',
    mode: 'salaried',
    income: '',
    essentialExpenses: '',
    goals: [],
    emergencyFundStatus: 'none',
    riskProfile: 'moderate',
    theme: 'dark',
  });

  const handleChange = (field, value) => setProfile((prev) => ({ ...prev, [field]: value }));

  const income = Number(profile.income);
  const essentials = Number(profile.essentialExpenses);
  const stepError = (() => {
    if (step === 1 && !profile.name.trim()) return 'Please enter your name';
    if (step === 3 && !(income > 0)) return 'Enter your monthly income';
    if (step === 4 && (profile.essentialExpenses === '' || essentials < 0)) return 'Enter your essential expenses (0 is fine)';
    return null;
  })();
  const blocking = !!stepError;
  const softWarning = step === 4 && profile.essentialExpenses !== '' && essentials > income
    ? 'Essentials are higher than your income — double-check?'
    : null;

  const nextStep = () => {
    setTouched(true);
    if (blocking) return;
    setTouched(false);
    setDirection('forward');
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };
  const prevStep = () => {
    setTouched(false);
    setDirection('back');
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleFinish = () => {
    const goals = goalsText.split(',').map((g) => g.trim()).filter(Boolean);
    onComplete({ ...profile, name: profile.name.trim(), goals });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (step < TOTAL_STEPS) nextStep();
    }
  };

  const showError = touched && stepError;
  const message = showError ? stepError : softWarning;

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <h2 className="mb-2">Welcome to FinPilot</h2>
            <p className="text-muted mb-6">What should we call you?</p>
            <input autoFocus type="text" placeholder="Your name" value={profile.name} onChange={(e) => handleChange('name', e.target.value)} className={`form-input form-input-lg ${showError ? 'is-invalid' : ''}`} />
          </>
        );
      case 2:
        return (
          <>
            <h2 className="mb-2">Hi {profile.name.trim().split(' ')[0]} 👋</h2>
            <p className="text-muted mb-6">Which best describes you?</p>
            <OptionGroup options={MODES} value={profile.mode} onChange={(v) => handleChange('mode', v)} />
          </>
        );
      case 3:
        return (
          <>
            <h2 className="mb-2">Monthly income</h2>
            <p className="text-muted mb-6">Your average take-home pay each month.</p>
            <div className="input-prefix">
              <span>₹</span>
              <input autoFocus type="number" inputMode="numeric" min="0" placeholder="50000" value={profile.income} onChange={(e) => handleChange('income', e.target.value)} className={`form-input form-input-lg ${showError ? 'is-invalid' : ''}`} />
            </div>
          </>
        );
      case 4:
        return (
          <>
            <h2 className="mb-2">Essential expenses</h2>
            <p className="text-muted mb-6">Rent, groceries, utilities, EMIs — the must-pays.</p>
            <div className="input-prefix">
              <span>₹</span>
              <input autoFocus type="number" inputMode="numeric" min="0" placeholder="20000" value={profile.essentialExpenses} onChange={(e) => handleChange('essentialExpenses', e.target.value)} className={`form-input form-input-lg ${showError ? 'is-invalid' : ''}`} />
            </div>
            {income > 0 && profile.essentialExpenses !== '' && essentials <= income && (
              <p className="text-sm text-muted mt-2 mb-0 animate-fade-in">
                That leaves <strong className="text-primary">{formatINR(income - essentials)}</strong> for everything else.
              </p>
            )}
          </>
        );
      case 5:
        return (
          <>
            <h2 className="mb-2">Upcoming bills</h2>
            <p className="text-muted mb-6">You'll be able to set up a bills calendar later. Nothing to do here for now.</p>
            <div className="card card-sm flex items-center gap-3">
              <span className="option-emoji" style={{ fontSize: '1.6rem' }}>🗓️</span>
              <span className="text-sm text-muted">Bill reminders are coming soon.</span>
            </div>
          </>
        );
      case 6:
        return (
          <>
            <h2 className="mb-2">Financial goals</h2>
            <p className="text-muted mb-6">What are you saving for? Separate with commas.</p>
            <input autoFocus type="text" placeholder="e.g. Laptop, Vacation" value={goalsText} onChange={(e) => setGoalsText(e.target.value)} className="form-input" />
            <div className="chip-row mt-4">
              {['Emergency fund', 'Vacation', 'New phone', 'Higher studies'].map((g) => {
                const list = goalsText.split(',').map((x) => x.trim()).filter(Boolean);
                const active = list.includes(g);
                return (
                  <button
                    type="button"
                    key={g}
                    className={`chip ${active ? 'is-active' : ''}`}
                    onClick={() => setGoalsText((active ? list.filter((x) => x !== g) : [...list, g]).join(', '))}
                  >
                    {active ? '✓ ' : '+ '}{g}
                  </button>
                );
              })}
            </div>
          </>
        );
      case 7:
        return (
          <>
            <h2 className="mb-2">Emergency fund</h2>
            <p className="text-muted mb-6">How much of a safety net do you have?</p>
            <OptionGroup oneCol options={EMERGENCY} value={profile.emergencyFundStatus} onChange={(v) => handleChange('emergencyFundStatus', v)} />
          </>
        );
      case 8:
        return (
          <>
            <h2 className="mb-2">Risk comfort</h2>
            <p className="text-muted mb-6">How do you feel about investment ups and downs?</p>
            <OptionGroup oneCol options={RISK} value={profile.riskProfile} onChange={(v) => handleChange('riskProfile', v)} />
          </>
        );
      case 9:
        return (
          <>
            <h2 className="mb-2">Choose a theme</h2>
            <p className="text-muted mb-6">You can change this any time in your profile.</p>
            <OptionGroup
              options={THEMES.map((t) => ({
                ...t,
                swatch: (
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`, border: '2px solid var(--color-border)', flexShrink: 0 }} />
                ),
              }))}
              value={profile.theme}
              onChange={(v) => {
                handleChange('theme', v);
                document.documentElement.setAttribute('data-theme', v);
              }}
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="onboarding-shell">
      <div className="glass-panel onboarding-card animate-pop" onKeyDown={onKeyDown}>
        <div className="onboarding-progress" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={TOTAL_STEPS}>
          <div style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
        </div>

        <svg className="onboarding-logo" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>

        <div key={step} className={`step-body ${direction === 'forward' ? 'step-forward' : 'step-back'}`}>
          {renderStep()}
          {message && <p className={`text-sm mt-2 mb-0 animate-fade-in ${showError ? 'text-danger' : 'text-muted'}`}>{message}</p>}
        </div>

        <div className="flex gap-3 mt-6">
          <button className="btn flex-1" onClick={prevStep} disabled={step === 1} style={{ padding: '0.95rem' }}>
            Back
          </button>
          {step < TOTAL_STEPS ? (
            <button className="btn-primary flex-1" onClick={nextStep} style={{ padding: '0.95rem' }}>
              {step === 5 ? 'Skip' : 'Next'}
            </button>
          ) : (
            <button className="btn-primary flex-1" onClick={handleFinish} style={{ padding: '0.95rem' }}>
              Enter FinPilot
            </button>
          )}
        </div>

        <div className="step-dots" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span key={i} className={i + 1 === step ? 'is-current' : i + 1 < step ? 'is-done' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}
