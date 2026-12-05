# Glossy Casual Mobile UI Icons (`assets/icons/`)

This directory holds standalone 3D-styled vector icon assets (`coin.svg`, `lightning.svg`, `shield.svg`, `trophy.svg`, `crown.svg`) for **Football Tycoon Monopoly**.

- **Zero-delay Vercel rendering:** Active HUD, sidebar, and modal icons are rendered inline via `js/glossyIcons.js` so there are zero network round-trips or loading flashes during gameplay.
- **Custom PNG/SVG drop-in support:** You can replace or add custom `.svg` or `.png` icons here (recommended `64x64` or `128x128` transparent PNG/SVG) and reference them via `assets/icons/<name>.svg` or `<img src="assets/icons/<name>.png" alt="..." />`.
