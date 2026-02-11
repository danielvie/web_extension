# Echo Extension

A modern, cross-browser extension (Chrome & Firefox) built with **Svelte 5**, **Tailwind CSS 4**, and **Vite**.

## Features

- **Cross-Browser Support**: Single codebase that builds for both Chrome (Manifest V3 Service Worker) and Firefox (Manifest V3 Event Page).
- **Modern UI**: Polished interface with Svelte 5 runes and Tailwind CSS 4 (Blue/Purple gradient theme).
- **Theme Switcher**: Change the background color of any active webpage directly from the popup.
- **Echo Messaging**: Demonstrates persistent bidirectional communication between Popup ↔ Background ↔ Content Script.
- **State Persistence**: Uses `chrome.storage.local` to remember user input across sessions.

## Project Structure

```
├── manifest.json          # Manifest V3 source
├── vite.config.ts         # Build configuration (patches manifest for Firefox)
├── package.json           # Scripts and dependencies
├── popup/                 # Svelte UI
│   ├── App.svelte         # Main component
│   └── app.css            # Tailwind theme
├── src/                   # Logic
│   ├── background.ts      # Service worker / Event page
│   └── content.ts         # Content script (persists on page)
├── public/                # Static assets (icons)
└── dist/                  # Build output
    ├── chrome/            # Chrome build
    └── firefox/           # Firefox build
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (recommended) or Node.js

### Installation

```bash
bun install
```

## Development

Run the development server in watch mode. This will automatically rebuild the extension whenever you save a file.

### For Chrome
```bash
bun run dev:chrome
```
Builds to `dist/chrome`.

### For Firefox
```bash
bun run dev:firefox
```
Builds to `dist/firefox`.

## Building for Production

To build optimized versions for both browsers:

```bash
bun run build
```

This generates:
- `dist/chrome`: Ready for "Load Unpacked" in Chrome.
- `dist/firefox`: Ready for "Load Temporary Add-on" in Firefox.

## Loading the Extension

### Chrome / Edge / Brave
1. Go to `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the **`dist/chrome`** folder.

### Firefox
1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select the **`dist/firefox/manifest.json`** file.

### Permanent Installation (Firefox)

Standard Firefox **does not** allow permanent installation of unsigned extensions. To install permanently:

1.  **Option A (For Users):** Submit to [AMO](https://addons.mozilla.org/) for signing (can be "Self-Distribution").
2.  **Option B (For Developers):** Use **Firefox Developer Edition** or **Nightly**:
    -   Go to `about:config`.
    -   Set `xpinstall.signatures.required` to `false`.
    -   Zip the contents of `dist/firefox/` into an `.xpi` or `.zip` file.
    -   Drag and drop the file into Firefox to install.

> **Note**: Firefox uses `background.scripts` instead of `service_worker` to ensure stability. The build process handles this automatically.
