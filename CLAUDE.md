# ygg-nba — Claude Code context

Browse NBA games and answer **"where do I watch ___ tonight?"** Follow teams and they come first;
set your TV market and services and every game says how you can watch it. Standings, game-by-game
scores, line scores and team box stats. **Player stats are out of scope.** Public, no accounts:
preferences live in `localStorage`. Will live at `ygg-nba.mikeobrien.io` (port 4001, see
`ygg-platform/ports.md`); not deployed.

## Commands

npm workspaces, run from the repo root.

```bash
npm run dev            # server (:4001, syncs from ESPN) + web (:5194, LAN-reachable)
npm run sync           # one-off: yesterday through a week out, team boxes, standings
npm run backfill -- 2026-10-15 [2026-12-08]   # every day in a range, then boxes (slow, polite)
npm run highlights     # YouTube highlights: sync, backfill, coverage report (highlights:report = no API)
npm run typecheck
npm test               # vitest: watch resolver, broadcaster rules, day math (packages/shared)
npm run build && WEB_DIST=apps/web/dist npm start   # production: one process serves API + SPA
```

First run: `cp .env.example .env`, `npm install`, `npm run backfill -- <season start>`.
`SYNC=0` serves the database without polling.

## Layout

- **Layout:** the app is a league on ygg-sports' shared app. `packages/shared` (teams, broadcasters,
  watch resolver, days, types, highlight matcher; TS source, no build); `apps/server/src/league.ts`
  (the ESPN feed and its hooks, the standings row, the highlight matcher, the league's own routes:
  `createSportsServer` does the store, sync, scheduler and API); `apps/web/src/league.tsx` (the
  `UiLeague`: words, watch rules, box columns, standings tables, About copy: `SportsApp` does the
  routes, data hooks and shared pages); `styles/theme.css`. Pages of its own live in `apps/web/src/pages`.

- **Playoffs** (`/playoffs`): the shared bracket (`bracket` in `league.tsx`): East/West, three
  best-of-seven rounds, the Finals; play-in games (season type 5) stay out. Before April it's
  drawn from today's seeds; earlier seasons by `?season=`.
## Rules

- **Data source:** ESPN's public site JSON (`site.api.espn.com`): unofficial, no SLA. Keep all
  parsing in ygg-sports' `src/server/espn.ts` (hooks in `apps/server/src/league.ts`). NBA.com's CDN refuses scripted requests: don't try to get
  around that. Be polite: one request per day of schedule, ~250 ms apart; poll only while live.
- **Our team abbreviations** (NYK, GSW, SAS, UTA, WAS, NOP) are used everywhere; ESPN's ids map
  onto them in `teams.ts`.
- **The NBA day is the Eastern date** (`easternDay`). Times are shown in the viewer's own zone.
- **Where to watch** (`resolveWatch`): national broadcasts apply everywhere and ESPN/ABC/NBC/
  Peacock/Prime ones black out League Pass; home/away broadcasts apply only in that team's
  market; League Pass covers the rest. Team streams (DAZN team passes, team apps) are in-market
  only. Markets are simplified to one per team (NY and LA have two). When a game page shows a
  broadcaster as "unknown", add a rule to `broadcasters.ts`, with a test.
- **Box scores:** team totals plus every player's line per game (stored when final, fetched
  live and cached 30 s for a game in progress). No season averages or player pages.
- **Highlights:** NBA's YouTube uploads matched to games by title (`matchHighlight` in shared:
  "AWAY at HOME | … | FULL GAME HIGHLIGHTS | Month D, YYYY", "EXTENDED:" cuts, small typos
  forgiven). Every upload seen is stored in `yt_uploads`, so improving the matcher re-runs
  locally (`npm run highlights:report`) with no API calls. With `YOUTUBE_API_KEY` the server
  reads the uploads playlist (1 unit/page): newest page every 10 min, paging on while all new,
  and a backfill to the oldest unmatched game every 6 h. Without a key, or when quota is paused,
  it falls back to the public feed (newest 15). ygg-sports' `createQuota` caps use at 2,000 of the 10,000
  daily units and stops until midnight Pacific on quotaExceeded. Visitors never trigger calls.
  `npm run highlights` syncs and prints coverage, missing games and unmatched titles.
- **NBA Cup:** ESPN notes each Cup game ("NBA Cup - Group Play", "- Quarterfinals", "- Semifinals",
  "NBA Cup Championship"); stored as `games.note`, read with `cupRound`/`cupLabel` in shared. Cup games
  carry a tag on cards and rows; `/cup` (knockout rounds + group-play records; the notes don't say
  which group, so no group tables) is in the nav from a week before the first Cup game to ten days after the last.
- **About page** (`/about`): shared copy in ygg-sports; only `about.sources` (in `league.tsx`) is this app's.
- **What is stored:** the current season in `data/ygg-nba.sqlite` (gitignored, rebuildable with
  backfill). A finished game with its box is never rewritten. Standings are snapshotted per day
  (history for free). Finished seasons could later be committed as frozen JSON.
- Prefs (followed teams, market, services, theme) are per browser. No auth, no accounts.
- **Design rules:** spacing is generous but not airy (sections ~48px apart, rows ~18px padding,
  table cells ~13px; pages are `Stack gap="3xLarge"`). Doubling it was too much. No headline
  is bigger than the page heading. Buttons in a row are separate (a `Stack direction="row"` with a gap), never
  joined or segmented. A first visit with no settings shows every game with its real broadcast
  listings; settings only personalize. Every day also shows the day before and after,
  titled by weekday ("Last night" and "Tomorrow" on Tonight); an off night says so in the red heading and never jumps ahead.
- **ygg-sports** (`../ygg-sports`, linked as a folder): dates, watch types and the out-of-market
  resolver, YouTube/quota/highlight sync, prefs and theme stores, and the shared layout
  (`/ui`: SportsShell, Masthead, DayNav, layout.css, content.css). Sport-independent code and any
  layout two apps would copy go there, not here; after changing it, typecheck and test all four sports apps.
- **ygg-ui:** every control, link, heading, text run, table and card is a ygg-ui component
  (`npx --no-install ygg-ui docs <Name>`; `npx --no-install ygg-ui check` must stay clean).
  The look is the sports section: `styles/theme.css` sets ygg-ui tokens (colours, fonts, square
  corners, capital headlines, heavy and thin section rules). Layout is ygg-ui (Stack, Grid, Row
  `detail`, Section `divider="heavy"`, SimpleTable row markers and row links); the shell, masthead, day buttons and shared
  rules come from ygg-sports (`/ui`); `styles/app.css` holds only basketball-specific bits (none today). When a look
  is missing, add it to ygg-ui rather than an override here.
- **Logos:** `apps/web/public/logos/<ABBR>.webp` and `<ABBR>-dark.webp` (192px, from ESPN's logo
  CDN, team trademarks). Use `<Logo abbr size>` (ygg-ui `Image` with `darkSrc`).
