import {
  resolvePassWatch,
  type WatchGame,
  type WatchOption as Option,
  type WatchPrefs as Prefs,
  type WatchResult as Result,
} from '@mozabes/ygg-sports';
import { classify, PASS, PASS_LABEL, type ServiceId } from './broadcasters';
import { teamsInMarket } from './teams';

/** What the viewer has told us. Kept in the browser, never on the server. */
export type WatchPrefs = Prefs<ServiceId>;
export type WatchOption = Option<ServiceId>;
export type WatchResult = Result<ServiceId>;

/**
 * Resolves how this viewer can watch a game. The rules, simplified from the real ones:
 * - national broadcasts apply everywhere; the ESPN/ABC/NBC/Peacock/Prime ones black the game out on League Pass;
 * - a home or away broadcast applies only inside that team's market;
 * - League Pass carries every game that is neither national-exclusive nor local to you.
 */
export const resolveWatch = (game: WatchGame, prefs: WatchPrefs): WatchResult =>
  resolvePassWatch(game, prefs, { classify, teamsInMarket, pass: PASS, passLabel: PASS_LABEL });
