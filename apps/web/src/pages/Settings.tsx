import { useState } from 'react';
import { Checkbox, Select, ToggleGroup } from '@mozabes/ygg-ui';
import { MARKETS, SERVICES, TEAMS } from '@ygg-nba/shared';
import { setPrefs, toggleService, toggleTeam, usePrefs } from '../lib/prefs';
import { applyTheme, storedTheme, type ThemeChoice } from '../lib/theme';

export function Settings() {
  const prefs = usePrefs();
  const [theme, setTheme] = useState<ThemeChoice>(storedTheme());
  const sorted = [...TEAMS].sort((a, b) => a.city.localeCompare(b.city));

  return (
    <>
      <h1 className="disp h1" style={{ marginBottom: 8 }}>Settings</h1>
      <p className="muted" style={{ margin: '0 0 32px' }}>Saved in this browser only. No account needed.</p>
      <div className="settings">
        <section>
          <h2 className="disp h2">Teams you follow</h2>
          <div className="team-grid">
            {sorted.map((t) => (
              <div key={t.abbr} className="team-cell">
                <span style={{ fontWeight: 600 }}>{t.city} {t.name}</span>
                <button type="button" className="follow" aria-pressed={prefs.teams.includes(t.abbr)} aria-label={`Follow the ${t.name}`} onClick={() => toggleTeam(t.abbr)}>
                  {prefs.teams.includes(t.abbr) ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="disp h2">Where you watch from</h2>
          <Select
            label="TV market"
            helpText="Games of teams in your market are blacked out on League Pass and shown on local channels instead."
            value={prefs.market ?? ''}
            onChange={(e) => setPrefs({ market: e.currentTarget.value || null })}
          >
            <option value="">Outside every team’s market</option>
            {MARKETS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </Select>
        </section>

        <section>
          <h2 className="disp h2">What you have</h2>
          <div className="services">
            {SERVICES.map((s) => (
              <Checkbox key={s.id} label={s.label} helpText={s.help} checked={prefs.services.includes(s.id)} onChange={() => toggleService(s.id)} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="disp h2">Theme</h2>
          <ToggleGroup
            aria-label="Theme"
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
              { value: 'system', label: 'Match device' },
            ]}
            value={theme}
            onChange={(v) => {
              setTheme(v as ThemeChoice);
              applyTheme(v as ThemeChoice);
            }}
          />
        </section>
      </div>
    </>
  );
}
