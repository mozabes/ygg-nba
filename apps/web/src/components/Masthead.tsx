import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';
import { easternDay, seasonFor, seasonLabel } from '@ygg-nba/shared';
import * as theme from '../lib/theme';
import { formatLongDay } from '@mozabes/ygg-sports/ui';
import { useCup } from '../lib/api';

/* The paper's masthead (layout from ygg-sports): title row, a heavy rule, then the section links. */
export function Masthead() {
  const today = easternDay();
  const cup = useCup().data?.active ?? false;
  return (
    <SportsMasthead
      league="NBA"
      theme={theme}
      dateline={`${formatLongDay(today)} · ${seasonLabel(seasonFor(today))}`}
      links={[
        { href: '/', label: 'Tonight', end: true },
        { href: '/standings', label: 'Standings' },
        cup && { href: '/cup', label: 'Cup' },
        { href: '/playoffs', label: 'Playoffs' },
        { href: '/settings', label: 'Settings' },
      ]}
    />
  );
}
