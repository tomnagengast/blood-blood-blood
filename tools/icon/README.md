# Regenerate the Blood icons

[`icons/blood.svg`](../../icons/blood.svg) uses the exact crimson drop path from the [blood-lang.org favicon](https://blood-lang.org/favicon.svg) in [Blood v0.0.28](https://github.com/anomalyco/blood/blob/v0.0.28/site/public/favicon.svg). Copyright © 2026 Anomaly. Blood's [MIT license](https://github.com/anomalyco/blood/blob/v0.0.28/LICENSE) ships in the extension as `dist/LICENSE`.

The [generator](src/main.blood) centers the drop on a transparent canvas for the Activity Bar and the 256 × 256 Marketplace PNG.

VS Code draws language icons in a left-aligned 16px square. The default Seti theme centers its glyphs in 19.5px. To align their centers, [`blood-file.svg`](../../icons/blood-file.svg) shifts the same drop right by 1.75px. On the 540-unit canvas, the left edge of the viewBox moves from 242 to `242 − 1.75 × 540 / 16 = 182.9375`. Explorer and editor tabs share this icon for both file extensions.

Run these commands from the repository root with Blood 0.0.28.

```sh
cd tools/icon
blood pkg fetch --frozen
blood run --release --frozen
```
