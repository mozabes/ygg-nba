/**
 * ygg-nba's web app: what the shared pages (@mozabes/ygg-sports/ui) need to know about the NBA.
 * Layouts that are the NBA's own (the Cup page) live in pages/.
 */
import type { UiLeague } from '@mozabes/ygg-sports/ui';
import { BOX_STATS, classify, cupLabel, MARKETS, resolveWatch, seasonFor, seasonLabel, serviceLabel, SERVICES, TEAMS, type Game, type ServiceId, type Standing } from '@ygg-nba/shared';
import { prefs } from './lib/prefs';
import * as theme from './lib/theme';

const pct = (s: Standing) => (s.wins + s.losses === 0 ? '.000' : (s.wins / (s.wins + s.losses)).toFixed(3).replace(/^0/, ''));
const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;

/** Player columns to show, in this order, by the source's labels. Offensive/defensive rebounds stay in the data. */
const COLS = ['MIN', 'PTS', 'REB', 'AST', 'FG', '3PT', 'FT', 'STL', 'BLK', 'TO', 'PF', '+/-'].map((c): [string, string] => [c, c]);

export const league: UiLeague<Game, Standing, ServiceId> = {
  id: 'ygg-nba',
  name: 'NBA',
  highlightsFrom: 'the NBA',
  schedule: 'day',
  teams: TEAMS,
  teamGroups: (['East', 'West'] as const).map((c) => ({ label: c, teams: TEAMS.filter((t) => t.conf === c) })),
  seasonFor,
  seasonLabel,
  days: { today: 'Tonight', yesterday: 'Last night', tomorrow: 'Tomorrow' },
  neighbors: 'always',
  watch: {
    resolve: resolveWatch,
    services: SERVICES,
    markets: MARKETS,
    marketHelp: 'Games of teams in your market are blacked out on League Pass and shown on local channels instead.',
    classify,
    serviceLabel,
    postedHint: 'Broadcasters are usually posted the day before or the day of the game.',
  },
  prefs,
  theme,
  game: {
    tag: cupLabel,
    periods: { min: 4, name: (i) => (i < 4 ? `Q${i + 1}` : i === 4 ? 'OT' : `${i - 3}OT`) },
    boxStats: BOX_STATS,
    playerColumns: () => COLS,
    splitStarters: true,
    highlightLabel: (h) => `${h.kind === 'extended' ? 'Extended highlights' : 'Full game highlights'} on YouTube`,
  },
  standings: {
    sections: (rows) =>
      (['East', 'West'] as const).map((c) => ({
        title: c,
        // Heavy rule: the playoff line after 6th; dashed: the play-in line after 10th.
        tables: [{ rows: rows.filter((r) => r.conf === c), cut: 6, dashed: 10 }],
      })),
    minSectionWidth: '42.5rem',
    rank: 'seed',
    teamLabel: 'city',
    columns: [
      { label: 'W', value: (s) => s.wins },
      { label: 'L', value: (s) => s.losses },
      { label: 'Pct', value: pct },
      { label: 'GB', value: (s) => (s.gb === '0' || s.gb === '-' ? '—' : s.gb) },
      { label: 'Home', value: (s) => s.home },
      { label: 'Road', value: (s) => s.road },
      { label: 'L10', value: (s) => s.lastTen },
      { label: 'Strk', value: (s) => s.streak },
    ],
    footnote: () => 'Heavy rule: playoff line after 6th. Dashed rule: play-in after 10th.',
    teamSummary: (abbr, s) => {
      const conf = TEAMS.find((t) => t.abbr === abbr)?.conf ?? '';
      return s ? `${s.wins}–${s.losses} · ${ordinal(s.seed)} in the ${conf} · ${s.streak}` : conf;
    },
  },
  bracket: {
    title: 'Playoffs',
    spec: {
      sides: ['East', 'West'],
      rounds: [{ name: 'First Round', bestOf: 7 }, { name: 'Conference Semifinals', bestOf: 7 }, { name: 'Conference Finals', bestOf: 7 }],
      final: { name: 'NBA Finals', bestOf: 7 },
      // ESPN's notes: "East 1st Round - Game 3", "West Semifinals - Game 1", "East Finals - Game 2", "NBA Finals - Game 4".
      place(g) {
        if (/^NBA Finals/.test(g.note ?? '')) return 'final';
        const m = /^(East|West) (1st Round|Semifinals|Finals)/.exec(g.note ?? '');
        return m ? { side: m[1]!, round: ['1st Round', 'Semifinals', 'Finals'].indexOf(m[2]!) } : null;
      },
      entrants: (rows) =>
        Object.fromEntries((['East', 'West'] as const).map((c) => [c, rows.filter((r) => r.conf === c && r.seed >= 1 && r.seed <= 8).map((r) => ({ team: r.team, seed: r.seed }))])),
    },
    note: 'Every round is best of seven. Seeds 7 and 8 are won in the play-in. (H) is the home team in the next game.',
  },
  about: {
    why: 'The short version: I wanted one place that answers “when is the game, and where can I watch it?”',
    rant: 'The rant: regional sports networks, League Pass blackouts, national exclusives on ESPN, NBC, Peacock and Prime, team apps, and listings posted the day of the game.',
    does: 'Follow your teams, say where you live and what you pay for, and every game tells you how you can watch it.',
    sources:
      'Schedules, scores, standings and box scores come from ESPN’s public data; highlights are the NBA’s own videos on YouTube. TV listings are whatever the schedule says, run through hand-written rules about who can see what. Nothing here is official.',
  },
};
