# MYTHICAL MANAGER

Offline desktop esports management simulation inspired by Football Manager and focused on MLBB-style team management.

## Current MVP Features

- Multi-career save/load/delete system
- SQLite per-career database files
- Draft + match simulation engine with timeline events
- Interactive draft room (ban/pick flow with live draft score)
- League season loop with fixtures and standings
- Inbox event feed
- Basic transfer market
- Squad player profile drawer with recent form ratings
- Settings (compact mode, auto-save, manager name)

## Tech Stack

- Electron
- Vue 3 + TypeScript
- Vite
- Tailwind CSS
- Pinia
- Vue Router
- better-sqlite3

## Development

```bash
npm install
npm run rebuild:native
npm run dev
```

## Build (Windows NSIS Installer)

```bash
npm run dist:win
```

Build output:

- `release/`

## Save Files

Career saves are stored in Electron `userData`:

- `MythicalManager/meta.db` (career metadata + app settings)
- `MythicalManager/saves/career_XXX.db` (individual career worlds)

## Known Issues

- macOS/Linux installer targets are not configured yet.
- Base app icon assets are included in `build/` (`icon.png`, `icon.ico`, `icon.icns`).
- Main menu "Exit Game" uses Electron quit API but platform close behavior may vary by OS.

## Early Access Test Focus

- Create/load/delete career stability
- League progression across full season
- Match simulation feel and event readability
- Transfer signing flow and budget validation
- Data persistence across app restarts
