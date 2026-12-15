import { useLeagueData } from '@mozabes/ygg-sports/ui';
import type { Game } from '@ygg-nba/shared';

/** The season's NBA Cup games, and whether the Cup is on now (it's in the nav only then). */
export const useCup = () => useLeagueData<{ games: Game[]; active: boolean }>('/cup');
