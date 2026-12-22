# Contributing to Aurora Glass

Reports and pull requests are welcome in English or Chinese. 欢迎用中文提交问题和改动。

For a visual bug, toggle Aurora Glass off and back on in the same window. [Open an issue](https://github.com/bestdonger/pi-roam-aurora-glass/issues/new/choose) with the steps, the versions of Pi Roam and Aurora Glass, your browser, and the settings that reproduce the problem. Use sample content in screenshots. For vulnerabilities, follow the [security policy](SECURITY.md).

## Work locally

Use Node.js 26.15.1 and npm to match the CI environment. In a fresh checkout, run the following commands at the repository root.

```sh
npm ci
npm run check
npx playwright install chromium
npm test
npm run build
```

`npm run check` runs TypeScript, Prettier and Pi Roam's plugin checks. `npm test` runs the Node test suite. `npm run build` recreates `dist/` for the preview site. Keep hand-edited files outside `dist/`.

## Check your change

- Keep theme styles scoped to the active theme. Toggle it off and verify that the original Pi Roam colors return.
- For appearance changes, compare Aurora and Pure Dark in wide and narrow windows. Check text contrast, keyboard focus and reduced motion. Use a test instance for behavior that depends on Pi Roam.
- For settings changes, check saved values after a reload and add tests for invalid or missing preferences. Update both languages in `i18n.ts`, [README.md](README.md) and [README.zh-CN.md](README.zh-CN.md) where relevant.

## Open a pull request

Explain what users will notice and how you verified it. Include before and after screenshots for visual changes, using the same viewport and sample conversation. Mention anything you couldn't check. Keep unrelated formatting and generated build output out of the diff.

## Test the distributable

A development checkout with `node_modules` contains another copy of Pi Roam and its built-in plugins. Pi Roam 1.11 can reject that folder as a nested plugin source. To test the actual package in a separate instance, extract the archive to an empty directory outside this repository.

```sh
stage=$(mktemp -d)
archive=$(npm pack --silent --pack-destination "$stage")
tar xzf "$stage/$archive" -C "$stage"
pi-roam start --dir "$stage/instance"
pi-roam plugin install "$stage/package" --dir "$stage/instance"
pi-roam plugin remove "$stage/package" --dir "$stage/instance"
pi-roam stop --dir "$stage/instance"
```

## Release checklist

Update both manifests, the panel version, install examples, preview and changelog. Run the checks above and review `npm pack --dry-run`. Verify installation of the Git tag before publishing a Release. For npm, publish the first version with an authenticated maintainer account. Configure npm trusted publishing for this repository's `publish.yml` workflow and set the GitHub repository variable `NPM_TRUSTED_PUBLISHING` to `true` for subsequent releases. The workflow needs a matching `v` tag and uses OIDC without a stored npm token.
