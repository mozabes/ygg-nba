/**
 * ygg-nba's server: everything that is the NBA's. The database, sync, scheduler, API and serving
 * come from @mozabes/ygg-sports/server; this says which ESPN feed, how to read a standings row,
 * how NBA highlight titles name games, and the Cup endpoint.
 */
import { createSportsServer, type ServerLeague } from '@mozabes/ygg-sports/server';
import { addDays, easternDay, matchHighlight, NBA_CHANNEL_ID, seasonFor, teamByEspnId, TEAMS, type Game, type Standing } from '@ygg-nba/shared';

const league: ServerLeague<Game, Standing> = {
  id: 'ygg-nba',
  port: 4001,
  schedule: 'day',
  teamCount: TEAMS.length,
  seasonFor,
  espn: {
    sport: 'basketball/nba',
    abbrFor: (id) => teamByEspnId(id)?.abbr,
    // Both conferences, seeded the way ESPN seeds them (tiebreakers included).
    standingsRow: (team, s, path) => ({
      team,
      conf: (path[0] ?? '').startsWith('East') ? 'East' : 'West',
      seed: s.value('playoffSeed'),
      wins: s.value('wins'),
      losses: s.value('losses'),
      gb: s.shown('gamesBehind') || '-',
      streak: s.shown('streak'),
      lastTen: s.shown('Last Ten Games'),
      home: s.shown('Home'),
      road: s.shown('Road'),
    }),
  },
  highlights: {
    channelId: NBA_CHANNEL_ID,
    match(title) {
      const m = matchHighlight(title);
      return m && { teams: [m.away, m.home], day: m.day, kind: m.kind };
    },
  },
  routes(api, { store, season }) {
    api.get('/cup', (c) => {
      const today = easternDay();
      const games = store.games("WHERE g.season = ? AND g.note LIKE 'NBA Cup%' ORDER BY g.start", season());
      // The Cup page is in the nav from a week before the first Cup game to ten days after the last.
      const active = games.length > 0 && addDays(games[0]!.day, -7) <= today && today <= addDays(games[games.length - 1]!.day, 10);
      return c.json({ games, active });
    });
  },
};

export const server = createSportsServer(league, import.meta.url);
