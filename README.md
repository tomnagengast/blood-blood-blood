# Blood Blood Blood

Blood language support for VS Code, written in Blood, for those who love Blood.

The Markdown highlighter runs Blood compiled to WebAssembly. A JavaScript adapter connects VS Code to the Blood compiler and its language server.

Open a folder containing a Blood project and edit a `.blood` file. The extension uses Blood’s official TextMate grammar and editing rules for syntax highlighting, indentation, comments and bracket pairs.

## Compiler support

In a trusted workspace, opening a Blood file starts `blood lsp --stdio` for its folder. Try F12 on a function call, hover over a name, search the outline or workspace symbols, or edit a name to see compiler diagnostics before saving. These features depend on the installed compiler. This extension does not provide a debugger.

Install [Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.28) on the machine hosting the workspace. The extension checks `vscode-blood.compilerPath`, then `BLOOD_COMPILER`, the standard installation under `~/.blood/bin`, and PATH. Use **Blood: Restart Language Server** after updating the compiler.

If LegacyCodeHQ Blood is enabled, it retains control of compiler features by default. To try this extension’s native integration, disable LegacyCodeHQ for the workspace and reload. Set `vscode-blood.compilerFeatures` to `off` for syntax and preview support alone.

## Project tools

- Type `std.text.` or a project namespace followed by a dot. Suggestions show public names, signatures and documentation from `blood map`. These are namespace completions, without type inference for local variables.
- Place the cursor on a symbol and run **Blood: Find Direct Callers**. Pick a caller to open its declaration. The compiler resolves names through `blood show --callers`.
- Run **Blood: Check Project**, **Lint Project**, **Build Project** or **Run Project** from the Command Palette. Click a lint finding in Problems to open its source line. Tasks run in the active editor’s workspace folder. Save edits first since CLI commands read files from disk.

## Test Explorer

Open the folder containing `package.blood` or `workspace.blood`. The Testing view groups saved tests by source file using `blood test --list --json`. Run the whole project, a file or one test from its gutter icon. Save changes before running. Discovery refreshes on save, and **Test: Refresh Tests** picks up external changes.

The extension reports failures and compiler output in Test Results. Click an assertion location to jump to the failing line. Cancel a running selection from the Testing toolbar.

## Markdown preview

Install the VSIX with **Extensions: Install from VSIX**. In a Remote SSH window, install it on the SSH host. Open a Markdown file containing a fenced block labeled `blood` and run **Markdown: Open Preview**.

```blood
pub fn square(n: i64) -> i64 {
    // Keep the result in the same type.
    n * n
}
```

The extension runs [Blood’s syntax lexer](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/syntax) as bundled WebAssembly. It uses VS Code’s Markdown token colors. It needs no compiler at runtime. Other languages keep their existing highlighters.

## Optional document styling

Enable `"vscode-blood.documentStyle": true` in user or workspace settings and reopen the preview. This applies to all Markdown documents in that scope. It sets 16px body text, 1.5 line spacing, 85% code in SF Mono with system fallbacks, neutral inline code, muted quotes and striped tables. The default is off.

## Build from source

Use Node.js 22 or newer, Git, [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), Clang 23 and wasm-ld on PATH. On macOS with Homebrew, install LLVM and LLD and add their bin directories to PATH.

```sh
npm ci
npm run package
```

The build fetches the pinned Blood source into `.build/blood`, checks and compiles the lexer, runs the Markdown rendering test and produces a VSIX. Blood’s MIT license and upstream notices are bundled in the package.
