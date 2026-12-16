# PRIMAL TRIBE: Origins

A 3D prehistoric settlement simulator by Gian Sandoval. Build a living tribe with autonomous villagers, individual orders, visible construction, families and generations.

## Development

Node.js 22 recommended. From the repository root: `npm install`, `npm run dev`. Run `npm run check`, `npm test` and `npm run build` before merging.

## Architecture

TypeScript simulation independent of Three.js rendering; fixed-step updates; persistent work assignments separated from interruptible personal needs. Persistence is planned local-first (IndexedDB); optional cloud saves must use Firebase Auth UID-scoped data. Firebase and multiplayer are not yet configured.

## Roadmap

1. Foundation: scene, camera, deterministic simulation and CI.
2. Villagers: navigation, task assignment, animated work and needs.
3. Buildings: material delivery, construction stages, interiors and upgrades.
4. Wildlife, hunting, cooking, training and farming.
5. Relationships, births, aging, genealogy, chief succession.
6. Local saves, mobile optimization, accessibility and deployment. Optional Firebase sync later.

All visual assets in the foundation are procedural placeholders.

## Project documentation

- [Game design](docs/GAME_DESIGN.md)
- [Roadmap](docs/ROADMAP.md)
- [Local-first persistence](docs/PERSISTENCE.md)
- [Development and PR rules](AGENTS.md)

GitHub Actions is manual only; do not run it without owner approval. Verify changes outside Actions when possible and record limitations. Firebase is deferred.

## Alpha preview (0.1.0)

Target URL: https://giansandoval5.github.io/primal-tribe-origins/ (available only after a successful Pages deployment).

Repository Settings → Pages → Build and deployment → Source: GitHub Actions. From Actions → Publish Alpha to GitHub Pages → Run workflow, select main. The manual workflow installs dependencies, runs the complete test suite and type-check/build with the repository base path, then publishes dist only on success. No automatic deploy on push or PR. Do not select a generated default deployment workflow. No npm installation on the owner's Mac is needed. Current alpha has no save/load; reloading restarts the game. Known limitations and upcoming work are in the roadmap.