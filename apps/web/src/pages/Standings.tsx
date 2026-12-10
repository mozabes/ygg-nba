import { EmptyState, Grid, Heading, Link, PageHeader, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';
import { team, type Standing } from '@ygg-nba/shared';
import { MineDot } from '../components/Games';
import { Logo } from '../components/Logo';
import { useStandings } from '../lib/api';
import { formatLongDay } from '../lib/format';
import { usePrefs } from '../lib/prefs';

const pct = (s: Standing) => (s.wins + s.losses === 0 ? '.000' : (s.wins / (s.wins + s.losses)).toFixed(3).replace(/^0/, ''));

function ConfTable({ name, rows, mine }: { name: string; rows: Standing[]; mine: string[] }) {
  return (
    <Stack as="section" aria-label={`${name}ern Conference`} gap="large">
      <Heading level={2} size="3xLarge">{name}</Heading>
      <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono stickyColumn>
        <thead>
          <tr>
            <th aria-label="Team" />
            {['W', 'L', 'Pct', 'GB', 'Home', 'Road', 'L10', 'Strk'].map((h) => (
              <th key={h} data-align="end">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const t = team(s.team);
            return (
              // Heavy rule: the playoff line after 6th; dashed: the play-in line after 10th.
              // The whole row opens the team; the name is the real link for keyboards and screen readers.
              <tr key={s.team} data-highlight={mine.includes(s.team) || undefined} data-break={s.seed === 6 ? 'strong' : s.seed === 10 ? 'dashed' : undefined}>
                <td>
                  <Stack direction="row" align="center" gap="small">
                    <Text as="span" size="xSmall" tone="faint" className="seed">{s.seed}</Text>
                    <Logo abbr={s.team} size={28} />
                    <Link href={`/teams/${s.team}`} data-row-link className="plain">
                      <Text as="span" size="small" weight="semibold" tone="inherit">{t ? t.city : s.team}</Text>
                    </Link>
                    {mine.includes(s.team) && <MineDot />}
                  </Stack>
                </td>
                {[s.wins, s.losses, pct(s), s.gb === '0' || s.gb === '-' ? '—' : s.gb, s.home, s.road, s.lastTen, s.streak].map((v, k) => (
                  <td key={k} data-align="end">{v}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </SimpleTable>
    </Stack>
  );
}

export function Standings() {
  const { data, isPending, error } = useStandings();
  const { teams } = usePrefs();
  const rows = data?.rows ?? [];
  return (
    <Stack gap="4xLarge">
      <PageHeader
        title="The Standings"
        size="6xLarge"
        subtitle={data?.day ? <Text as="span" size="small" mono tone="muted">As of {formatLongDay(data.day)}</Text> : undefined}
      />
      {isPending && <Text tone="muted">Loading…</Text>}
      {error && <EmptyState title="Couldn’t load standings" />}
      {data && rows.length === 0 && <EmptyState title="No standings yet" description="The server saves them after its first sync." />}
      {rows.length > 0 && (
        <Stack gap="2xLarge">
          <Grid minColumnWidth="42.5rem" gap="4xLarge">
            <ConfTable name="East" rows={rows.filter((r) => r.conf === 'East')} mine={teams} />
            <ConfTable name="West" rows={rows.filter((r) => r.conf === 'West')} mine={teams} />
          </Grid>
          <Text size="small" tone="muted">
            Heavy rule: playoff line after 6th. Dashed rule: play-in after 10th. <MineDot /> teams you follow.
          </Text>
        </Stack>
      )}
    </Stack>
  );
}
