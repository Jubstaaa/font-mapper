# FontMapper

**Replace any website's fonts with the fonts installed on your computer — per domain, instantly.**

System fonts, downloaded fonts, anything — FontMapper reads them directly via Chrome's Local Font Access API and lets you assign any of them as a replacement on any site.

<img src="public/icon-128.png" width="96" height="96" alt="FontMapper" />

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/gfdmhpidmomcbghfoejkcpjdklbdcdnn?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white&color=4285F4)](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn)
[![License](https://img.shields.io/badge/license-MIT-4285F4)](LICENSE)
[![Stars](https://img.shields.io/github/stars/Jubstaaa/font-mapper?color=4285F4)](https://github.com/Jubstaaa/font-mapper/stargazers)
[![Add to Chrome — it's free](https://img.shields.io/badge/Add%20to%20Chrome-it's%20free-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn)

<img src="store/screenshot-1280x800.png" alt="FontMapper hero" />

FontMapper is a Chrome extension that lets you change website fonts using the fonts already installed on your computer. Open the popup on any page, see every font family the site is using, swap each one for any font on your machine, and FontMapper remembers your choices — per domain, applied automatically on every visit.

Built for people who care about typography, accessibility, or just don't like how a particular site renders its body text.

## Features

- **Per-domain mapping** — different replacements for different sites, applied automatically
- **Cross-device sync** — mappings follow your Chrome profile to every device signed in to the same Google account, no export/import needed
- **Searchable font picker** — type to filter through every font on your machine; each option previews in its own typeface
- **Per-mapping typography** — tweak scale, bold/italic, line-height, letter-spacing, word-spacing, and text color for each remapped family
- **Hover to identify** — hover any detected font in the popup and every element using it gets highlighted on the page
- **Instant preview** — changes apply in real time, no reload
- **One-click reset** — wipe all mappings for a site
- **Zero data collection** — no FontMapper servers, no analytics, no accounts; mappings ride Chrome's encrypted profile sync

<p align="center">
  <img src="store/screenshot-popup-1280x800.jpg" alt="FontMapper popup detecting fonts on a GitHub PR page, with per-mapping scale and bold/italic toggles" width="900" />
</p>

<p align="center">
  <img src="store/screenshot-options-1280x800.jpg" alt="FontMapper options page with local font cache and backup &amp; restore controls" width="900" />
</p>

## Getting started

### From the Chrome Web Store

[**Install FontMapper from the Chrome Web Store →**](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn)

One click, no setup. Works on any Chromium-based browser (Chrome, Edge, Brave, Arc).

### From source

```bash
git clone git@github.com:Jubstaaa/font-mapper.git
cd font-mapper
bun install
bun run build
```

Then in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder

## How it works

FontMapper walks every element on the page, reads its computed `font-family` chain, and applies an inline override on each element whose chain references a mapped family:

```js
el.style.setProperty('font-family', '"Product Sans"', 'important')
```

This intercepts named families (Arial, Sohne), generic keywords (`sans-serif`, `serif`, `monospace`), and system aliases (`-apple-system`, `system-ui`) — anywhere a page's font stack falls back, your mapping wins. A `MutationObserver` keeps it up to date as the page injects new content.

Per-domain preferences are persisted via `chrome.storage.sync`, one item per site (`fontMapperHost:<hostname>`), so they follow your Chrome profile across devices. Chrome caps one sync item at 8 KB; if a single site's mappings exceed it, that site alone is kept in `chrome.storage.local` on this device (a warning is logged) and the rest keep syncing. There are no FontMapper servers — Google's encrypted profile sync is the only network path.

## Development

```bash
bun install
bun run dev           # Vite dev server + HMR (dist/ auto-rebuilds)
bun run build         # Production build → dist/
bun run typecheck     # tsc -b --noEmit (TypeScript 7)
bun run lint          # ESLint
bun run format        # Prettier (format:check in CI)
bun run test          # Vitest
bun run audit         # bun audit --audit-level=high
```

CI runs audit, format check, lint, typecheck, tests and build on every pull request.

`typescript` is aliased to `@typescript/typescript6` because typescript-eslint still needs the
TypeScript 6 compiler API; `tsc` itself comes from `@typescript/native` (TypeScript 7).

### Tech stack

| Layer        | Tools                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| Build        | Vite, [@crxjs/vite-plugin](https://crxjs.dev), Bun                                                         |
| UI           | React 19, TypeScript, Tailwind CSS v4                                                                      |
| Components   | shadcn/ui (new-york), Radix UI, cmdk, lucide-react                                                         |
| Browser APIs | Local Font Access, `chrome.storage.sync/local`, `chrome.action`, `chrome.tabs`, MV3 service worker + ports |

### Project structure

Flat per-feature folders, one per extension surface. Code lives next to its only consumer; `lib/` holds what more than one surface shares. Each `*.test.ts` sits next to the file it covers.

```
src/
├── background/                       MV3 service worker
│   ├── background.ts                 Entry — wires the two register fns
│   ├── badge.ts                      Per-tab mapping count badge
│   └── lifecycle.ts                  onInstalled / onStartup / migration trigger
├── content/                          Injected into every page (document_start)
│   ├── content.ts                    Entry — init + IPC + lifecycle listeners
│   ├── font-chain.ts                 Pure parsers: parseFontFamilyChain (postcss-value-parser), matchChain
│   ├── style-overrides.ts            Pure: which inline declarations a mapping produces
│   ├── element-override.ts           Apply / restore inline style per element + state
│   ├── used-fonts.ts                 collectUsedFonts + element index for highlighting
│   ├── highlight.ts                  Hover-highlight CSS injection
│   └── observers.ts                  MutationObserver + debounced resize
├── popup/                            Browser action UI
│   ├── main.tsx                      Popup React entry
│   ├── popup.tsx                     JSX wiring
│   ├── popup.hooks.ts                usePopupController composes the hooks below
│   ├── use-popup-session.ts          Active tab, cached fonts, used fonts, saved mappings
│   ├── use-mapping-editor.ts         Edit handlers, debounced persist, apply to tab
│   ├── use-highlight-port.ts         Hover-highlight port to the content script
│   ├── mapping-edits.ts              Pure helpers: font index, target change, source list
│   ├── font-mapping-row.tsx          One mapping row (source → target + controls)
│   ├── advanced-section.tsx          Collapsible line / letter / word / colour controls
│   ├── labeled-slider.tsx            Reused by Scale + Line + Letter + Word
│   ├── use-debounced-commit.ts       Draft value + debounced commit (use-debounce)
│   ├── advanced-color.tsx            Native color picker with reset
│   ├── style-toggles.tsx             Bold + Italic toggles
│   ├── mapping-warning.tsx           Orphan / missing-target banner
│   ├── mapping-warning-state.ts      Which warning a row shows
│   └── font-combobox.tsx             Searchable combobox (cmdk + Radix Popover)
├── options/                          Settings page (Local Font Access + backup)
│   ├── main.tsx                      Options React entry
│   ├── options.tsx                   Page layout
│   ├── font-access-card.tsx          One panel per font-access status
│   ├── backup-card.tsx               Export, import and clear mappings
│   └── options.hooks.ts              useFontAccess + useBackupActions
├── lib/                              Shared by more than one surface
│   ├── chrome-storage.ts             Per-site CRUD over chrome.storage.sync (per-site local fallback)
│   ├── chrome-storage.types.ts       Stored data shapes
│   ├── chrome-storage-migration.ts   One-shot migration from the single-key store to per-site keys
│   ├── chrome-fonts.ts               Local Font Access enumeration + variant picking
│   ├── chrome-messaging.ts           Type-safe popup ↔ content messages
│   ├── ignore-error.ts               logIgnored: logs errors that are deliberately not handled
│   ├── font-family.ts                CSS font-family quoting + keyword sets
│   ├── page-host.ts                  Hostname of an http(s) tab URL
│   └── utils.ts                      shadcn cn helper
├── components/ui/                    shadcn primitives (slider, popover, tooltip, …)
├── test/setup.ts                     Vitest setup (fake chrome.* APIs)
└── index.css                         Tailwind + design tokens

public/                               Manifest icons (16/32/48/128)
store/                                Chrome Web Store assets (icon, screenshots)
scripts/                              Release tooling: Chrome Web Store upload + publish (run by release.yml)
```

## Privacy

FontMapper sends nothing to the developer or any third party: no servers, no analytics, no telemetry, no accounts. Your mappings are saved in `chrome.storage.sync`, so Chrome Sync carries them to your other signed-in Chrome browsers; the cached list of installed fonts stays in `chrome.storage.local` on this device. Details in [PRIVACY.md](PRIVACY.md). The full source is in this repo.

## Support

If FontMapper made your day a little better, [**leave a review on the Chrome Web Store**](https://chromewebstore.google.com/detail/gfdmhpidmomcbghfoejkcpjdklbdcdnn) or ⭐ this repo. It really helps.

## License

MIT
