# Regenerate the Marketplace icon

[`icons/blood.svg`](../../icons/blood.svg) uses the exact crimson drop path from the [blood-lang.org favicon](https://blood-lang.org/favicon.svg) in [Blood v0.0.28](https://github.com/anomalyco/blood/blob/v0.0.28/site/public/favicon.svg). Copyright © 2026 Anomaly. Blood's [MIT license](https://github.com/anomalyco/blood/blob/v0.0.28/LICENSE) ships in the extension as `dist/LICENSE`.

The SVG centers the drop on a transparent canvas. VS Code uses it for Blood files in both themes and as a monochrome mask in the Activity Bar.

To render the 256 × 256 Marketplace PNG from the SVG, run these commands from the repository root with Blood 0.0.28.

```sh
cd tools/icon
blood pkg fetch --frozen
blood run --release --frozen
```
