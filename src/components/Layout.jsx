import { useState } from 'react';
import BottomNav, { TAB_ORDER } from './BottomNav';
import Home from './Home';
import Plan from './Plan';
import Transactions from './Transactions';
import Invest from './Invest';
import Goals from './Goals';
import Profile from './Profile';

// Profile sits "after" the nav tabs for transition direction purposes.
const tabIndex = (id) => {
  const i = TAB_ORDER.indexOf(id);
  return i === -1 ? TAB_ORDER.length : i;
};

function Layout({ profile, onProfileUpdate }) {
  const [currentTab, setCurrentTab] = useState('home');
  const [direction, setDirection] = useState('');

  const changeTab = (next) => {
    if (next === currentTab) return;
    setDirection(tabIndex(next) > tabIndex(currentTab) ? 'from-right' : 'from-left');
    setCurrentTab(next);
    window.scrollTo?.(0, 0);
  };

  const renderTab = () => {
    switch (currentTab) {
      case 'transactions':
        return <Transactions profile={profile} />;
      case 'plan':
        return <Plan profile={profile} onTabChange={changeTab} />;
      case 'invest':
        return <Invest />;
      case 'goals':
        return <Goals profile={profile} />;
      case 'profile':
        return <Profile profile={profile} onProfileUpdate={onProfileUpdate} />;
      case 'home':
      default:
        return <Home profile={profile} onTabChange={changeTab} />;
    }
  };

  return (
    <div className="app-container">
      <header className="top-bar animate-fade-in">
        <h1 className="logo-text"><span className="logo-fin">Fin</span><span className="logo-pilot">Pilot</span></h1>
        <button
          className={`avatar-circle ${currentTab === 'profile' ? 'is-active' : ''}`}
          onClick={() => changeTab('profile')}
          title="Profile settings"
          aria-label="Open profile settings"
        >
          {profile?.name ? (
            profile.name.charAt(0).toUpperCase()
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="7" r="4.5" /><path d="M20 21c0-3.9-3.6-7-8-7s-8 3.1-8 7" /></svg>
          )}
        </button>
      </header>
      <main key={currentTab} className={`page ${direction}`}>
        {renderTab()}
      </main>
      <BottomNav currentTab={currentTab} onTabChange={changeTab} />
    </div>
  );
}

export default Layout;
