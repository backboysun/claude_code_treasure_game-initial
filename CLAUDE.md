# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build    # Production build to build/ directory
```

No test runner or linter is configured.

## Architecture

This is a single-page React game built with Vite + TypeScript + Tailwind CSS.

**Entry point flow:** `index.html` → `src/main.tsx` → `src/App.tsx`

### Game logic (`src/App.tsx`)

All game state lives in `App.tsx` via React hooks:

- `boxes` — array of 3 objects `{ id, isOpen, hasTreasure }`, one randomly assigned treasure at init
- `score` — numeric score, starts at 0
- `gameEnded` — boolean, true when treasure is found or all boxes opened

Key functions: `initializeGame()` (random treasure placement), `openBox(id)` (score update + end detection), `resetGame()`.

**Scoring:** treasure box = +$100, skeleton box = −$50. Game ends when treasure is found or all 3 boxes are opened.

### Components

`src/components/ui/` — Radix UI headless components (Button, Dialog, etc.). These are pre-installed; use them rather than raw HTML elements.

`src/components/figma/` — Figma-exported custom components.

### Animations

Uses the `motion` library (Motion for React). Chest flip on open uses `rotateY: 180`, hover/tap use scale effects. Bounce and pulse use Tailwind animation classes.

### Assets

- `src/assets/` — chest images (`treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`)
- `src/audios/` — sound files (`chest_open.mp3`, `chest_open_with_evil_laugh.mp3`) — imported in App.tsx but not yet wired to audio playback

### Path alias

`@` resolves to `./src` (configured in `vite.config.ts`).
