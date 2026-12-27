$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $root "src-tauri/target/release/mynotch.exe"
$portableRoot = Join-Path $root "portable/MyNotch"
$zip = Join-Path $root "MyNotch-Windows-Portable.zip"

if (-not (Test-Path $exe)) {
  throw "MyNotch executable not found at $exe. Run 'npm run tauri -- build' first."
}

New-Item -ItemType Directory -Force -Path $portableRoot | Out-Null
Copy-Item $exe (Join-Path $portableRoot "MyNotch.exe") -Force

@'
MyNotch Portable
================

Run MyNotch.exe to launch the application.

Requirements:
- Windows 10 or Windows 11, 64-bit
- Microsoft Edge WebView2 Runtime

This portable package does not install MyNotch or require administrator
privileges. Application data and settings are stored in the current
Windows user's local application data directory.
'@ | Set-Content (Join-Path $portableRoot "README.txt") -Encoding UTF8

if (Test-Path $zip) {
  Remove-Item $zip -Force
}

Compress-Archive -Path (Join-Path $portableRoot "*") -DestinationPath $zip -Force
Write-Host "Portable package created: $zip"
