# Aurora Glass

A dark theme for Pi Roam with a moving aurora behind translucent panels. Tune the glass until the text is easy to read, or choose **Pure Dark** to keep the glass without the aurora.

<p align="center"><img src="assets/logo.svg" width="88" alt=""></p>

[简体中文](README.zh-CN.md) · [Live preview](https://bestdonger.github.io/pi-roam-aurora-glass/) · [Releases](https://github.com/bestdonger/pi-roam-aurora-glass/releases)

[![Check](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml/badge.svg)](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml) [![MIT](https://img.shields.io/badge/license-MIT-96FFEC)](LICENSE) ![Version](https://img.shields.io/badge/version-1.1.0-A5A1FF) ![Pi Roam](https://img.shields.io/badge/Pi_Roam-1.10–1.11-83CFFA)

The gallery uses a fictional session in the interactive preview with the actual theme renderer and settings panel.

![Aurora moving behind the Pi Roam conversation and sidebar](assets/previews/aurora.gif)

## Install

Aurora Glass targets Pi Roam `^1.10.0` and applies to the owner's web interface. Other users keep their own appearance.

**Upgrading from `local.aurora-glass`?** Note your current settings and disable the old plugin in **Plugins** first. The public plugin uses `bestdonger.aurora-glass`. Keep only one copy enabled so the styles and shortcuts don't overlap. If the public plugin has no saved settings yet, it imports the old preferences from the same browser profile and Pi Roam origin. It leaves the original settings intact.

**Git**

Run this command on the machine running Pi Roam, or paste the `git:` source into **Plugins → Add plugin**.

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.1.0
```

**npm (publication pending)**

Once version 1.1.0 is published, you can use this command instead of the Git install.

```sh
pi-roam plugin install npm:pi-roam-aurora-glass@1.1.0
```

## Try it

Open the command palette with **⌘K** or **Ctrl+K**, search for `Aurora Glass`, and choose **Aurora Glass settings**. The panel supports English and Simplified Chinese. Changes appear immediately and save automatically. Press **Esc** to close the panel.

Press **⌘⇧G** or **Ctrl+Shift+G** to switch between Aurora Glass and Pi Roam's own appearance. Turn the theme off before changing Pi Roam's color scheme. To remove the plugin, open **Plugins**.

![Pi Roam with the theme off and on](assets/screenshots/compare.webp)

## Adjust the glass

| Setting | Default | What to try |
| --- | --- | --- |
| Background | Aurora | Choose Pure Dark to skip the background canvas. |
| Accent | `#96FFEC` | Pick one of five colors or enter `#RRGGBB`. Invalid or overly dark colors leave the last valid accent in place. |
| Panel depth | 28% | Raise it to darken the sidebar and main panel. |
| Blur | 22px | Lower it for sharper detail behind the glass. Set it to zero to remove blur. |
| Aurora brightness | 72% | Lower it if bright bands distract you while reading. |
| Motion | On, Normal speed | Pause the sky independently of interface transitions. |
| Rendering | Auto | Auto blurs the sidebar, composer and overlays. High quality adds navigation blur. Eco removes blur, pauses the sky and shortens transitions. |

The aurora pauses when the tab is hidden or your system requests reduced motion. Resetting to defaults also turns the theme back on.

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
| **Forest** | **Pure Dark** |
| ![Forest](assets/screenshots/Forest.webp) | ![Pure Dark](assets/screenshots/Pure-Dark.webp) |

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
