import { SportsApp } from '@mozabes/ygg-sports/ui';
import { Masthead } from './components/Masthead';
import { league } from './league';
import { Cup } from './pages/Cup';

export function App() {
  return <SportsApp league={league} masthead={<Masthead />} routes={[{ path: '/cup', element: <Cup /> }]} />;
}
