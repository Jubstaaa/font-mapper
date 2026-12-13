# FontMapper

A Chrome extension that replaces any website's fonts with the fonts installed on your computer, per domain. [Install it from the Chrome Web Store](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn).

<img src="store/screenshot-1280x800.png" alt="FontMapper replacing the fonts of a web page" />

- Per-domain mappings, applied automatically on every visit and instantly while you edit.
- Runs only on the sites you allow: the popup asks for access to a site the first time you open it there.
- Mappings sync across devices through your Chrome profile.
- A searchable font picker that previews each installed font in its own typeface.
- Per-mapping scale, bold, italic, line height, letter and word spacing and text color.
- Hover a detected font in the popup to highlight every element that uses it.
- Backup, restore and one-click reset; no servers, analytics or accounts.

<p align="center">
  <img src="store/screenshot-popup-1280x800.jpg" alt="FontMapper popup detecting fonts on a GitHub pull request page, with per-mapping controls" width="900" />
</p>

## Getting started

Requires Docker only.

```bash
docker compose up --watch
```

This installs the dependencies inside the container and runs `vite build --watch`, which writes the extension to `dist/` on the host and rebuilds it on every save. Open `chrome://extensions`, turn on Developer mode, choose Load unpacked and select `dist/`; after a rebuild, press the reload button on the extension's card. It works in any Chromium browser. Loading the extension is the one step that stays on the host, because the browser runs there.

The first `docker compose up --watch` also installs the lefthook hooks, which run ESLint and Prettier on the staged files before each commit and `verify`, `audit` and alint before each push, in the container; if the hooks are missing, write them with `docker compose run --rm dev bunx lefthook install`. Run the full checks by hand with:

```bash
docker compose run --rm dev bun run verify
```

## Deployment

release-please opens the release pull request; merging it runs `release.yml`, which builds the extension and submits it to the Chrome Web Store through the `chrome-web-store` action of deploy-actions. The store does not accept a lower version, so a rollback is a revert on `main` released as the next version.

## Privacy

FontMapper sends nothing to the developer or any third party: no servers, analytics, telemetry or accounts. Mappings are saved in `chrome.storage.sync`, so Chrome Sync carries them to your other signed-in browsers; the cached font list stays on this device. Details in [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
