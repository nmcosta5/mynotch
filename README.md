# MyNotch

A free, native-feeling Windows productivity notch and desktop companion.

MyNotch is designed as a lightweight alternative to feature-gated desktop notch utilities. It combines a Rust core, Tauri 2 shell, and React + TypeScript interface. Features are intended to remain free; optional integrations may use public services or user-provided credentials, but the core app does not require a subscription.

## Product direction

- **Native-first core:** Rust + Windows APIs for system integration.
- **Lightweight shell:** Tauri 2; no Electron runtime.
- **Frontend:** React, TypeScript, Vite, and CSS.
- **Local-first:** settings and app data stored locally; no account required.
- **Windows target:** Windows 10/11, x64, NSIS installer.
- **Privacy:** no telemetry by default; integrations are opt-in.

## Feature roadmap

- Dynamic notch / compact status surface and expandable dashboard
- App dock, launcher, pinned apps, running-app indicators
- Quick controls for volume, brightness, Wi-Fi/Bluetooth status, and power actions where Windows APIs permit
- Windows media-session controls and LRCLIB synchronized lyrics
- Notifications and notification focus mode
- Widgets: clock, calendar, tasks, notes, battery, weather, world clock, and shortcuts
- Productivity tools: Pomodoro, timers, agenda, quick notes, color picker, and screenshot shortcuts
- Standby full-screen clock and music/lyrics views
- Game mode overlay and session dashboard, limited to metrics available through supported Windows interfaces
- Multi-monitor-aware positioning and per-display settings
- Local SQLite-backed preferences and data

Some Windows controls and metrics depend on hardware, drivers, Windows permissions, or supported APIs. Unsupported controls will be shown as unavailable rather than simulated as working.

## Development

Prerequisites:
- Node.js 20+
- Rust stable
- Tauri 2 prerequisites for Windows
- Microsoft C++ Build Tools and WebView2 Runtime

Install dependencies:

```powershell
npm install
```

Run the frontend:

```powershell
npm run dev
```

Run the desktop app:

```powershell
npm run tauri dev
```

Build the Windows installer:

```powershell
npm run tauri build
```

The GitHub Actions workflow builds the Windows installer on a Windows runner and publishes it as a downloadable workflow artifact.

## Status

This repository is the foundation and implementation workspace. Features are added incrementally and documented as their native integrations are implemented and tested. Do not treat a visible control as production-ready until its platform integration is connected and verified.

## License

MIT.