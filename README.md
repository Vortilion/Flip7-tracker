# Flip 7 Tracker · Angular

The classic Flip 7 deck tracker, migrated to standalone Angular. This is a separate application from the Flip 7 With a Vengeance tracker.

## Run locally

```bash
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Commands

```bash
npm test
npm run build
```

## Features

- Track cards played and cards in your hand.
- Sort the deck overview by draw probability or original card order.
- See the five most likely numeric draws, duplicate risk, and a pass recommendation.
- Undo the latest card draw and reset the deck.
- Automatically save progress in browser storage.

The app retains the existing `flip7-tracker-state-v1` local-storage key so saved classic-game progress can be reused. It does not share state or card definitions with the separate Vengeance tracker.

## Deployment

Production builds use `/Flip7-tracker/` as their base path for GitHub Pages:

```bash
npm run build
```

The deploy workflow publishes `dist/browser`.
