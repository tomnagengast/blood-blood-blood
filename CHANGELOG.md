# Changelog

## 0.3.0

- Load the extension as native Blood on macOS Apple Silicon and Linux x64 and ARM64. Compiler features require Blood 0.0.28 or newer.
- Recognize `.🩸` alongside `.blood`, including projects that mix both extensions. Highlight both `blood` and `🩸` Markdown fences.
- Add incremental Tree-sitter parsing, syntax inspection, selection ranges, folding, semantic colors, signature help, parameter hints, quick fixes, rename, references and call hierarchy.
- Add project creation, local guides, package previews, toolchain pinning, dependency diagrams, compiler rewrite previews and per-folder status.
- Debug with LLDB, run benchmarks and profiles, and jump to compact lint results in Problems.
- Run tests on save, select tests by the active file, fuzz, trace and replay failures in Test Explorer.
- Offer eight opt-in MCP tools, two prompts, guide resources and a Blood workspace skill.

Upgrading from 0.2.0 keeps your settings. Install the build matching the workspace host. Enable AI access separately for each trusted workspace.

## 0.2.0

Added compiler integration, project commands, Test Explorer and highlighted Blood fences in Markdown previews.
