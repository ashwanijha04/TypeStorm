# TypeStorm

Words fall from the sky. Type them before they hit the deck. Build combos, ride multipliers, survive escalating waves.

A keyboard-only typing-defense arcade game built with React + Vite + TypeScript + Tailwind + Motion. Runs at 60 fps with state in `useRef` and `requestAnimationFrame`.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3200. Press <kbd>Space</kbd> to start.

## Controls

- **A–Z** — type to attack the matching word
- **Esc** — pause / resume
- **Space** / **Enter** — start, restart, resume

## Mechanics

- **Smart targeting**: any keystroke retargets to the lowest matching word. Once a word is in progress it stays your active target until destroyed or missed.
- **Combos**: kill streaks unlock multiplier tiers — ×5 → 2× points (emerald), ×12 → 3× (amber), ×25 → 4× (rose), ×50 → 5× (fuchsia). Wrong key on the active word resets *that word's* progress only; combo only breaks when a word hits the floor.
- **10 escalating waves**: from 3-letter words at 60 px/s spawning every 1.8 s up to expert vocabulary at 195 px/s spawning every 0.55 s. Each wave change triggers a full-screen banner.
- **HUD**: 5 hearts of HP, current wave, combo, score, live WPM and accuracy.
- **Persistent best score** in localStorage.

## Scripts

- `npm run dev` — Vite dev server on port 3200
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — `tsc --noEmit`

## Hosting

Static SPA — `npm run build` produces `dist/` ready for Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc. No backend, no env vars.
