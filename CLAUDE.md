# ygg-nba — Claude Code context

Browse NBA games and answer **"where do I watch ___ tonight?"** Follow teams and they come first;
set your TV market and services and every game says how you can watch it. Standings, game-by-game
scores, line scores and team box stats. **Player stats are out of scope.** Public, no accounts:
preferences live in `localStorage`. Will live at `nba.mikeobrien.io` (port 4001, see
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

```
packages/shared   TS source, no build. teams.ts (30 teams, ESPN ids, TV markets),
                  broadcasters.ts (HAND-MAINTAINED broadcaster → service rules), watch.ts
                  (the resolver), days.ts (NBA day = Eastern date), types.ts (API shapes).
apps/server       Hono on Node 22, node:sqlite (no native deps). espn.ts is the only file that
                  knows the data source. scheduler.ts runs in-process: full sync every 3 h,
                  live scores every 30 s only while a game is on, box + standings on each final.
apps/web          React 19 + Vite + react-router 7 + TanStack Query + ygg-ui. The look is
                  "sports section": Anton / IBM Plex, heavy rules, one red. Dark is the default.
                  styles/theme.css holds every colour; layout is ygg-ui, app.css the rest.
```

## Rules

- **Data source:** ESPN's public site JSON (`site.api.espn.com`): unofficial, no SLA. Keep all
  parsing in `apps/server/src/espn.ts`. NBA.com's CDN refuses scripted requests: don't try to get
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
  it falls back to the public feed (newest 15). `quota.ts` caps use at 2,000 of the 10,000
  daily units and stops until midnight Pacific on quotaExceeded. Visitors never trigger calls.
  `npm run highlights` syncs and prints coverage, missing games and unmatched titles.
- **NBA Cup:** ESPN notes each Cup game ("NBA Cup - Group Play", "- Quarterfinals", "- Semifinals",
  "NBA Cup Championship"); stored as `games.note`, read with `cupRound`/`cupLabel` in shared. Cup games
  carry a tag on cards and rows; `/cup` (knockout rounds + group-play records; the notes don't say
  which group, so no group tables) is in the nav from a week before the first Cup game to ten days after the last.
- **About page** (`/about`) is a scaffold: sections marked `[Draft]` are Mike's to write.
- **What is stored:** the current season in `data/ygg-nba.sqlite` (gitignored, rebuildable with
  backfill). A finished game with its box is never rewritten. Standings are snapshotted per day
  (history for free). Finished seasons could later be committed as frozen JSON.
- Prefs (followed teams, market, services, theme) are per browser. No auth, no accounts.
- **Design rules:** spacing is generous but not airy (sections ~72px apart, rows ~18px padding,
  table cells ~13px; pages are `Stack gap="4xLarge"`). Doubling it was too much. No headline
  is bigger than the page heading. Buttons in a row are separate (a `Stack direction="row"` with a gap), never
  joined or segmented. A first visit with no settings shows every game with its real broadcast
  listings; settings only personalize. Every day also shows the day before and after,
  titled by weekday ("Last night" and "Tomorrow" on Tonight); an off night says so in the red heading and never jumps ahead.
- **ygg-sports** (`../ygg-sports`, linked as a folder): dates, watch types and the out-of-market
  resolver, YouTube/quota/highlight sync, prefs and theme stores. Sport-independent code goes there,
  not here; after changing it, typecheck and test all four sports apps.
- **ygg-ui:** every control, link, heading, text run, table and card is a ygg-ui component
  (`npx --no-install ygg-ui docs <Name>`; `npx --no-install ygg-ui check` must stay clean).
  The look is the sports section: `styles/theme.css` sets ygg-ui tokens (colours, fonts, square
  corners, capital headlines, heavy and thin section rules). Layout is ygg-ui (Stack, Grid, Row
  `detail`, Section `divider="heavy"`, SimpleTable row markers and row links); `styles/app.css` holds
  only the basketball-specific bits (scoreboard, team-stat comparison, feature cards). When a look
  is missing, add it to ygg-ui rather than an override here.
- **Logos:** `apps/web/public/logos/<ABBR>.webp` and `<ABBR>-dark.webp` (192px, from ESPN's logo
  CDN, team trademarks). Use `<Logo abbr size>` (ygg-ui `Image` with `darkSrc`).
