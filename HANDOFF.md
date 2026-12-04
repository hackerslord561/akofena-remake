# AKOFENA-RE — Project Handoff & Architecture

## Active Project Structure (3D Mirror Build Only)
- `mirror/index.html` & `mirror/assets/`: Exact mirrored Vite + Three.js 3D build (clean original backup in `mirror/_assets_backup/`).
  - `mirror/assets/main-n9nXeCJ0.js`: Core 60 Hz simulation, fighter movesets/traps/projectiles, Legend Clash, 3D rig/animation controller, and main menu / mode routing.
  - `mirror/assets/venue-byEc6ci-.js`: Character/arena select, move list / controller layout, and venue/lobby state.
  - `mirror/assets/origin-C7e6sdMH.js`: Roster definitions, stages, move frame data, and economy constants.
  - `mirror/assets/tournament-BoFN0Ttj.js`: Auth client, tournaments, achievements, and REST helpers.
  - `mirror/assets/lore-Xe85_Yib.js`: Character biographies and trivia.
  - `mirror/assets/main-c0hQmMXS.css` & `mirror/assets/venue-CMjZ085x.css`: UI and menu card stylesheets.
- `serve-mirror.mjs`: Local HTTP + HTTP Range audio streaming + RFC 6455 WebSocket server (`http://localhost:3000`) and local `/api/*` persistence (`local-db.json`).
- `_archive/`: Isolated abandoned 2D/TS prototype, bolted-on root scripts, and raw RE/chat dumps (ignored by Git).

## Rules & Next Planned Upgrades
- **Direct 3D Build Integration Only:** All new features (MK11-style cinematic Story Mode, Assist `[F]` & Breaker `[B]`, Menu/Codex/Training upgrades) must be baked directly into the existing UI and gameplay modules inside `mirror/assets/` — never bolted on as external floating overlays.
- **Next Tasks:**
  1. Strip any leftover floating corner overlay from `serve-mirror.mjs` if still present so `serve-mirror.mjs` stays strictly a clean server/API host.
  2. Inspect the exact menu card grid, character select, and move list blocks inside `mirror/assets/main-n9nXeCJ0.js` and `mirror/assets/venue-byEc6ci-.js` and bake Story Mode + Assist/Breaker directly into those native screens.
