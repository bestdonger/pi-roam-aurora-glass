# Changelog

## [1.1.0]

Install Aurora Glass from Git. Publication of `pi-roam-aurora-glass` on npm is pending. The public plugin ID is `bestdonger.aurora-glass`.

### Added

- English and Simplified Chinese labels for the settings panel and command palette.
- An [interactive preview](https://bestdonger.github.io/pi-roam-aurora-glass/) and a [gallery](README.md#gallery) covering all six backgrounds.

### Changed

- The default panel depth is now 28%, down from 48%. Blur defaults to 22px and aurora brightness to 72% in Auto mode.

### Migrating from the local plugin

Note your preferences and disable `local.aurora-glass` before [installing the public version](README.md#install). If the public plugin has no saved preferences, it copies the old settings from the same browser profile and origin without deleting them. Running both copies can cause conflicting styles and shortcuts.

[1.1.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.1.0
