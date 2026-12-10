/**
 * npm run sync                         yesterday through a week out, boxes, standings
 * npm run backfill -- 2026-10-20       every day from there to yesterday (then boxes)
 * npm run backfill -- 2026-10-20 2026-11-30
 */
import { addDays, easternDay, isDay } from '@ygg-nba/shared';
import { backfillHighlights, syncHighlightFeed } from './highlights';
import { syncBoxes, syncDays, syncStandings } from './sync';

const [cmd, a, b] = process.argv.slice(2);

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

if (cmd === 'sync') {
  const games = await syncDays(addDays(easternDay(), -1), 9);
  const boxes = await syncBoxes();
  await syncStandings();
  const hl = (await syncHighlightFeed()) + (await backfillHighlights());
  console.log(`${games.length} games, ${boxes} new boxes, standings saved, ${hl} highlights`);
} else if (cmd === 'backfill' && a && isDay(a)) {
  const to = b && isDay(b) ? b : addDays(easternDay(), -1);
  const n = days(a, to);
  console.log(`backfilling ${n} days, ${a} to ${to}`);
  const games = await syncDays(a, n, 400);
  console.log(`${games.length} games saved; fetching boxes (this takes a while)`);
  console.log(`${await syncBoxes()} boxes saved`);
} else {
  console.error('usage: cli.ts sync | backfill <from YYYY-MM-DD> [to YYYY-MM-DD]');
  process.exit(1);
}
