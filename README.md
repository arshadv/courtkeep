# CourtKeep

Modern rec-league stat keeper — live scorekeeping, game history, tournament brackets, and league standings.

## Features

- **Live scorekeeper** — one-tap player & team stats (points, shooting, rebounds, assists, steals, blocks, turnovers, fouls) with undo
- **Game history** — full box scores for past games
- **Tournaments** — create 4- or 8-team single-elim brackets, set scores or score live
- **League standings** — auto-calc from finals or edit manually
- **Teams & rosters** — manage teams and players

Data persists in the browser (localStorage). No install required — open the link and go.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

Static site — drop `dist/` on any host, or:

```bash
npx vercel --yes
```
