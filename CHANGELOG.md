# Changelog

## [0.11.1](https://github.com/Jubstaaa/font-mapper/compare/v0.11.0...v0.11.1) (2026-12-29)


### Bug Fixes

* **deps:** override domutils to clear advisories ([#156](https://github.com/Jubstaaa/font-mapper/issues/156)) ([64e33a0](https://github.com/Jubstaaa/font-mapper/commit/64e33a0014f1758d6b613d391060edfc6f724ca4))

## [0.11.0](https://github.com/Jubstaaa/font-mapper/compare/v0.10.1...v0.11.0) (2026-12-14)


### Features

* run only on the sites the user allows ([#139](https://github.com/Jubstaaa/font-mapper/issues/139)) ([21cc58c](https://github.com/Jubstaaa/font-mapper/commit/21cc58c1089ca386bc74e045937db928f918984f))


### Bug Fixes

* request site access with the pattern the manifest allows ([#145](https://github.com/Jubstaaa/font-mapper/issues/145)) ([5686374](https://github.com/Jubstaaa/font-mapper/commit/5686374a2082533eceac989171cf56ffb3c83625))

## [0.10.1](https://github.com/Jubstaaa/font-mapper/compare/v0.10.0...v0.10.1) (2026-12-13)


### Bug Fixes

* drop the unused activeTab permission ([#126](https://github.com/Jubstaaa/font-mapper/issues/126)) ([33deaa5](https://github.com/Jubstaaa/font-mapper/commit/33deaa5cc936b1056984051ea2c9b33b1b25f74d))
* retry rate-limited sync writes and fall back per site ([#128](https://github.com/Jubstaaa/font-mapper/issues/128)) ([18023b2](https://github.com/Jubstaaa/font-mapper/commit/18023b2249fe77ec15515dcf1ff9a8ff2656d266))
* save the last popup edit when the popup closes ([#120](https://github.com/Jubstaaa/font-mapper/issues/120)) ([447895e](https://github.com/Jubstaaa/font-mapper/commit/447895ee4720584a1066822d2bb9482368e8455f))
* ship the content script as one bundle with no web-accessible chunks ([#127](https://github.com/Jubstaaa/font-mapper/issues/127)) ([f2a9ef2](https://github.com/Jubstaaa/font-mapper/commit/f2a9ef2b2d6196fdbfcff2fa9c8f402dd010bba2))


### Performance Improvements

* read all computed styles before writing font overrides ([#125](https://github.com/Jubstaaa/font-mapper/issues/125)) ([d7c9412](https://github.com/Jubstaaa/font-mapper/commit/d7c94128d6d12d3db79e4a231a76cc12317a7744))
* read only the changed site from storage for badges and pages ([#123](https://github.com/Jubstaaa/font-mapper/issues/123)) ([10573c5](https://github.com/Jubstaaa/font-mapper/commit/10573c582b3291b2178294ee542ab9760ec7000b))

## [0.10.0](https://github.com/Jubstaaa/font-mapper/compare/v0.9.6...v0.10.0) (2026-12-11)


### Features

* run local development in Docker ([#105](https://github.com/Jubstaaa/font-mapper/issues/105)) ([30b4dbf](https://github.com/Jubstaaa/font-mapper/commit/30b4dbf642d4c942743966328b66df7aad3ff62f))


### Bug Fixes

* migrate a large mapping store instead of losing it on every start ([#116](https://github.com/Jubstaaa/font-mapper/issues/116)) ([9014628](https://github.com/Jubstaaa/font-mapper/commit/9014628ae12848c3c2ee3731bd0432befcd58601))

## [0.9.6](https://github.com/Jubstaaa/font-mapper/compare/v0.9.5...v0.9.6) (2026-12-05)


### Bug Fixes

* **deps:** move cross-spawn past GHSA-w3gc-668g-rf8f ([#88](https://github.com/Jubstaaa/font-mapper/issues/88)) ([c988935](https://github.com/Jubstaaa/font-mapper/commit/c988935ff6cd3dea0c8332a1abe166b26d157b1e))
* **deps:** update cross-spawn to 7.1 for GHSA-ghv9-86vm-4v8m ([#79](https://github.com/Jubstaaa/font-mapper/issues/79)) ([5182b0c](https://github.com/Jubstaaa/font-mapper/commit/5182b0ce4f766b13c7b79ed3d2d12d0b3a7847e1))

## [0.9.5](https://github.com/Jubstaaa/font-mapper/compare/v0.9.4...v0.9.5) (2026-11-29)


### Bug Fixes

* store mappings per site instead of one sync item ([#74](https://github.com/Jubstaaa/font-mapper/issues/74)) ([2713657](https://github.com/Jubstaaa/font-mapper/commit/271365742b0eaf2b783eb46272dbc5ea66524a21))

## [0.9.4](https://github.com/Jubstaaa/font-mapper/compare/v0.9.3...v0.9.4) (2026-11-28)


### Bug Fixes

* **ci:** drop the comments from the workflows ([#53](https://github.com/Jubstaaa/font-mapper/issues/53)) ([7ba16dd](https://github.com/Jubstaaa/font-mapper/commit/7ba16dd1924e6a940136a2575a4eac049b368a0e))
