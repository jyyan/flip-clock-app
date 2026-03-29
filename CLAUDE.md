# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FlipClock is a Tauri 2 desktop app (Vue 3 + TypeScript frontend, Rust backend) featuring a CSS 3D flip clock animation, countdown timer, and alarm system with system tray integration.

## Development Commands

```bash
pnpm tauri dev          # Full app: Vite dev server + Rust backend (first run compiles ~2-5min)
pnpm dev                # Frontend only (Vite at localhost:1420)
pnpm vue-tsc --noEmit   # TypeScript type checking
cd src-tauri && cargo check  # Rust type checking
pnpm tauri build        # Production build (.exe/.msi)
pnpm tauri icon <path>  # Regenerate all icon sizes from source image
```

## Architecture

**Two-process model:** Vue 3 frontend runs in a WebView, communicating with Rust backend via Tauri IPC.

### Frontend (`src/`)

- **Composables over Pinia** — State management uses Vue composables (`useAlarm`, `useCountdown`, `useAudio`) with module-level `ref()` for singleton state. No Pinia.
- **Persistence** — Uses `@tauri-apps/plugin-store` (not localStorage). Alarms persist to `alarms.json`, settings to `settings.json`. Always call `.save()` after `.set()`.
- **Flip animation** — 4-layer CSS 3D transform system in `FlipCard.vue` + `flip-card.css`. Each digit is its own FlipCard (6 total for HH:MM:SS). The key technique: span has `height: var(--card-height)` + `line-height: var(--card-height)` with 50%-height containers using `overflow: hidden` to clip top/bottom halves. The `is-flipping` class triggers CSS animations; `nextTick()` resets animation state.
- **Alarm checking** — `useAlarm` polls every 1s but deduplicates at minute resolution (`lastCheckedMinute`). Snooze is in-memory only (intentional, resets on restart).

### Backend (`src-tauri/src/lib.rs`)

- Single file handles: plugin registration, system tray (show/pin/quit), close-to-tray (`prevent_close` + `hide`), and `set_always_on_top` command.
- Tray pin state syncs to frontend via `emit("tray-pin-changed")` — requires `Emitter` trait import.

### Frontend ↔ Backend Communication

- `@tauri-apps/api/core` `invoke()` for commands (e.g., `set_always_on_top`)
- `@tauri-apps/api/event` `listen()` for backend → frontend events
- Permissions defined in `src-tauri/capabilities/default.json`

## Key Conventions

- **TypeScript strict mode** — `noUnusedLocals`, `noUnusedParameters` enabled. Use `defineProps` without assignment if props aren't referenced in script.
- **CSS variables** — All colors/sizes in `src/styles/variables.css`. Card dimensions: `--card-width: 80px`, `--card-height: 120px`.
- **Fonts** — JetBrains Mono bundled as woff2 in `src/assets/fonts/` (offline-first, no CDN).
- **Tauri plugin imports** — Use dynamic `import()` with try/catch for browser fallback during dev.
