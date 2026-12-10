import { Link } from 'react-router';
import { TEAMS, type Conference } from '@ygg-nba/shared';
import { Logo } from '../components/Logo';
import { toggleTeam, usePrefs } from '../lib/prefs';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <button type="button" className="follow" aria-pressed={on} aria-label={`${on ? 'Unfollow' : 'Follow'} the ${name}`} onClick={() => toggleTeam(abbr)}>
      {on ? 'Following' : 'Follow'}
    </button>
  );
}

export function Teams() {
  const conf = (c: Conference) => TEAMS.filter((t) => t.conf === c).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <>
      <h1 className="disp h1" style={{ marginBottom: 56 }}>Teams</h1>
      {(['East', 'West'] as const).map((c, i) => (
        <section key={c} className={i ? 'section thin' : ''}>
          <h2 className="disp h2">{c}</h2>
          <div className="team-grid">
            {conf(c).map((t) => (
              <div key={t.abbr} className="team-cell">
                <Link to={`/teams/${t.abbr}`} className="team-name">
                  <Logo abbr={t.abbr} size={40} />
                  {t.city} {t.name}
                </Link>
                <FollowButton abbr={t.abbr} name={t.name} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
