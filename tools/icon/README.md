# Regenerate the Blood icons

The extension badge and both file icons share three droplet paths in
`src/main.blood`. The badge uses a separate gradient per drop. The file icons
use a single color so the gaps stay clear at 16 pixels on either theme.

From the repository root, use Blood 0.0.28 with the checked-in package lock.

```sh
cd tools/icon
blood pkg fetch --frozen
blood run --release --frozen
```

This standalone workspace uses Blood’s `svg` and `image` packages to render
`icons/blood.png` at 256 × 256 with transparency. It also writes
`icons/blood-dark.svg` for dark backgrounds and `icons/blood-light.svg` for
light backgrounds. Commit all changed assets alongside the generator.
