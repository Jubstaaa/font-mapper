# FontMapper

A Chrome extension that replaces any website's fonts with the fonts installed on your computer, per domain. [Install it from the Chrome Web Store](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn).

<img src="store/screenshot-1280x800.png" alt="FontMapper replacing the fonts of a web page" />

## Features

- Per-domain mappings, applied automatically on every visit and instantly while you edit.
- Mappings sync across devices through your Chrome profile.
- A searchable font picker that previews each installed font in its own typeface.
- Per-mapping scale, bold, italic, line height, letter and word spacing and text color.
- Hover a detected font in the popup to highlight every element that uses it.
- Backup, restore and one-click reset; no servers, analytics or accounts.

<p align="center">
  <img src="store/screenshot-popup-1280x800.jpg" alt="FontMapper popup detecting fonts on a GitHub pull request page, with per-mapping controls" width="900" />
</p>

## Architecture

```mermaid
flowchart LR
    popup[Popup] -->|messages and port| content[Content script]
    options[Options page] --> fonts[Local Font Access API]
    popup --> storage[(chrome.storage.sync)]
    content --> storage
    background[Service worker] --> badge[Per-tab badge]
    background --> storage
    content --> page[Page elements]
```

The content script runs at `document_start`, reads each element's computed `font-family` chain and sets an inline `!important` override wherever the chain references a mapped family, so named families, generic keywords and system aliases are all caught. A `MutationObserver` keeps new content mapped. Code lives in one folder per extension surface (`background`, `content`, `popup`, `options`), with `lib/` for what more than one shares.

- Mappings are stored one sync item per site (`fontMapperHost:<hostname>`) because Chrome caps a sync item at 8 KB; a site that exceeds it alone falls back to `chrome.storage.local`.
- The options page reads the installed fonts through Local Font Access and caches the list in `chrome.storage.local`, where the popup reads it.

## Getting started

Requires Docker only.

```bash
docker compose up --watch
```

This installs the dependencies inside the container and runs `vite build --watch`, which writes the extension to `dist/` on the host and rebuilds it on every save. Open `chrome://extensions`, turn on Developer mode, choose Load unpacked and select `dist/`; after a rebuild, press the reload button on the extension's card. It works in any Chromium browser. Loading the extension is the one step that stays on the host, because the browser runs there.

## Development

The first `docker compose up --watch` also installs the lefthook `pre-push` hook, which runs `bun run verify` (format, lint, typecheck, test, knip, jscpd, depcruise and build) in the container before every push; if the hook is missing, write it with `docker compose run --rm dev bunx lefthook install`. Run the same checks by hand with:

```bash
docker compose run --rm dev bun run verify
```

`typescript` is aliased to `@typescript/typescript6` because typescript-eslint still needs the TypeScript 6 compiler API; `tsc` itself comes from `@typescript/native` (TypeScript 7).

## Deployment

release-please opens the release pull request; merging it runs `release.yml`, which builds the extension and submits it to the Chrome Web Store through the `chrome-web-store` action of deploy-actions.

## Privacy

FontMapper sends nothing to the developer or any third party: no servers, analytics, telemetry or accounts. Mappings are saved in `chrome.storage.sync`, so Chrome Sync carries them to your other signed-in browsers; the cached font list stays on this device. Details in [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
