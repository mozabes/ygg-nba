import { Link } from 'react-router';
import { TEAMS, type Conference } from '@ygg-nba/shared';
import { toggleTeam, usePrefs } from '../lib/prefs';
import { Logo } from './Logo';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <button type="button" className="follow" aria-pressed={on} aria-label={`${on ? 'Unfollow' : 'Follow'} the ${name}`} onClick={() => toggleTeam(abbr)}>
      {on ? 'Following' : 'Follow'}
    </button>
  );
}

/** Every team, East then West, each with a follow button. Names link to the team page. */
export function TeamList() {
  const conf = (c: Conference) => TEAMS.filter((t) => t.conf === c).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <div className="conf-lists">
      {(['East', 'West'] as const).map((c) => (
        <section key={c}>
          <h3 className="disp conf-title">{c}</h3>
          <div className="team-grid">
            {conf(c).map((t) => (
              <div key={t.abbr} className="team-cell">
                <Link to={`/teams/${t.abbr}`} className="team-name">
                  <Logo abbr={t.abbr} size={36} />
                  {t.city} {t.name}
                </Link>
                <FollowButton abbr={t.abbr} name={t.name} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
