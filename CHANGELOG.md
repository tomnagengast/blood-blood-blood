# Changelog

## 0.3.5

VS Code now highlights `package.lock` automatically using the same Blood syntax as `package.blood`. Other `.lock` files keep their existing language mode.

## 0.3.4

Center the Blood drop alongside VS Code’s default Seti file icons in Explorer and editor tabs.

## 0.3.3

Show the single Blood drop on a transparent background in editor tabs, the Explorer and the Marketplace.

## 0.3.2

Settings and commands now use the `blood-blood-blood` prefix. Update custom settings and keybindings to use the new IDs, such as `blood-blood-blood.documentStyle` and `blood-blood-blood.run`.

## 0.3.1

Use the [blood-lang.org](https://blood-lang.org/) icon for the extension and Blood files, and its single drop in the Activity Bar.

## 0.3.0

- Load the extension as native Blood on macOS Apple Silicon and Linux x64 and ARM64. Compiler features require Blood 0.0.28 or newer.
- Recognize `.🩸` alongside `.blood`, including projects that mix both extensions. Highlight both `blood` and `🩸` Markdown fences.
- Add incremental Tree-sitter parsing, syntax inspection, selection ranges, folding, semantic colors, signature help, parameter hints, quick fixes, rename, references and call hierarchy.
- Open the bundled Tap Tempo sample and follow its walkthrough from the first call to a breakpoint.
- Add a Blood sidebar with per-folder status, diagnostics, locked packages and seven configurable VS Code tasks.
- Create projects, read local guides, review package permissions, pin toolchains, check for compiler updates and preview migrations before applying them.
- Explore module dependencies, cycles, impact, caller counts and function complexity in VS Code and chat.
- Debug with LLDB, compare named benchmark runs, profile projects and jump to lint findings in Problems.
- Run affected tests on save, compare assertion values and confirm snapshot updates. Fuzz, trace and replay failures with the full seed and reduced input in Test Explorer.
- Offer eight opt-in MCP tools, two prompts, guide resources and a Blood workspace skill.

Upgrading from 0.2.0 keeps your settings. Install the build matching the workspace host. Enable AI access separately for each trusted workspace.

## 0.2.0

Added compiler integration, project commands, Test Explorer and highlighted Blood fences in Markdown previews.
