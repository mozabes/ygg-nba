import { Link, useParams } from 'react-router';
import { addDays, easternDay, isDay } from '@ygg-nba/shared';
import { GameFeature, GameRow } from '../components/Games';
import { useDay } from '../lib/api';
import { dayTitle, formatLongDay, formatShortDay, formatWeekday, zoneName } from '../lib/format';
import { usePrefs } from '../lib/prefs';

export function Day() {
  const params = useParams();
  const today = easternDay();
  const day = params.day && isDay(params.day) ? params.day : today;
  const first = useDay(day);
  // A day with no games (off nights, All-Star break) shows the next slate rather than nothing.
  const jumpTo = first.data && first.data.games.length === 0 ? first.data.nextDay : null;
  const next = useDay(jumpTo ?? day);
  const { data, isPending, error } = jumpTo ? next : first;
  const shown = jumpTo ?? day;
  const prefs = usePrefs();
  const games = data?.games ?? [];
  const mine = games.filter((g) => prefs.teams.includes(g.home) || prefs.teams.includes(g.away));
  const rest = games.filter((g) => !mine.includes(g));
  const strip = [-1, 0, 1].map((n) => addDays(day, n));
  const href = (d: string) => (d === today ? '/' : `/day/${d}`);

  return (
    <>
      <div className="daybar">
        <h1 className="disp h1">{dayTitle(day)}</h1>
        <nav className="daynav" aria-label="Days">
          {strip.map((d) => (
            <Link key={d} to={href(d)} className={d === day ? 'current' : ''} aria-current={d === day ? 'page' : undefined}>
              {formatWeekday(d)} {formatShortDay(d)}
            </Link>
          ))}
        </nav>
      </div>
      {jumpTo && (
        <p className="disp accent" style={{ margin: '0 0 8px', fontSize: 26 }}>
          No games {day === today ? 'tonight' : 'this day'}. Next up: {dayTitle(jumpTo) === 'Tomorrow' ? 'tomorrow' : formatLongDay(jumpTo)}
        </p>
      )}
      <p className="mono muted" style={{ margin: '0 0 24px', fontSize: 13 }}>
        {isPending ? 'Loading…' : `${games.length} game${games.length === 1 ? '' : 's'}`}
        {jumpTo && ` on ${formatLongDay(shown)}`}
        {mine.length > 0 && ` · ${mine.length} with your teams`} · times in {zoneName()}
      </p>
      {error && <p className="empty">Couldn’t load games: {String(error.message)}</p>}

      {mine.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <h2 className="disp h2">Your teams</h2>
          <div className="features">
            {mine.map((g) => (
              <GameFeature key={g.id} game={g} mine={prefs.teams} />
            ))}
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className={mine.length > 0 ? 'section' : ''} style={mine.length > 0 ? undefined : { marginTop: 24 }}>
          <h2 className="disp h2">{mine.length > 0 ? 'Around the league' : 'All games'}</h2>
          <div className="rows">
            {rest.map((g) => (
              <GameRow key={g.id} game={g} />
            ))}
          </div>
        </section>
      )}

      {!isPending && !error && games.length === 0 && <p className="empty">No games scheduled.</p>}

      {games.length > 0 && prefs.teams.length === 0 && (
        <p className="foot" style={{ marginTop: 24 }}>
          Want your teams on top? Follow them in <Link to="/settings">Settings</Link>.
        </p>
      )}
    </>
  );
}
