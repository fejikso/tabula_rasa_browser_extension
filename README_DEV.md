# README for Developers

## Project Overview

Tabula Rasa is a multi-platform browser extension focused on rapid tab triage. The codebase uses a unified core architecture where the Firefox version serves as the source of truth, with platform-specific builds generated from shared source code.

The codebase lives at [github.com/fejikso/tabula_rasa_browser_extension](https://github.com/fejikso/tabula_rasa_browser_extension).

## Project Structure

```
├── src/                          # Unified core (Firefox version as source)
│   ├── popup.js                  # Core logic (shared across platforms)
│   ├── popup.html                # Base HTML (Firefox version, no polyfill)
│   ├── popup.css                 # Styles (shared)
│   ├── tabula-rasa-full-view.html
│   ├── icon.png
│   └── media/                    # Shared media assets
├── platforms/
│   ├── firefox/
│   │   └── manifest.json         # Firefox-specific manifest
│   └── chrome/
│       ├── manifest.json         # Chrome-specific manifest
│       ├── browser-polyfill.js  # Chrome polyfill
│       ├── popup.html            # Chrome HTML (with polyfill script tag)
│       └── tabula-rasa-full-view.html
├── build/                        # Generated platform builds (gitignored)
│   ├── firefox/
│   └── chrome/
├── build.js                      # Build script
├── README.md                     # User-facing documentation
├── README_DEV.md                # This file
└── .gitignore                    # Ignores build/ and zip files
```

The popup and full view both load `popup.js` so changes there affect both surfaces.

## Prerequisites

- Node.js 18+
- npm
- Firefox (latest release or Developer Edition) for Firefox testing
- Chrome/Chromium for Chrome testing
- [`web-ext`](https://extensionworkshop.com/documentation/develop/web-ext-command-reference/) CLI (for Firefox):

```bash
npm install --global web-ext
```

## Building Platform-Specific Extensions

Run the build script to generate platform-specific builds from the unified source:

```bash
node build.js
```

This will:
1. Clean the `build/` directories
2. Copy all files from `src/` to both `build/firefox/` and `build/chrome/`
3. Copy platform-specific files from `platforms/firefox/` and `platforms/chrome/` to respective build directories
4. Ensure Chrome builds include `browser-polyfill.js`

The generated builds in `build/firefox/` and `build/chrome/` are ready for testing or distribution.

## Local Development

### Firefox Development

1. Build the extension: `node build.js`
2. Run in a temporary profile with live reload:

```bash
cd build/firefox
web-ext run
```

The command watches source files and auto-reloads the add-on when you save changes. Keep the terminal open while developing.

**Manual Loading:**

1. Open `about:debugging#/runtime/this-firefox` in Firefox.  
2. Click **Load Temporary Add-on…**.  
3. Pick `build/firefox/manifest.json`.  
4. After testing, remove or reload the entry from the same page.

### Chrome Development

1. Build the extension: `node build.js`
2. Open `chrome://extensions`
3. Enable **Developer Mode**
4. Click **Load unpacked**
5. Select the `build/chrome/` directory
6. After making changes, click the reload icon on the extension card

## Building for Distribution

### Firefox

Create a ZIP suitable for AMO upload:

```bash
cd build/firefox
web-ext build --overwrite-dest
```

The bundle appears under `web-ext-artifacts/`. Upload that archive to the Firefox Add-ons dashboard for signing or release.

### Chrome

1. Build the extension: `node build.js`
2. Zip the contents of `build/chrome/` (not the directory itself)
3. Upload to Chrome Web Store Developer Dashboard

## Unified Core Architecture

The extension uses a unified core approach:

- **Source of Truth**: The Firefox version in `src/` is the authoritative source
- **Platform Differences**: Only manifests and HTML script tags differ between platforms
- **Polyfill Strategy**: Chrome includes `browser-polyfill.js` to standardize APIs; Firefox uses native `browser.*` API
- **Shared Code**: All JavaScript, CSS, and most HTML is shared between platforms

### Platform-Specific Files

**Firefox (`platforms/firefox/`):**
- `manifest.json` - Includes `browser_specific_settings` for Gecko

**Chrome (`platforms/chrome/`):**
- `manifest.json` - No `browser_specific_settings`
- `browser-polyfill.js` - WebExtension polyfill for Chrome
- `popup.html` - Includes polyfill script tag before `popup.js`
- `tabula-rasa-full-view.html` - Includes polyfill script tag

### Chrome-Specific Code Differences

The Chrome version has some differences in behavior:
- `ENABLE_CUSTOM_LAUNCH_HOTKEY` is disabled (Chrome doesn't allow programmatic shortcut changes)
- References to `chrome://extensions/shortcuts` for shortcut configuration

These differences are handled in the core `popup.js` via feature detection or conditional logic.

## Storage Keys

The extension uses `browser.storage.local`:

| Key | Purpose |
| --- | --- |
| `tabulaRasa.sortMode` | Last chosen sort order (`window`, `recent`, `oldest`). |
| `tabulaRasa.launchFullView` | Boolean flag indicating whether the full page should open by default. |
| `tabulaRasa.fullViewOrientation` | Layout orientation (`horizontal` or `vertical`). |
| `tabulaRasa.launchHotkey` | Custom launch hotkey configuration. |
| `tabulaRasa.focusSearchFirst` | Whether to focus search box on launch. |
| `tabulaRasa.confirmBeforeClose` | Whether to show confirmation before closing tabs. |
| `tabulaRasa.closePopupAfterOpen` | Whether to close popup after opening a tab. |
| `tabulaRasa.hidePinnedByDefault` | Whether to hide pinned tabs by default. |
| `tabulaRasa.pinTabsAtTop` | Whether to pin tabs at the top of the list. |
| `tabulaRasa.showFavicons` | Whether to show favicons. |

Always guard `storage.local` reads with defaults to avoid regressions.

## Coding Notes

- `popup.js` is written in modern ES modules and runs in both views—feature flags should check `isPopupView` / `isFullView`.  
- Styling prefers CSS custom properties and Flex/Grid for layout. Full view adjustments live under `body.layout-full`.  
- Keep the Hotkeys dialog in sync with any shortcut changes.  
- Run `read_lints` (or your editor's diagnostics) after touching HTML/CSS/JS to catch regressions early.
- When making changes, edit files in `src/` for core functionality, and `platforms/{firefox,chrome}/` for platform-specific changes.
- After making changes, run `node build.js` to regenerate platform builds.

## Version Management

The version is managed in:
- `platforms/firefox/manifest.json`
- `platforms/chrome/manifest.json`
- `build.js` (for reference)

Update the version in both platform manifests when releasing a new version.

Happy hacking!
