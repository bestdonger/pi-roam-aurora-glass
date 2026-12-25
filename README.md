# Aurora Glass

Aurora Glass adds translucent panels and an optionally animated aurora to Pi Roam in light and dark modes. Choose **Pure** to keep the glass without the aurora.

<p align="center"><img src="assets/logo.svg" width="88" alt=""></p>

[简体中文](README.zh-CN.md) · [Live preview](https://bestdonger.github.io/pi-roam-aurora-glass/) · [Releases](https://github.com/bestdonger/pi-roam-aurora-glass/releases)

[![Check](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml/badge.svg)](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml) [![MIT](https://img.shields.io/badge/license-MIT-96FFEC)](LICENSE) ![Version](https://img.shields.io/badge/version-1.4.1-A5A1FF) ![Pi Roam](https://img.shields.io/badge/Pi_Roam-1.10–1.11-83CFFA)

The live preview and gallery show dark mode with a fictional session.

![Aurora moving behind the Pi Roam conversation and sidebar](assets/previews/aurora.gif)

## Install

Aurora Glass targets Pi Roam `^1.10.0` and applies to the owner's web interface. Other users keep their own appearance.

**Upgrading from `local.aurora-glass`?** Note your current settings and disable the old plugin in **Plugins** first. The public plugin uses `bestdonger.aurora-glass`. Keep only one copy enabled so the styles and shortcuts don't overlap. If the public plugin has no saved settings yet, it imports the old preferences from the same browser profile and Pi Roam origin. It leaves the original settings intact.

If another source provides `bestdonger.aurora-glass`, remove that source in **Plugins** first. Keep the saved data. Then run this command on the machine running Pi Roam.

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.4.1
```

**Migration and rollback**

On first use, Aurora Glass imports your previous appearance into Dark and starts Light with its own defaults. It saves changes to `bestdonger.aurora-glass.appearance.v2` and keeps `bestdonger.aurora-glass.appearance` intact.

Aurora Glass validates the two profiles independently. If the saved data is unreadable, it leaves it untouched at startup and backs it up before saving your first edit. If backup or saving fails, the panel indicates that changes apply only to the current page. Tabs on the same origin merge edits by field. The last save wins for the same field.

To return to the dark-only v1.1.0 release, remove the current source and run the following command on the machine running Pi Roam. This release reads your pre-upgrade settings and ignores changes made in the new version.

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.1.0
```

## Try it

In Pi Roam, open **Preferences → Appearance → Theme** and choose **Light**, **Dark** or **System**. With System selected, Aurora Glass switches profiles as soon as your system appearance changes.

Open the command palette with **⌘K** or **Ctrl+K**, search for `Aurora Glass`, and choose **Aurora Glass settings**. The panel supports English and Simplified Chinese. Changes appear immediately and save automatically. Press **Esc** to close the panel.

Press **⌘⇧G** or **Ctrl+Shift+G** to switch between Aurora Glass and Pi Roam's own appearance. Toggling the plugin keeps your Pi Roam theme preference.

Drag anywhere along either edge of the chat column to resize messages and the composer together. Double-click an edge to reset. You can also Tab to an edge, use the arrow keys to resize and press Enter to reset. Sessions on the same site and browser profile share the width. Below 688px the column fits the available space automatically.

![Pi Roam with the theme off and on](assets/screenshots/compare.webp)

## Adjust the glass

The panel edits the active appearance. Light and Dark save the following settings separately. Reset restores defaults for the active appearance only.

In Light, Aurora blends jade and lavender, Midnight fades from indigo to silver, Nebula mixes rose and apricot, Glacier uses diagonal ice-blue highlights, and Forest pairs sage with golden light. Pure stays white. Lowering brightness dims the bands while keeping the backdrop.

On upgrade, the old Light default `#007F73` follows the background, even if you picked that exact value yourself. Select it again to pin it. Other custom colors stay fixed.

| Setting | What to try |
| --- | --- |
| Background | All six presets support both modes. Pure skips the aurora canvas and uses a light or dark background. |
| Accent | In Light, the accent follows the background. Pick a color or enter `#RRGGBB` to keep it across backgrounds. Dark keeps its `#96FFEC` default. |
| Panel depth | Raise it to let less of the background show through the panels. |
| Blur | Lower it for sharper detail behind the glass. Set it to zero to remove blur. |
| Aurora brightness | Lower it if bright bands distract you while reading. |

Both modes share motion and rendering settings. New profiles use Auto with a static background and transitions off. You can enable animation and adjust its speed. Auto blurs the sidebar, composer and overlays. High quality adds navigation blur. Eco removes blur and pauses the aurora. The animation also pauses when the tab is hidden or your system requests reduced motion.

Theme changes take 250 ms with Normal transitions and 150 ms with Gentle. Eco, disabled transitions and the system reduced motion setting switch themes immediately.

<details>
<summary>Watch the settings change in real time</summary>

![Previewing appearance changes in the settings panel](assets/previews/settings.gif)

</details>

## Gallery

| Aurora | Midnight |
| --- | --- |
| ![Aurora](assets/screenshots/Aurora.webp) | ![Midnight](assets/screenshots/Midnight.webp) |
| **Nebula** | **Glacier** |
| ![Nebula](assets/screenshots/Nebula.webp) | ![Glacier](assets/screenshots/Glacier.webp) |
| **Forest** | **Pure** |
| ![Forest](assets/screenshots/Forest.webp) | ![Pure](assets/screenshots/Pure-Dark.webp) |

<details>
<summary>Accent colors, settings, tool output and a narrow window</summary>

![Accent color options](assets/screenshots/accents.webp)
![Settings panel](assets/screenshots/settings.webp)
![Tool output in a conversation](assets/screenshots/tools.webp)
![Pi Roam in a narrow window](assets/screenshots/narrow.webp)

</details>

## Privacy and scope

Aurora Glass draws the background in your browser and stores preferences in `localStorage`. Tabs for the same Pi Roam origin in one browser profile share settings. If the browser blocks saving, changes last only on the current page. The plugin sends no analytics and uses no remote wallpaper service.

Terminal contents, embedded sites, standalone previews and native window controls keep their own styles. Pi Roam UI updates can affect the theme. If a layout breaks, toggle the theme off to compare and [report the issue](https://github.com/bestdonger/pi-roam-aurora-glass/issues/new/choose) with a redacted screenshot.

## Development

Run these commands in a checkout of the repository.

```sh
npm ci
npm run check
npx playwright install chromium
npm test
npm run build
```

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
