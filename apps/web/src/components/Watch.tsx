import { resolveWatch, type Broadcast, type Game } from '@ygg-nba/shared';
import { usePrefs } from '../lib/prefs';

/** The resolved answer for one game, as a hook so cards and rows agree. */
export function useWatch(game: Game) {
  const prefs = usePrefs();
  return { ...resolveWatch(game, prefs), configured: prefs.services.length > 0 };
}

const names = (list: Broadcast[]) => [...new Set(list.map((b) => b.name))].join(' · ');

/** What the source lists, unresolved: "Prime Video", or "IND: DAZN IND / WAS: MNMT". */
export function listing(game: Game): { national: string; local: string } {
  const national = names(game.broadcasts.filter((b) => b.scope === 'national'));
  const away = names(game.broadcasts.filter((b) => b.scope === 'away'));
  const home = names(game.broadcasts.filter((b) => b.scope === 'home'));
  const local = [away && `${game.away}: ${away}`, home && `${game.home}: ${home}`].filter(Boolean).join(' / ');
  return { national, local };
}

/** "Watch on" block for feature cards and the game page. */
export function WatchBlock({ game }: { game: Game }) {
  const w = useWatch(game);
  if (game.state === 'post') return null;
  const l = listing(game);
  if (!w.configured || game.broadcasts.length === 0) {
    return (
      <div className="watch">
        <div className="kicker muted">{l.national ? 'National TV' : 'On TV'}</div>
        <div className={`watch-main ${game.broadcasts.length ? 'accent' : 'muted'}`}>{l.national || (l.local ? 'Local broadcasts' : 'Not posted yet')}</div>
        <div className="watch-note">
          {l.local || (game.broadcasts.length === 0 && 'Broadcasters are usually posted the day before or the day of the game.')}
        </div>
      </div>
    );
  }
  const main = w.options.map((o) => o.label).join(' · ');
  return (
    <div className="watch">
      <div className="kicker muted">{w.status === 'maybe' ? 'Probably on' : 'Watch on'}</div>
      <div className={`watch-main ${w.status === 'none' ? 'muted' : 'accent'}`}>{main || 'Not on your services'}</div>
      <div className="watch-note">
        {w.note}
        {w.elsewhere.length > 0 && ` Also on ${w.elsewhere.join(', ')}.`}
      </div>
    </div>
  );
}

/** Two-line version for list rows: your answer (if you've set services), then what's listed. */
export function WatchInline({ game }: { game: Game }) {
  const w = useWatch(game);
  if (game.state === 'post') return null;
  const l = listing(game);
  const raw = [l.national, l.local].filter(Boolean).join(' / ');
  if (!raw) return <span className="muted">Not posted yet</span>;
  const answer = w.configured && w.options.length > 0 ? w.options.map((o) => o.label).join(' · ') : null;
  return (
    <span className="watch-inline">
      {answer ? <span className="accent">{answer}</span> : l.national ? <span className="accent">{l.national}</span> : null}
      <span className="muted">{answer ? raw : l.local}</span>
    </span>
  );
}
