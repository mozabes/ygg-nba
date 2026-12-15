/** NBA shapes on top of the shared ones (@mozabes/ygg-sports): the standings row, the box stats shown, Cup rounds. */
import type { GameDetail as SportsGameDetail, StandingsResponse as SportsStandings } from '@mozabes/ygg-sports';

export type { Broadcast, BroadcastScope, Game, GameState, Highlight, PlayerGroup, PlayerLine, TeamBox } from '@mozabes/ygg-sports';
export type GameDetail = SportsGameDetail;
export type StandingsResponse = SportsStandings<Standing>;

export interface Standing {
  team: string;
  conf: 'East' | 'West';
  seed: number;
  wins: number;
  losses: number;
  gb: string;
  streak: string;
  lastTen: string;
  home: string;
  road: string;
}

/** Box stats shown on a game page, in order, with their labels. */
export const BOX_STATS: readonly { key: string; label: string; lowerIsBetter?: boolean }[] = [
  { key: 'fieldGoalsMade-fieldGoalsAttempted', label: 'FG' },
  { key: 'fieldGoalPct', label: 'FG%' },
  { key: 'threePointFieldGoalsMade-threePointFieldGoalsAttempted', label: '3P' },
  { key: 'threePointFieldGoalPct', label: '3P%' },
  { key: 'freeThrowsMade-freeThrowsAttempted', label: 'FT' },
  { key: 'freeThrowPct', label: 'FT%' },
  { key: 'totalRebounds', label: 'Rebounds' },
  { key: 'offensiveRebounds', label: 'Offensive reb.' },
  { key: 'assists', label: 'Assists' },
  { key: 'steals', label: 'Steals' },
  { key: 'blocks', label: 'Blocks' },
  { key: 'totalTurnovers', label: 'Turnovers', lowerIsBetter: true },
  { key: 'pointsInPaint', label: 'Points in paint' },
  { key: 'fastBreakPoints', label: 'Fast-break pts' },
  { key: 'largestLead', label: 'Largest lead' },
];

/** The NBA Cup round a game belongs to, from its note: "Group Play", "Quarterfinals", "Semifinals", "Championship". */
export function cupRound(g: { note: string | null }): string | null {
  const m = /NBA Cup\s*[-–:]?\s*(.+)$/i.exec(g.note ?? '');
  return m ? m[1]!.trim() : null;
}

/** A short label for a Cup game: "NBA Cup" in group play, else the round ("Cup semifinal"). */
export function cupLabel(g: { note: string | null }): string | null {
  const r = cupRound(g);
  if (!r) return null;
  if (/group/i.test(r)) return 'NBA Cup';
  if (/champ|final$/i.test(r) && !/semi|quarter/i.test(r)) return 'Cup final';
  return `Cup ${r.replace(/s$/, '').toLowerCase()}`;
}
