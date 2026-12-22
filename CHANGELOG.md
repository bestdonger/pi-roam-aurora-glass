# Changelog

## [1.2.0]

- Follow Pi Roam’s Light, Dark or System theme across all six backgrounds. Pure uses white or black without an aurora.
- Save the background, accent, panel depth, blur and brightness separately for each theme. Existing settings carry over to Dark. Light starts with its own defaults.
- Switch themes in 250 ms with Normal or 150 ms with Gentle. Eco, disabled transitions and reduced motion skip the animation.
- Keep code, avatars and open terminals in sync with theme changes.
- Merge edits across tabs by field. Recover valid settings from damaged profiles and back up unreadable data before saving changes.

## [1.1.0]

Install Aurora Glass from the GitHub release tag. The public plugin ID is `bestdonger.aurora-glass`.

### Added

- English and Simplified Chinese labels for the settings panel and command palette.
- An [interactive preview](https://bestdonger.github.io/pi-roam-aurora-glass/) and a [gallery](README.md#gallery) covering all six backgrounds.

### Changed

- The default panel depth is now 28%, down from 48%. Blur defaults to 22px and aurora brightness to 72% in Auto mode.

### Migrating from the local plugin

Note your preferences and disable `local.aurora-glass` before [installing the public version](README.md#install). If the public plugin has no saved preferences, it copies the old settings from the same browser profile and origin without deleting them. Running both copies can cause conflicting styles and shortcuts.

[1.2.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.2.0
[1.1.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.1.0
