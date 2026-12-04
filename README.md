# AKOFENA: Blades of the Ancestors (`akofena-re`)

A reconstructed and refined 3D web fighting game project built on the captured Vite + Three.js client architecture, paired with a custom Node.js HTTP/Range media & RFC 6455 WebSocket backend (`serve-mirror.mjs`) and planned Firebase Auth/Firestore integration.

---

## Project Structure

```text
akofena-re/
├── mirror/                         # Active 3D client build & static media
│   ├── index.html                  # Entry HTML shell & runtime globals
│   ├── assets/                     # Bundled JS, CSS, 3D models (.glb), stages, portraits, audio
│   │   ├── main-n9nXeCJ0.js        # Core 60 Hz match simulation, movesets, Legend Clash, 3D rig/menu routing
│   │   ├── venue-byEc6ci-.js       # Character/stage select, move list/controls, venue & lobby UI
│   │   ├── origin-C7e6sdMH.js      # Roster definitions, stage configs, frame data & economy constants
│   │   ├── tournament-BoFN0Ttj.js  # Auth client, tournaments, achievements & REST helpers
│   │   ├── lore-Xe85_Yib.js        # Fighter biographies & historical trivia
│   │   └── *.css                   # UI & menu stylesheets
│   └── _assets_backup/             # Clean untouched backup of original captured bundles (gitignored)
├── serve-mirror.mjs                # Local HTTP + Range audio streaming + WebSocket matchmaking & API server
├── local-db.json                   # Local development state persistence (gitignored)
├── HANDOFF.md                      # Living architecture notes & active task tracker
├── package.json                    # Project metadata & npm scripts
└── _archive/                       # Isolated early 2D/TS prototype & extraction artifacts (gitignored)
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node.js v26)
- **Git** for version control
- Complete binary media folders inside `mirror/assets/` (`models/`, `audio/`, `stages/`, `portraits/`, `crowd/`, `props/`, `env/`)

---

## Local Setup & Running

1. **Install dependencies (if any are added):**
   ```bash
   npm install
   ```

2. **Start the local game & WebSocket server:**
   ```bash
   npm start
   ```
   *(Runs `node serve-mirror.mjs` on `http://localhost:3000`)*

3. **Open in browser:**
   Navigate to `http://localhost:3000` (use `Ctrl + Shift + R` for a hard refresh after editing bundle assets).

---

## Architecture Overview

### 1. Frontend (`mirror/`)
- **3D Rendering & Simulation:** Three.js WebGL viewport running a 60 Hz deterministic match loop with character rigs, stage environments, projectiles, traps, and Legend Clash sequences.
- **UI & Screens:** Native menu grid, character & arena selection, move list/controls, online matchmaking, ranked, clans, tournaments, and shop views.

### 2. Backend (`serve-mirror.mjs`)
- **Static & Media Streaming:** Serves `mirror/` with HTTP byte-range (`206 Partial Content`) support for `.mp3` audio streams and fallback resolution for `*_key.webp` portraits.
- **Matchmaking WebSocket:** Handles RFC 6455 `upgrade` connections to pair live players into rooms or fall back to AI/ghost opponents.
- **API Endpoints (`/api/*`):** Handles session auth, wallet/currency (`cowries`, `honour`), unlocks, clans, tournaments, and match results (currently backed locally by `local-db.json`, migrating to Firebase Auth + Firestore).

---

## Planned Upgrades & Roadmap

- [ ] **Native Story Mode:** Cinematic MK11-style chapter flow integrated directly into the 3D client menu and match pipeline.
- [ ] **Combat & Move List Additions:** Bake Assist (`[F]`) and Breaker (`[B]`) mechanics and move-list entries into `main-n9nXeCJ0.js` and `venue-byEc6ci-.js`.
- [ ] **Firebase Integration:** Replace mock `local-db.json` endpoints with Firebase Authentication and Cloud Firestore persistence.
- [ ] **Cloud Deployment:** Deploy the persistent Node + WebSocket server and static assets to a container host (e.g., Railway or Render) with CDN/bucket delivery for heavy binary media.

---

## Development Guidelines

- **Direct Bundle Integration:** All UI and gameplay upgrades are baked directly into the active 3D client modules inside `mirror/assets/` rather than bolted on as external overlays.
- **Safe Rollbacks:** Keep `mirror/_assets_backup/` intact locally so original bundles can be restored at any time.
- **Clean Git History:** Heavy binary media (`.glb`, `.webp`, `.mp3`), `node_modules/`, `local-db.json`, and `_archive/` remain excluded via `.gitignore`.