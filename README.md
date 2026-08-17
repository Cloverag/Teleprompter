# Teleprompter Overlay

A transparent, always-on-top teleprompter window for Windows that's excluded
from screen capture/recording — so it's visible to you but doesn't show up
in Zoom/Teams/OBS screen shares, screenshots, or screen recordings.

## How the capture exclusion works

This uses Electron's `win.setContentProtection(true)`, which on Windows calls
the native `SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE)` API —
a real, documented Windows API (available since Windows 10 2004), also used
by things like password managers and DRM'd video players to keep sensitive
content out of screenshots. It is **not** a hack or driver-level trick, and
it only affects this one window.

Two important limitations to know about, since they affect what this is
actually good for:

- It hides the window from *capture* (screenshots, recording, screen-share).
  It does **not** hide the window from a human looking at your physical
  monitor, and it does not hide it from the Windows taskbar/Alt-Tab beyond
  what `skipTaskbar` already does.
- Some conferencing apps use their own capture method (e.g. browser-based
  screen share via getDisplayMedia in some configurations) which may behave
  differently than OBS or the native Windows screen recorder. Test with
  whatever tool you'll actually use it alongside.

## Setup

```bash
npm install
npm start
```

## Controls

| Action | Shortcut |
|---|---|
| Show/hide overlay | `Ctrl+Shift+H` |
| Toggle click-through mode | `Ctrl+Shift+X` |
| Toggle capture protection on/off | `Ctrl+Shift+P` |
| Play/pause auto-scroll | `Ctrl+Shift+Space` |
| Increase/decrease scroll speed | `Ctrl+Shift+Up` / `Ctrl+Shift+Down` |

Click directly into the script text to edit it. Drag the thin top bar to
reposition the window; drag the window edges to resize.

## Packaging as a standalone .exe

For distribution beyond your own dev machine, use `electron-builder`:

```bash
npm install --save-dev electron-builder
npx electron-builder --win
```

Add a `build` section to `package.json` per the
[electron-builder docs](https://www.electron.build/) to configure the
installer, icon, etc.

## A note on scope

This project intentionally does one thing: keep a note/script window off
your own screen recordings. It's the same mechanism apps like password
managers use to shield sensitive fields from screenshots — nothing here
tries to hide the app from the OS itself, evade antivirus/EDR, or defeat a
counterparty who's relying on your full screen being visible (e.g. a
proctored exam or interview). If your use case drifts toward that, it's a
different (and not something I'll help extend this into).
