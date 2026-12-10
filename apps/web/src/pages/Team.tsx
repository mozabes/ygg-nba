import { Link, useNavigate, useParams } from 'react-router';
import { seasonLabel, team as findTeam } from '@ygg-nba/shared';
import { GameFeature } from '../components/Games';
import { useStandings, useTeamGames } from '../lib/api';
import { formatShortDay, teamName, tipTime } from '../lib/format';
import { usePrefs } from '../lib/prefs';
import { Logo } from '../components/Logo';
import { FollowButton } from '../components/TeamList';

export function Team() {
  const abbr = (useParams().abbr ?? '').toUpperCase();
  const navigate = useNavigate();
  const t = findTeam(abbr);
  const { data, isPending } = useTeamGames(abbr);
  const standings = useStandings().data;
  const { teams } = usePrefs();
  if (!t) return <p className="empty">No such team.</p>;

  const games = data?.games ?? [];
  const played = games.filter((g) => g.state === 'post' && g.homeScore !== null).reverse();
  const live = games.find((g) => g.state === 'in');
  const upcoming = games.filter((g) => g.state === 'pre');
  const next = live ?? upcoming[0];
  const s = standings?.rows.find((r) => r.team === abbr);

  return (
    <>
      <div className="team-head">
        <Logo abbr={t.abbr} size={112} />
        <h1 className="disp h1">{t.city} {t.name}</h1>
        <FollowButton abbr={t.abbr} name={t.name} />
      </div>
      <p className="mono muted lede" style={{ marginTop: 24 }}>
        {s ? `${s.wins}–${s.losses} · ${s.seed}${['th', 'st', 'nd', 'rd'][s.seed] ?? 'th'} in the ${t.conf} · ${s.streak}` : t.conf}
        {data && ` · ${seasonLabel(data.season)}`}
      </p>

      {next && (
        <section>
          <h2 className="disp h2">{live ? 'Live now' : 'Next up'}</h2>
          <div className="features">
            <GameFeature game={next} mine={teams} />
          </div>
        </section>
      )}

      <section className="section">
        <h2 className="disp h2">Game log</h2>
        {isPending && <p className="empty">Loading…</p>}
        {!isPending && played.length === 0 && <p className="empty">No finished games stored yet.</p>}
        {played.length > 0 && (
          <div className="scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="team">Opponent</th>
                  <th>Result</th>
                  <th>Score</th>
                  <th>Record</th>
                  <th aria-label="Box score" />
                </tr>
              </thead>
              <tbody>
                {played.map((g) => {
                  const home = g.home === abbr;
                  const us = (home ? g.homeScore : g.awayScore) ?? 0;
                  const them = (home ? g.awayScore : g.homeScore) ?? 0;
                  const won = us > them;
                  return (
                    // The whole row opens the box score; the date is the real link for keyboard users.
                    <tr key={g.id} className="clickable" onClick={() => navigate(`/games/${g.id}`)}>
                      <td>
                        <Link to={`/games/${g.id}`} className="muted" style={{ textDecoration: 'none' }}>{formatShortDay(g.day)}</Link>
                      </td>
                      <td className="team">
                        <span className="opp">
                          <span className="muted" style={{ display: 'inline-block', width: 28 }}>{home ? 'vs' : 'at'}</span>
                          <Logo abbr={home ? g.away : g.home} size={28} />
                          {teamName(home ? g.away : g.home)}
                        </span>
                      </td>
                      <td className={won ? '' : 'accent'} style={{ fontWeight: 600 }}>{won ? 'W' : 'L'}</td>
                      <td>{us}–{them}</td>
                      <td className="muted">{(home ? g.homeRecord : g.awayRecord) ?? ''}</td>
                      <td className={g.highlight ? 'accent' : 'muted'}>{g.highlight ? '▶ Highlights' : 'Box'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {upcoming.length > 1 && (
        <section className="section thin">
          <h2 className="disp h2">Coming up</h2>
          <div className="rows">
            {upcoming.slice(next === upcoming[0] ? 1 : 0, 11).map((g) => (
              <Link key={g.id} to={`/games/${g.id}`} className="row">
                <span className="mono muted">{formatShortDay(g.day)}</span>
                <span className="row-match">
                  <span className="row-team">
                    <Logo abbr={g.home === abbr ? g.away : g.home} size={32} />
                    {g.home === abbr ? `vs ${teamName(g.away)}` : `at ${teamName(g.home)}`}
                  </span>
                </span>
                <span className="row-watch mono muted">{tipTime(g.start)}</span>
                <span className="row-end" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
