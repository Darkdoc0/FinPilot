const svgProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const TABS = [
  {
    id: 'home',
    label: 'Home',
    icon: (active) => (
      <svg {...svgProps} strokeWidth={active ? 2.4 : 2}>
        <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H4.5A1.5 1.5 0 0 1 3 20z" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.18 : 0} />
      </svg>
    ),
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: (active) => (
      <svg {...svgProps} strokeWidth={active ? 2.4 : 2}>
        <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
      </svg>
    ),
  },
  {
    id: 'plan',
    label: 'Plan',
    icon: (active) => (
      <svg {...svgProps} strokeWidth={active ? 2.4 : 2}>
        <path d="M21.2 15.9A10 10 0 1 1 8 2.8" />
        <path d="M22 12A10 10 0 0 0 12 2v10z" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.3 : 0} />
      </svg>
    ),
  },
  {
    id: 'invest',
    label: 'Invest',
    icon: (active) => (
      <svg {...svgProps} strokeWidth={active ? 2.4 : 2}>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
  {
    id: 'goals',
    label: 'Goals',
    icon: (active) => (
      <svg {...svgProps} strokeWidth={active ? 2.4 : 2}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    ),
  },
];

export const TAB_ORDER = TABS.map((t) => t.id);

function BottomNav({ currentTab, onTabChange }) {
  const activeIndex = TAB_ORDER.indexOf(currentTab);

  return (
    <nav
      className={`bottom-nav ${activeIndex === -1 ? 'no-active' : ''}`}
      style={{ '--index': Math.max(0, activeIndex), '--count': TABS.length }}
      aria-label="Main navigation"
    >
      <div className="bottom-nav-inner">
        <span className="nav-indicator" aria-hidden="true" />
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              className={`nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="icon">{tab.icon(isActive)}</span>
              <span className="label">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
