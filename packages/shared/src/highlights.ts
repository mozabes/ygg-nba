import { TEAMS } from './teams';

/**
 * Matches NBA YouTube upload titles to games. The channel titles game highlights like
 *   "CELTICS at HAWKS | EMIRATES NBA CUP 🏆 | FULL GAME HIGHLIGHTS | December 8, 2026"
 *   "EXTENDED: SPURS at GRIZZLIES | FULL GAME HIGHLIGHTS | December 8, 2026"
 * Anything else (clips, recaps, top plays) returns null.
 */
export interface HighlightMatch {
  away: string;
  home: string;
  /** The game's Eastern day, YYYY-MM-DD. */
  day: string;
  kind: 'full' | 'extended';
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

const byNick = (nick: string): string | undefined => {
  const n = nick.trim().toLowerCase().replace(/\s+/g, ' ');
  return TEAMS.find((t) => t.name.toLowerCase() === n)?.abbr;
};

export function matchHighlight(title: string): HighlightMatch | null {
  if (!/FULL GAME HIGHLIGHTS/i.test(title)) return null;
  const parts = title.split('|').map((p) => p.trim());
  const head = parts[0] ?? '';
  const m = /^(EXTENDED:\s*)?(.+?)\s+(?:at|vs\.?|@)\s+(.+)$/i.exec(head);
  const d = /([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})/.exec(parts[parts.length - 1] ?? '');
  if (!m || !d) return null;
  const away = byNick(m[2]!);
  const home = byNick(m[3]!);
  const month = MONTHS.indexOf(d[1]!.toLowerCase());
  if (!away || !home || month < 0) return null;
  const day = `${d[3]}-${String(month + 1).padStart(2, '0')}-${d[2]!.padStart(2, '0')}`;
  return { away, home, day, kind: m[1] ? 'extended' : 'full' };
}

/** NBA's YouTube channel, and its uploads playlist (UC… → UU…). */
export const NBA_CHANNEL_ID = 'UCWJ2lWNubArHWmf3FIHbfcQ';
export const NBA_UPLOADS_PLAYLIST = `UU${NBA_CHANNEL_ID.slice(2)}`;
