import { addDays, matchHighlight } from '@ygg-nba/shared';
import { oldestMissingHighlightDay, saveHighlight } from './db';
import { env } from './env';
import * as yt from './youtube';

function ingest(uploads: yt.Upload[]): number {
  let n = 0;
  for (const u of uploads) {
    const m = matchHighlight(u.title);
    if (m && saveHighlight(m, u)) n++;
  }
  return n;
}

/** The newest 15 uploads. Cheap; run every 10 minutes. */
export const syncHighlightFeed = async (): Promise<number> => ingest(await yt.feed());

/**
 * With an API key: walks the uploads playlist back until it passes the oldest finished game that
 * still lacks highlights (or 400 pages, about 20k videos). Without a key: does nothing.
 */
export async function backfillHighlights(): Promise<number> {
  const key = env.YOUTUBE_API_KEY;
  const oldest = oldestMissingHighlightDay();
  if (!key || !oldest) return 0;
  const stop = `${addDays(oldest, -1)}T00:00:00Z`;
  let token: string | undefined;
  let n = 0;
  for (let page = 0; page < 400; page++) {
    const { items, next } = await yt.uploadsPage(key, token);
    n += ingest(items);
    const last = items[items.length - 1];
    if (!next || !last || last.published < stop) break;
    token = next;
  }
  return n;
}
