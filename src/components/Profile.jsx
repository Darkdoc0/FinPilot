import { useEffect, useState } from 'react';
import { auth, provider, signInWithPopup, signOut, onAuthStateChanged } from '../utils/firebase';
import { pullFromCloud, syncToCloud } from '../utils/cloudSync';
import Sheet from './ui/Sheet';
import { useToast } from './ui/Toast';
import { formatINR } from './ui/hooks';

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark', bg: '#0b1120', surface: '#111827', accent: '#00e69d' },
  { value: 'light', label: 'Light', bg: '#f6f7fb', surface: '#ffffff', accent: '#3b6cf6' },
  { value: 'midnight', label: 'Midnight', bg: '#0f0a1e', surface: '#1a1232', accent: '#a78bfa' },
  { value: 'ocean', label: 'Ocean', bg: '#0a1628', surface: '#0f2035', accent: '#22d3ee' },
];

function ThemePreview({ t }) {
  return (
    <span style={{ display: 'block', width: '100%', height: 54, borderRadius: 10, background: t.bg, padding: 8, marginBottom: 8, border: '1px solid rgba(128,128,128,0.25)' }} aria-hidden="true">
      <span style={{ display: 'block', height: '100%', borderRadius: 6, background: t.surface, padding: 6 }}>
        <span style={{ display: 'block', width: '45%', height: 6, borderRadius: 3, background: t.accent, marginBottom: 5 }} />
        <span style={{ display: 'block', width: '70%', height: 4, borderRadius: 2, background: t.accent, opacity: 0.35 }} />
      </span>
    </span>
  );
}

export default function Profile({ profile, onProfileUpdate }) {
  const toast = useToast();
  const [currentTheme, setCurrentTheme] = useState(profile?.theme || 'dark');
  const [currentUser, setCurrentUser] = useState(null);
  const [syncState, setSyncState] = useState(null); // 'push' | 'pull' | null
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!auth) return undefined;
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) pullFromCloud();
    });
    return () => unsub();
  }, []);

  const handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleThemeChange = (themeValue) => {
    setCurrentTheme(themeValue);
    document.documentElement.setAttribute('data-theme', themeValue);
    onProfileUpdate?.({ ...profile, theme: themeValue });
  };

  const handleLogin = async () => {
    if (!auth) {
      toast('Cloud sync is not configured', 'error');
      return;
    }
    try {
      await signInWithPopup(auth, provider);
      toast('Signed in', 'success');
    } catch (e) {
      console.error(e);
      toast('Sign-in failed. Please try again.', 'error');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast('Signed out', 'info');
  };

  const handleForceSync = async () => {
    setSyncState('push');
    try {
      await syncToCloud();
      toast('Saved to cloud', 'success');
    } catch {
      toast('Could not save to cloud', 'error');
    }
    setSyncState(null);
  };

  const handlePullData = async () => {
    setSyncState('pull');
    const success = await pullFromCloud();
    setSyncState(null);
    if (success) {
      toast('Data restored — reloading…', 'success');
      setTimeout(() => window.location.reload(), 900);
    } else {
      toast('No cloud backup found', 'info');
    }
  };

  return (
    <div className="stagger" style={{ paddingBottom: 24 }}>
      <header className="page-header">
        <h1 className="page-title">Your profile</h1>
        <p className="page-subtitle">Preferences, sync and data.</p>
      </header>

      <section className="hero-card mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div
            className="animate-pop"
            style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', width: 60, height: 60, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-heading)', boxShadow: 'var(--shadow-primary)' }}
          >
            {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="m-0" style={{ fontSize: '1.25rem' }}>{profile?.name || 'User'}</h3>
            <p className="hero-muted m-0 text-sm" style={{ textTransform: 'capitalize' }}>
              {profile?.mode || 'Unknown'} · {profile?.riskProfile || 'moderate'} risk
            </p>
          </div>
        </div>
        <div className="grid-2">
          <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--hero-border)' }}>
            <div className="hero-muted text-xs font-semibold mb-1">Monthly income</div>
            <div className="font-bold tabular" style={{ color: 'var(--color-primary)' }}>{formatINR(profile?.income)}</div>
          </div>
          <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--hero-border)' }}>
            <div className="hero-muted text-xs font-semibold mb-1">Essentials</div>
            <div className="font-bold tabular" style={{ color: 'var(--color-warning)' }}>{formatINR(profile?.essentialExpenses)}</div>
          </div>
        </div>
      </section>

      <section className="card mb-6">
        <h3 className="text-lg mb-4">App theme</h3>
        <div className="option-grid">
          {THEME_OPTIONS.map((t) => (
            <button
              key={t.value}
              onClick={() => handleThemeChange(t.value)}
              className={`option-card ${currentTheme === t.value ? 'is-active' : ''}`}
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: 0 }}
              aria-pressed={currentTheme === t.value}
            >
              <ThemePreview t={t} />
              <span className="flex items-center justify-between">
                {t.label}
                {currentTheme === t.value && <span className="text-primary animate-pop">✓</span>}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card mb-6">
        <h3 className="text-lg mb-2">Cloud backup & sync</h3>
        {!currentUser ? (
          <>
            <p className="text-muted text-sm">Sign in to back up your data and use it on any device.</p>
            <button onClick={handleLogin} className="btn btn-block" style={{ background: '#fff', color: '#1f2937', borderColor: '#e5e7eb' }}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
              Sign in with Google
            </button>
          </>
        ) : (
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-4" style={{ padding: '0.75rem', background: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)' }}>
              {currentUser.photoURL && <img src={currentUser.photoURL} alt="" style={{ width: 40, height: 40, borderRadius: '50%' }} />}
              <div>
                <div className="font-bold text-sm">{currentUser.displayName}</div>
                <div className="text-xs text-success">Connected</div>
              </div>
            </div>
            <div className="grid-2 mb-2">
              <button onClick={handleForceSync} className="btn-primary btn-sm" style={{ padding: '0.75rem' }} disabled={!!syncState}>
                {syncState === 'push' ? <><span className="spinner" /> Saving…</> : 'Back up now'}
              </button>
              <button onClick={handlePullData} className="btn btn-sm" style={{ padding: '0.75rem' }} disabled={!!syncState}>
                {syncState === 'pull' ? <><span className="spinner" /> Restoring…</> : 'Restore'}
              </button>
            </div>
            <button onClick={handleLogout} className="btn btn-ghost btn-block btn-sm" style={{ border: 'none', color: 'var(--color-text-muted)' }}>
              Sign out
            </button>
          </div>
        )}
      </section>

      <section className="card text-center">
        <h3 className="text-lg mb-1">Start over?</h3>
        <p className="text-muted text-sm">Clears your local profile, goals, transactions and portfolio.</p>
        <button onClick={() => setConfirmReset(true)} className="btn btn-sm" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger-bg)' }}>
          Reset data
        </button>
      </section>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all data?">
        <p className="text-muted">This permanently deletes everything stored on this device. Cloud backups are not affected.</p>
        <div className="grid-2">
          <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleReset}>Delete everything</button>
        </div>
      </Sheet>
    </div>
  );
}
