# Changelog

## [1.4.1]

- Resize the chat from anywhere along either edge. A short, tapered indicator follows the pointer and both sides light up as you drag. The handles fade away when you leave and respect reduced motion.
- Keep the preview handles inside the conversation pane.

## [1.4.0]

- Drag either edge of the chat column to resize messages and the composer together. Double-click to reset. The width follows you across sessions in the same browser and adapts when you open another panel.
- Restore the standard chat text size, add a thinking-level indicator and show level descriptions in Chinese when Pi uses Chinese.
- Improve caret visibility in empty WebKit composers.

## [1.3.1]

- Match the standalone title bar to the translucent tab bar in Light and Dark. Shared title rows stay transparent so the glass appears only once.

## [1.3.0]

- Give each Light preset its own palette and composition. The five animated skies have distinct motion and softer glass. Pure stays white. Dark is unchanged.
- Preview Light backgrounds in larger tiles. Let the accent follow the background or pick a color to keep across presets.
- Keep existing custom accents. The previous Light default `#007F73` follows the background on upgrade. Select it again to pin it.
- Improve transcript contrast and skip backdrop blur on the Light chat field in WebKit to mitigate an intermittent line.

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

[1.4.1]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.4.1
[1.4.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.4.0
[1.3.1]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.3.1
[1.3.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.3.0
[1.2.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.2.0
[1.1.0]: https://github.com/bestdonger/pi-roam-aurora-glass/releases/tag/v1.1.0
