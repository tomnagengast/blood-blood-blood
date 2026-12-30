# Regenerate the Marketplace icon

[`icons/blood.svg`](../../icons/blood.svg) is the [blood-lang.org favicon](https://blood-lang.org/favicon.svg) from [Blood v0.0.28](https://github.com/anomalyco/blood/blob/v0.0.28/site/public/favicon.svg). Copyright © 2026 Anomaly. Blood's [MIT license](https://github.com/anomalyco/blood/blob/v0.0.28/LICENSE) ships in the extension as `dist/LICENSE`.

VS Code uses the SVG for Blood files in both themes. The Activity Bar applies a monochrome mask, so [`blood-activity.svg`](../../icons/blood-activity.svg) uses the same drop path centered on a transparent canvas.

To render the 256 × 256 Marketplace PNG from the SVG, run these commands from the repository root with Blood 0.0.28.

```sh
cd tools/icon
blood pkg fetch --frozen
blood run --release --frozen
```
