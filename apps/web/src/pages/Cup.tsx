import { Heading, Link, SimpleTable, Text } from '@mozabes/ygg-ui';
import { useNavigate } from 'react-router';
import { cupRound, team, type Game } from '@ygg-nba/shared';
import { GameRow } from '../components/Games';
import { Logo } from '../components/Logo';
import { useCup } from '../lib/api';
import { usePrefs } from '../lib/prefs';

const KNOCKOUT = ['Championship', 'Semifinals', 'Quarterfinals'];

interface CupRecord {
  team: string;
  wins: number;
  losses: number;
  diff: number;
}

/** Group-play records per team. ESPN's notes don't say which group a team is in, so this is records, not group tables. */
function groupRecords(games: Game[]): CupRecord[] {
  const by = new Map<string, CupRecord>();
  const rec = (t: string) => by.get(t) ?? by.set(t, { team: t, wins: 0, losses: 0, diff: 0 }).get(t)!;
  for (const g of games) {
    if (g.state !== 'post' || g.homeScore === null || g.awayScore === null || !/group/i.test(cupRound(g) ?? '')) continue;
    const h = rec(g.home);
    const a = rec(g.away);
    const d = g.homeScore - g.awayScore;
    h.diff += d;
    a.diff -= d;
    if (d > 0) (h.wins++, a.losses++);
    else (a.wins++, h.losses++);
  }
  return [...by.values()].sort((x, y) => y.wins - x.wins || x.losses - y.losses || y.diff - x.diff);
}

function Records({ conf, rows, mine }: { conf: 'East' | 'West'; rows: CupRecord[]; mine: string[] }) {
  const navigate = useNavigate();
  const list = rows.filter((r) => team(r.team)?.conf === conf);
  return (
    <section aria-label={`${conf} group play`}>
      <Heading level={3} className="disp h3">{conf}</Heading>
      <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono className="table">
        <thead>
          <tr>
            <th>Team</th>
            <th>W</th>
            <th>L</th>
            <th>Diff</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.team} className={`clickable ${mine.includes(r.team) ? 'mine' : ''}`} onClick={() => navigate(`/teams/${r.team}`)}>
              <td className="team">
                <Link href={`/teams/${r.team}`}>
                  <Logo abbr={r.team} size={28} />
                  {team(r.team)?.city}
                </Link>
              </td>
              <td>{r.wins}</td>
              <td>{r.losses}</td>
              <td>{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
            </tr>
          ))}
        </tbody>
      </SimpleTable>
    </section>
  );
}

export function Cup() {
  const { data, isPending } = useCup();
  const { teams: mine } = usePrefs();
  const games = data?.games ?? [];
  const rows = groupRecords(games);
  return (
    <>
      <Heading level={1} className="disp h1">NBA Cup</Heading>
      <Text className="muted lede">The in-season tournament: group play in November, then a knockout to the final in December.</Text>
      {isPending && <Text className="empty">Loading…</Text>}
      {!isPending && games.length === 0 && <Text className="empty">No Cup games this season yet.</Text>}
      {KNOCKOUT.map((round) => {
        const list = games.filter((g) => (cupRound(g) ?? '').toLowerCase() === round.toLowerCase());
        if (list.length === 0) return null;
        return (
          <section key={round} className="section">
            <Heading level={2} className="disp h2">{round === 'Championship' ? 'Final' : round}</Heading>
            <div className="rows">{list.map((g) => <GameRow key={g.id} game={g} />)}</div>
          </section>
        );
      })}
      {rows.length > 0 && (
        <section className="section">
          <Heading level={2} className="disp h2">Group play</Heading>
          <div className="neighbors">
            <Records conf="East" rows={rows} mine={mine} />
            <Records conf="West" rows={rows} mine={mine} />
          </div>
        </section>
      )}
    </>
  );
}
