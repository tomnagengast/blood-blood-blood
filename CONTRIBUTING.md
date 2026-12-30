# Build and verify the extension

Use an Apple Silicon Mac with macOS 15+ or a glibc Linux machine with an ARM64 or x64 CPU. Install Git, patch, Node.js 22+, npm, Clang, LLD and [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28). Linux also needs the development libraries for libatomic. On macOS, install Xcode Command Line Tools and put the LLVM and LLD bin directories on PATH.

```sh
blood --version
npm ci
npm run package
```

The first build fetches [the pinned Blood source](https://github.com/anomalyco/blood/tree/c3b7430d145ebedb7248e0b92a86780d14c8c211) into `.build/blood`. It prepares the parser, checks and lints the workspace, runs Blood tests, builds the native executables and writes one platform-specific VSIX to the repository root. Build on each target architecture. The package includes its own grammar and lexer. Users supply the compiler for project features.

For a shorter edit cycle, use `npm test` for checks and `npm run build` for a local build. Press **F5** in VS Code with an extension development launch configuration, or start a separate window from a shell.

```sh
code --extensionDevelopmentPath="$PWD" "$PWD/examples/tempo"
```

## Find the code

| Package | Responsibility |
| --- | --- |
| `host` | Blood bindings to Node-API, VS Code providers, compiler processes, Test Explorer and debugging |
| `core` | Syntax highlighting, compiler versions, message framing and test arguments |
| `companion` | One editor process per workspace folder, or an MCP server when launched with `--mcp` |
| [`parser`](parser/README.md) | Incremental trees, scanner and grammar regeneration |
| `intelligence` | Symbol index, scopes, navigation, semantic tokens, completions and quick fixes |
| [`assistant`](assistant/README.md) | Compiler queries for chat, guide resources and dependency rendering |

The VS Code entry point is `dist/extension.node`. Blood exports `napi_register_module_v1` directly. Keep Node-API handles scoped to their callback. Store long-lived state on objects held by VS Code or bound callbacks. The compiler uses LSP framing and the editor companion uses newline-delimited JSON-RPC. Convert byte offsets to UTF-16 positions before returning editor locations.

The [icon generator](tools/icon/README.md) is a separate Blood project. npm supplies the packaging tool. The VSIX includes no npm runtime dependencies.

## Check the packaged extension

Install the VSIX matching the workspace host in an isolated profile. Use **Blood: Open Tap Tempo Sample…** to copy the packaged example into a fresh directory. Run **Blood: Show Project Status** and check the project in the Blood sidebar.

- In `src/main.blood`, press F12 on `bpm`. It should open the declaration in `src/tempo.🩸`. Rename it in the preview and check that the call in the other file is included.
- Run all three tests. Change the expected value of the first assertion to `121`, save and rerun. The failure should link to the assertion and show actual `120` versus expected `121`. Restore `120`.
- In a continuous run with `blood-blood-blood.affectedTestsOnSave` enabled, save `src/tempo.🩸` and check that the three tests rerun. Check a manifest save with the same selection.
- Run the project and check for `120 BPM`. With LLDB installed, set a breakpoint in `bpm` and inspect `taps` and `seconds` for `16` and `8`.
- Save a benchmark named `main`, then compare with it. The report should include `tempo.bench_bpm` and both median times.
- In a disposable, clean Git checkout, preview a migration from a previous compiler pin. Confirm it, check the diff and verify that **Check Project** starts in that folder.
- Preview the sample README and inspect its highlighted test block. For a restricted workspace, check the same preview with compiler features disabled.
- When changing the chat integration, opt in on the sample and ask which tests reach `tempo.bpm`. Check the three test names. Disable the integration again.
