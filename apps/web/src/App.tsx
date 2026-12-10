import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Masthead } from './components/Masthead';
import { Day } from './pages/Day';
import { Game } from './pages/Game';
import { Settings } from './pages/Settings';
import { Standings } from './pages/Standings';
import { Team } from './pages/Team';

const queries = new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, retry: 1 } } });

export function App() {
  return (
    <QueryClientProvider client={queries}>
      <BrowserRouter>
        <div className="page">
          <Masthead />
          <main>
            <Routes>
              <Route path="/" element={<Day />} />
              <Route path="/day/:day" element={<Day />} />
              <Route path="/standings" element={<Standings />} />
              <Route path="/teams" element={<Navigate to="/settings" replace />} />
              <Route path="/teams/:abbr" element={<Team />} />
              <Route path="/games/:id" element={<Game />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<p className="empty">Nothing here.</p>} />
            </Routes>
          </main>
          <footer className="site-foot">
            <span>
              Made by <a href="https://mikeobrien.io">Mike O’Brien</a>.
            </span>
            <span className="muted">Data from ESPN · Highlights from the NBA on YouTube</span>
          </footer>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
