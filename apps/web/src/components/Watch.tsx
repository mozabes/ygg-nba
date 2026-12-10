import { resolveWatch, type Game } from '@ygg-nba/shared';
import { usePrefs } from '../lib/prefs';

/** The resolved answer for one game, as a hook so cards and rows agree. */
export function useWatch(game: Game) {
  const prefs = usePrefs();
  return resolveWatch(game, prefs);
}

/** "Watch on" block for feature cards and the game page. */
export function WatchBlock({ game }: { game: Game }) {
  const w = useWatch(game);
  if (game.state === 'post') return null;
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

/** One-line version for list rows. */
export function WatchInline({ game }: { game: Game }) {
  const w = useWatch(game);
  if (game.state === 'post') return <span className="muted">Final</span>;
  if (w.options.length > 0) return <span className={w.status === 'maybe' ? 'muted' : 'accent'}>{w.options.map((o) => o.label).join(' · ')}{w.status === 'maybe' && '?'}</span>;
  return <span className="muted">{w.elsewhere.length ? w.elsewhere.join(', ') : 'Not listed yet'}</span>;
}
