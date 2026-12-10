import { Link } from 'react-router';
import type { Standing } from '@ygg-nba/shared';
import { useStandings } from '../lib/api';
import { formatLongDay } from '../lib/format';
import { usePrefs } from '../lib/prefs';
import { team } from '@ygg-nba/shared';
import { Logo } from '../components/Logo';

const pct = (s: Standing) => (s.wins + s.losses === 0 ? '.000' : (s.wins / (s.wins + s.losses)).toFixed(3).replace(/^0/, ''));

function ConfTable({ name, rows, mine }: { name: string; rows: Standing[]; mine: string[] }) {
  return (
    <section className="scroll">
      <table className="table">
        <thead>
          <tr>
            <th aria-label="Seed" />
            <th className="team">{name}</th>
            <th>W</th>
            <th>L</th>
            <th>Pct</th>
            <th>GB</th>
            <th>Home</th>
            <th>Road</th>
            <th>L10</th>
            <th>Strk</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const cls = [mine.includes(s.team) && 'mine', s.seed === 6 && 'cut-playoff', s.seed === 10 && 'cut-playin'].filter(Boolean).join(' ');
            const t = team(s.team);
            return (
              <tr key={s.team} className={cls}>
                <td className="seed">{s.seed}</td>
                <td className="team">
                  <Link to={`/teams/${s.team}`}>
                    <Logo abbr={s.team} size={28} />
                    {t ? t.city : s.team}
                  </Link>
                  {mine.includes(s.team) && <span className="accent"> ●</span>}
                </td>
                <td>{s.wins}</td>
                <td>{s.losses}</td>
                <td>{pct(s)}</td>
                <td>{s.gb === '0' || s.gb === '-' ? '—' : s.gb}</td>
                <td>{s.home}</td>
                <td>{s.road}</td>
                <td>{s.lastTen}</td>
                <td>{s.streak}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export function Standings() {
  const { data, isPending, error } = useStandings();
  const { teams } = usePrefs();
  const rows = data?.rows ?? [];
  return (
    <>
      <h1 className="disp h1" style={{ marginBottom: 56 }}>The Standings</h1>
      {isPending && <p className="empty">Loading…</p>}
      {error && <p className="empty">Couldn’t load standings.</p>}
      {data && rows.length === 0 && <p className="empty">No standings yet. The server saves them after its first sync.</p>}
      {rows.length > 0 && (
        <>
          <div className="conf-grid">
            <ConfTable name="East" rows={rows.filter((r) => r.conf === 'East')} mine={teams} />
            <ConfTable name="West" rows={rows.filter((r) => r.conf === 'West')} mine={teams} />
          </div>
          <p className="foot">
            Heavy rule: playoff line after 6th. Dashed rule: play-in after 10th. <span className="accent">●</span> teams you follow.
            {data?.day && ` As of ${formatLongDay(data.day)}.`}
          </p>
        </>
      )}
    </>
  );
}
