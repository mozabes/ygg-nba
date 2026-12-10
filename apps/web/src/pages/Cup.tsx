import { EmptyState, Grid, Heading, Link, PageHeader, RowList, Section, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';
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
  const list = rows.filter((r) => team(r.team)?.conf === conf);
  return (
    <Stack as="section" aria-label={`${conf} group play`} gap="small">
      <Heading level={3} size="xLarge" tone="muted">{conf}</Heading>
      <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono>
        <thead>
          <tr>
            <th>Team</th>
            <th data-align="end">W</th>
            <th data-align="end">L</th>
            <th data-align="end">Diff</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.team} data-highlight={mine.includes(r.team) || undefined}>
              <td>
                <Stack direction="row" align="center" gap="small">
                  <Logo abbr={r.team} size={28} />
                  <Link href={`/teams/${r.team}`} data-row-link className="plain">
                    <Text as="span" size="small" weight="semibold" tone="inherit">{team(r.team)?.city}</Text>
                  </Link>
                </Stack>
              </td>
              <td data-align="end">{r.wins}</td>
              <td data-align="end">{r.losses}</td>
              <td data-align="end">{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
            </tr>
          ))}
        </tbody>
      </SimpleTable>
    </Stack>
  );
}

export function Cup() {
  const { data, isPending } = useCup();
  const { teams: mine } = usePrefs();
  const games = data?.games ?? [];
  const rows = groupRecords(games);
  return (
    <Stack gap="4xLarge">
      <PageHeader
        title="NBA Cup"
        size="5xLarge"
        subtitle={<Text as="span" tone="muted">The in-season tournament: group play in November, then a knockout to the final in December.</Text>}
      />
      {isPending && <Text tone="muted">Loading…</Text>}
      {!isPending && games.length === 0 && <EmptyState title="No Cup games this season yet" />}
      {KNOCKOUT.map((round) => {
        const list = games.filter((g) => (cupRound(g) ?? '').toLowerCase() === round.toLowerCase());
        if (list.length === 0) return null;
        return (
          <Section key={round} title={round === 'Championship' ? 'Final' : round} divider="heavy">
            <RowList>{list.map((g) => <GameRow key={g.id} game={g} />)}</RowList>
          </Section>
        );
      })}
      {rows.length > 0 && (
        <Section title="Group play" divider="heavy">
          <Grid minColumnWidth="22rem" gap="4xLarge">
            <Records conf="East" rows={rows} mine={mine} />
            <Records conf="West" rows={rows} mine={mine} />
          </Grid>
        </Section>
      )}
    </Stack>
  );
}
