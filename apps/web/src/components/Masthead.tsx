import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { Button, Link, MoonIcon, Stack, SunIcon, Text } from '@mozabes/ygg-ui';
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
    <Button className="icon-btn" onClick={() => applyTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}

/* ygg-ui gap: Navbar puts the links beside the brand; the paper has a title row, a heavy rule
   inside the column, then the section links on their own row. */
export function Masthead() {
  const today = easternDay();
  return (
    <header className="mast">
      <Stack direction="row" justify="between" align="center" wrap className="mast-top">
        <Link href="/" className="disp mast-title">
          YGG <Text as="span" size="inherit" className="accent">NBA</Text>
        </Link>
        <Stack direction="row" align="center" className="mast-right">
          <Text as="span" size="inherit" className="mono">
            {formatLongDay(today)} · {seasonLabel(seasonFor(today))}
          </Text>
          <ThemeButton />
        </Stack>
      </Stack>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end>Tonight</NavLink>
        <NavLink to="/standings">Standings</NavLink>
        <NavLink to="/settings">Settings</NavLink>
      </nav>
    </header>
  );
}
