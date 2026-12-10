/** The 30 teams. `abbr` is ours (NBA-style) and is what every table and URL uses; `espnId` is
 *  how the ESPN adapter maps its data onto it. `market` groups teams that share a TV market,
 *  which is what League Pass blackouts follow (simplified: one market per team, NY and LA have two). */
export type Conference = 'East' | 'West';

export interface Team {
  abbr: string;
  espnId: string;
  city: string;
  name: string;
  conf: Conference;
  market: string;
}

export const TEAMS: readonly Team[] = [
  { abbr: 'ATL', espnId: '1', city: 'Atlanta', name: 'Hawks', conf: 'East', market: 'Atlanta' },
  { abbr: 'BOS', espnId: '2', city: 'Boston', name: 'Celtics', conf: 'East', market: 'Boston' },
  { abbr: 'BKN', espnId: '17', city: 'Brooklyn', name: 'Nets', conf: 'East', market: 'New York' },
  { abbr: 'CHA', espnId: '30', city: 'Charlotte', name: 'Hornets', conf: 'East', market: 'Charlotte' },
  { abbr: 'CHI', espnId: '4', city: 'Chicago', name: 'Bulls', conf: 'East', market: 'Chicago' },
  { abbr: 'CLE', espnId: '5', city: 'Cleveland', name: 'Cavaliers', conf: 'East', market: 'Cleveland' },
  { abbr: 'DAL', espnId: '6', city: 'Dallas', name: 'Mavericks', conf: 'West', market: 'Dallas' },
  { abbr: 'DEN', espnId: '7', city: 'Denver', name: 'Nuggets', conf: 'West', market: 'Denver' },
  { abbr: 'DET', espnId: '8', city: 'Detroit', name: 'Pistons', conf: 'East', market: 'Detroit' },
  { abbr: 'GSW', espnId: '9', city: 'Golden State', name: 'Warriors', conf: 'West', market: 'San Francisco' },
  { abbr: 'HOU', espnId: '10', city: 'Houston', name: 'Rockets', conf: 'West', market: 'Houston' },
  { abbr: 'IND', espnId: '11', city: 'Indiana', name: 'Pacers', conf: 'East', market: 'Indianapolis' },
  { abbr: 'LAC', espnId: '12', city: 'LA', name: 'Clippers', conf: 'West', market: 'Los Angeles' },
  { abbr: 'LAL', espnId: '13', city: 'Los Angeles', name: 'Lakers', conf: 'West', market: 'Los Angeles' },
  { abbr: 'MEM', espnId: '29', city: 'Memphis', name: 'Grizzlies', conf: 'West', market: 'Memphis' },
  { abbr: 'MIA', espnId: '14', city: 'Miami', name: 'Heat', conf: 'East', market: 'Miami' },
  { abbr: 'MIL', espnId: '15', city: 'Milwaukee', name: 'Bucks', conf: 'East', market: 'Milwaukee' },
  { abbr: 'MIN', espnId: '16', city: 'Minnesota', name: 'Timberwolves', conf: 'West', market: 'Minneapolis' },
  { abbr: 'NOP', espnId: '3', city: 'New Orleans', name: 'Pelicans', conf: 'West', market: 'New Orleans' },
  { abbr: 'NYK', espnId: '18', city: 'New York', name: 'Knicks', conf: 'East', market: 'New York' },
  { abbr: 'OKC', espnId: '25', city: 'Oklahoma City', name: 'Thunder', conf: 'West', market: 'Oklahoma City' },
  { abbr: 'ORL', espnId: '19', city: 'Orlando', name: 'Magic', conf: 'East', market: 'Orlando' },
  { abbr: 'PHI', espnId: '20', city: 'Philadelphia', name: '76ers', conf: 'East', market: 'Philadelphia' },
  { abbr: 'PHX', espnId: '21', city: 'Phoenix', name: 'Suns', conf: 'West', market: 'Phoenix' },
  { abbr: 'POR', espnId: '22', city: 'Portland', name: 'Trail Blazers', conf: 'West', market: 'Portland' },
  { abbr: 'SAC', espnId: '23', city: 'Sacramento', name: 'Kings', conf: 'West', market: 'Sacramento' },
  { abbr: 'SAS', espnId: '24', city: 'San Antonio', name: 'Spurs', conf: 'West', market: 'San Antonio' },
  { abbr: 'TOR', espnId: '28', city: 'Toronto', name: 'Raptors', conf: 'East', market: 'Toronto' },
  { abbr: 'UTA', espnId: '26', city: 'Utah', name: 'Jazz', conf: 'West', market: 'Salt Lake City' },
  { abbr: 'WAS', espnId: '27', city: 'Washington', name: 'Wizards', conf: 'East', market: 'Washington' },
];

const byAbbr = new Map(TEAMS.map((t) => [t.abbr, t]));
const byEspn = new Map(TEAMS.map((t) => [t.espnId, t]));

export const team = (abbr: string): Team | undefined => byAbbr.get(abbr);
export const teamByEspnId = (id: string): Team | undefined => byEspn.get(id);

/** Every market, sorted, for the settings picker. */
export const MARKETS: readonly string[] = [...new Set(TEAMS.map((t) => t.market))].sort();

export const teamsInMarket = (market: string | null): string[] =>
  market ? TEAMS.filter((t) => t.market === market).map((t) => t.abbr) : [];
