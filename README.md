# Blood for Markdown

`tomnagengast.vscode-blood` highlights Blood examples in VS Code’s built-in Markdown preview. It works alongside LegacyCodeHQ’s Blood extension. Your existing language server, debugger, editor grammar and test tools stay in charge of `.blood` files.

## Try it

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
