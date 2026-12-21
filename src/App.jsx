import { useState, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import './index.css';
import Onboarding from './components/Onboarding';
import Layout from './components/Layout';
import FinPilotAI from './components/FinPilotAI';
import { ToastProvider } from './components/ui/Toast';
import { loadProfile, saveProfile } from './utils/storage';

function App() {
  const [profile, setProfile] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = loadProfile();
    if (saved) {
      setProfile(saved);
      document.documentElement.setAttribute('data-theme', saved.theme || 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    setIsLoaded(true);
  }, []);

  const handleOnboardingComplete = (data) => {
    saveProfile(data);
    setProfile(data);
    document.documentElement.setAttribute('data-theme', data.theme);
  };

  const handleProfileUpdate = (data) => {
    saveProfile(data);
    setProfile(data);
  };

  if (!isLoaded) return null;

  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      {!profile ? (
        <div className="app-container" style={{ paddingBottom: '1.25rem' }}>
          <div className="top-bar justify-center animate-fade-in">
            <h1 className="logo-text"><span className="logo-fin">Fin</span><span className="logo-pilot">Pilot</span></h1>
          </div>
          <Onboarding onComplete={handleOnboardingComplete} />
        </div>
      ) : (
        <>
          <Layout profile={profile} onProfileUpdate={handleProfileUpdate} />
          <FinPilotAI profile={profile} />
        </>
      )}
    </ToastProvider>
    </MotionConfig>
  );
}

export default App;
