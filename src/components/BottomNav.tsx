import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/', label: 'Today', icon: 'home' },
  { to: '/pillars', label: 'Pillars', icon: 'pillars' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
  { to: '/insights', label: 'Insights', icon: 'insights' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

function Icon({ name }: { name: string }) {
  const props = {
    width: 22,
    height: 22,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'home':
      return (
        <svg {...props} viewBox="0 0 24 24">
          <path d="M3 11l9-8 9 8" />
          <path d="M5 10v10h14V10" />
        </svg>
      );
    case 'pillars':
      return (
        <svg {...props} viewBox="0 0 24 24">
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case 'progress':
      return (
        <svg {...props} viewBox="0 0 24 24">
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M7 15l4-4 3 3 5-7" />
        </svg>
      );
    case 'insights':
      return (
        <svg {...props} viewBox="0 0 24 24">
          <path d="M12 3a7 7 0 00-4 12.5V18a2 2 0 002 2h4a2 2 0 002-2v-2.5A7 7 0 0012 3z" />
          <path d="M9 21h6" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.6 1.6 0 00.3 1.7l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.7-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.7.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.7 1.6 1.6 0 00-1.5-1H3a2 2 0 110-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.7l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.7.3H9a1.6 1.6 0 001-1.5V3a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.7-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.7V9a1.6 1.6 0 001.5 1H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z" />
        </svg>
      );
    default:
      return null;
  }
}

export function BottomNav() {
  return (
    <nav className="sticky bottom-0 left-0 right-0 z-30 border-t border-ink-200 bg-white/95 backdrop-blur-md dark:border-ink-700 dark:bg-ink-900/95">
      <div className="safe-bottom mx-auto flex max-w-xl items-stretch justify-between px-2 pt-1.5">
        {TABS.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-1.5 text-[11px] font-medium transition ${
                isActive
                  ? 'text-ink-900 dark:text-ink-50'
                  : 'text-ink-400 dark:text-ink-400'
              }`
            }
          >
            <Icon name={tab.icon} />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
