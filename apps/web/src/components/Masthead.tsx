import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';
import * as theme from '../lib/theme';
import { useCup } from '../lib/api';

/** One sticky bar (layout from ygg-sports): wordmark, sections, theme. */
export function Masthead() {
  const cup = useCup().data?.active ?? false;
  return (
    <SportsMasthead
      league="NBA"
      theme={theme}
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
