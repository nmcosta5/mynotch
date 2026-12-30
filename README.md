# MyNotch

[![Build Windows packages](https://github.com/nmcosta5/mynotch/actions/workflows/build-windows.yml/badge.svg)](https://github.com/nmcosta5/mynotch/actions/workflows/build-windows.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platform: Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?logo=windows&logoColor=white)](#)
[![Tauri 2](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)](https://tauri.app)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Rust](https://img.shields.io/badge/Rust-stable-000000?logo=rust&logoColor=white)](https://www.rust-lang.org)

**MyNotch is a notch, not a dashboard.** It is a small, transparent, always-on-top Windows utility that lives at the top-center of the desktop. Hover over the pill to expand the notch in place; move away to collapse it back to the compact status surface.

## Product principles

- **Notch-only UI:** no full-screen workspace, sidebar, dashboard, or separate app pages.
- **Native Windows presence:** borderless transparent window, always-on-top, hidden from the taskbar, and flush with the top edge at the center of the active monitor.
- **Compact by default:** the collapsed pill stays small and out of the way.
- **Progressive disclosure:** the same continuous notch grows on hover; controls and information unfold inside it without opening a second surface.
- **Local-first:** preferences and app data remain on-device; optional online services are called only for their feature.
- **Lightweight stack:** Rust + Tauri 2 + React + TypeScript; no Electron runtime.

## Notch modules

- **Overview:** date, time, and quick entry points.
- **Focus:** configurable 15, 25, 45, and 60-minute focus timer.
- **Lyrics:** LRCLIB search and lyric display.
- **System:** Windows memory and processor information.

## Planned Windows integrations

These modules are part of the notch experience, not standalone pages:

- Windows media sessions: active track, album art, playback controls, progress, and lyrics.
- Notifications: compact previews, actionable notifications, and quiet hours.
- Quick controls: volume, brightness, Wi-Fi/Bluetooth status, and power actions where Windows APIs and hardware permit.
- Clipboard history, quick notes, reminders, and calendar peek.
- Battery and network status, weather, and optional provider-backed information.
- Startup launch, global hotkey, monitor-aware placement, and per-monitor preferences.
- Gaming-aware compact status and quiet mode.

Windows controls and telemetry will only be marked as active when connected to a real supported API. Unsupported capabilities will be shown as unavailable, not simulated.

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

Run the desktop notch:

```powershell
npm run tauri dev
```

Build the Windows installer and portable package:

```powershell
npm run build:windows
```

The NSIS installer is written to `src-tauri/target/release/bundle/nsis/`. The portable ZIP is written to the repository root and requires the Microsoft Edge WebView2 Runtime on the target PC.

## Current implementation status

- Notch-only transparent window with a single continuous, hover-expanded shell.
- Top-center placement on the current monitor and always-on-top/taskbar behavior.
- Live clock and date.
- Focus timer with presets, pause, and reset.
- LRCLIB lyric search and lyric display.
- Native system memory and processor snapshot.
- Windows installer and portable packaging workflow.

Media session controls, native notification actions, quick settings, clipboard history, startup registration, and game telemetry still require dedicated Windows API integrations. They are not yet advertised as working.

## License

MIT.
