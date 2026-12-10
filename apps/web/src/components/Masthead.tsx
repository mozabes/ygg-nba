import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { easternDay, seasonFor, seasonLabel } from '@ygg-nba/shared';
import { applyTheme, isDark } from '../lib/theme';
import { formatLongDay } from '../lib/format';

function ThemeButton() {
  const [dark, setDark] = useState(isDark());
  useEffect(() => {
    const on = () => setDark(isDark());
    window.addEventListener('ygg-nba:theme', on);
    return () => window.removeEventListener('ygg-nba:theme', on);
  }, []);
  return (
    <button type="button" className="icon-btn" onClick={() => applyTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {dark ? (
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

export function Masthead() {
  const today = easternDay();
  return (
    <header className="mast">
      <div className="mast-top">
        <Link to="/" className="disp mast-title">
          YGG <span className="accent">NBA</span>
        </Link>
        <div className="mast-right">
          <span className="mono">
            {formatLongDay(today)} · {seasonLabel(seasonFor(today))}
          </span>
          <ThemeButton />
        </div>
      </div>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end>Tonight</NavLink>
        <NavLink to="/standings">Standings</NavLink>
        <NavLink to="/teams">Teams</NavLink>
        <NavLink to="/settings">Settings</NavLink>
      </nav>
    </header>
  );
}
