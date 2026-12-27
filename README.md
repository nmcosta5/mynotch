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

Build the Windows installer locally:

```powershell
npm run tauri build
```

The NSIS installer is written to `src-tauri/target/release/bundle/nsis/`.

### Portable build

The release executable is available at `src-tauri/target/release/mynotch.exe`. You can copy it to a folder and run it without installing MyNotch. The portable executable still requires the Microsoft Edge WebView2 Runtime on the target PC. It does not bundle the WebView2 runtime itself.

The GitHub Actions workflow builds both packages on a Windows runner and publishes two downloadable artifacts: `MyNotch-Windows-Installer` (NSIS `.exe`) and `MyNotch-Windows-Portable` (ZIP containing the portable executable and a short README).

## Implementation status

### Working in the current foundation
- React + TypeScript desktop interface and responsive dashboard layout
- Expandable notch-style panel inside the app window
- Live local clock and date
- Focus timer with selectable presets and pause/resume
- Quick task list for the current session
- Rust system snapshot command (OS, memory, processor count)
- SQLite-backed preference read/write commands
- LRCLIB search command in the Rust layer
- Native Tauri minimize and close actions
- Windows NSIS packaging configuration and CI workflow

### Planned native integrations (not yet complete)
- A separate always-on-top floating notch window and global hotkeys
- Real Windows media-session controls and synchronized lyrics UI
- Native dock, app discovery, pinning, running-app indicators, and window previews
- Windows quick settings for audio, brightness, network, Bluetooth, and power
- Notification center and focus/quiet-hours integration
- Persistent tasks, notes, calendar providers, and weather provider
- Full-screen standby canvas and multi-monitor placement
- Game overlay, FPS/CPU/GPU telemetry, and per-game profiles
- Startup registration, update delivery, and signed production installer

Controls that depend on these integrations are presented as previews or planned modules; they are not represented as working native features yet. The first Windows build must pass GitHub Actions before an installer can be called verified.

## License

MIT.