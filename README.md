# Blood Blood Blood

Blood language support for VS Code, written in Blood, for those who love Blood.

Open a `.blood` or `.🩸` file. Type `std.text.` to explore the standard library, press **F12** to jump to a definition, or run a test from the gutter. The editor integration, incremental Tree-sitter parser, Markdown highlighter and optional AI tools all run as native Blood code.

![VS Code follows bpm from main.blood to tempo.🩸, runs three tests, inspects local variables and prints 120 BPM](docs/tap-tempo.gif)

## Get started

1. Install [Blood 0.0.28 or newer](https://github.com/anomalyco/blood/releases) on the machine running the workspace. Check it with `blood --version`.
2. Install **Blood Blood Blood** (`tomnagengast.blood-blood-blood`) in VS Code 1.105 or newer. With Remote SSH, install the extension and compiler on the remote host.
3. Open the folder containing `package.blood` or `workspace.blood`. Trust the folder if you know its contents. The **Blood** sidebar shows the compiler version, diagnostics, tasks and dependencies for each folder.

Version 0.3.5 is an alpha for **Apple Silicon on macOS 15+** and **Linux x64 or ARM64 with glibc 2.34+ and libatomic**. Syntax coloring, snippets and Markdown highlighting work without the compiler, including in Restricted Mode. VS Code highlights `package.lock` with the same Blood syntax as `package.blood`.

## Try Tap Tempo

Run **Blood: Open Tap Tempo Sample…** and choose a parent folder. VS Code copies [the bundled sample](https://github.com/tomnagengast/blood-blood-blood/tree/main/examples/tempo) into a new `tempo` folder and opens it in a new window.

1. In `src/main.blood`, press **F12** on `bpm` to open `src/tempo.🩸`.
2. Open **Testing** and run all three tests. Set a breakpoint on line 6 and press **F5** to inspect 16 taps over 8 seconds.
3. Use **Blood: Run Project** to print `120 BPM`.

For the guided version, open **Help → Welcome** and choose **Get started with Blood**. To start from scratch, use **Blood: Create Project…** and choose an application, library or workspace.

## Edit and navigate

The compiler's language server checks unsaved changes and supplies hover information, definitions and the outline. The extension indexes each workspace folder and uses Blood's [Tree-sitter runtime](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/tree_sitter) to update the syntax tree as you type.

- Explore signatures, member completions, inlay hints, semantic colors and quick fixes for misspelled names.
- Find references, implementations and type definitions. Use **Show Call Hierarchy** to follow calls in either direction. **Blood: Find Direct Callers** queries the compiler about saved code.
- Use **Expand Selection**, fold a block, or run **Blood: Inspect Syntax at Cursor** to select a node from the current parse tree.
- Press **F2** to rename a symbol across files. Review the edit preview for ambiguous names or complex receiver types. The alpha index can miss references.

## Run, test and debug

Save your changes before running compiler commands. Choose **Project Tasks** in the Blood sidebar or **Tasks: Run Task** to check, lint, build, run, test, benchmark or profile a project. Click a lint finding in Problems to jump to its source.

The **Testing** view groups tests by file. Run a single test, a file or the project. Enable continuous runs to rerun the selection on save. Turn on `blood-blood-blood.affectedTestsOnSave` to narrow each run to tests that reach the saved files. Saving a manifest reruns the whole selection. For a one-time run, use **Blood: Run Tests Reaching Active File**.

Use the test profile picker to run a seed or range (`0:128`), fuzz tape tests for a fixed budget (`5s`), replay a failure token or trace a test. Test Results shows original and reduced inputs, the full replay token and fuzz coverage when available. Open a failed assertion to compare expected and actual values. **Update Expectation…** confirms the saved `std.test.expect` target before writing and reruns the test.

Use **Blood: Save or Compare Benchmarks…** to save a named baseline in `.blood/bench`. Select the baseline again to compare the latest run with a fresh measurement. The report shows median times, percentage changes, 95th percentiles and compiler regression warnings.

Set a breakpoint and press **F5** or run **Blood: Debug Project**. The extension builds with debug symbols and looks for `lldb-dap` through Xcode or PATH. It can also use [CodeLLDB](https://marketplace.visualstudio.com/items?itemName=vadimcn.vscode-lldb). A `blood` launch configuration accepts `entry`, `args`, `cwd`, `env` and `stopOnEntry`.

## Explore the toolchain

| Run this Blood command | What you get |
| --- | --- |
| **Browse Blood Packages** | Search the installed catalog and preview manifest and lockfile changes. When a dependency needs additional permissions, review its capabilities, callbacks and compiler-provided grants. |
| **Browse Local Guides** | Open the installed compiler's guides, including ownership, effects, testing and upgrades. |
| **Show Dependency Graph** | Inspect a local SVG with cycles outlined in red. See direct and indirect dependents, caller counts and cyclomatic complexity. Expand the Mermaid source to copy it. |
| **Check for Compiler Updates** | Ask the installed compiler to check for a release. Open the release notes or the local upgrade guide. Installation remains manual. |
| **Preview Compiler Rewrite** | Pick a pass or migrate from an earlier release. Review the read-only diff and confirm the edit in a clean Git checkout. Blood rechecks the preview and runs a project check after applying it. |
| **Pin Project Toolchain** | Choose a compatible installed toolchain and confirm the manifest edit. |

## Use Blood tools in chat

Run **Blood: Manage AI Tools for This Workspace** in a trusted project and choose **Enable**. Approve the Blood MCP server in your chat client when prompted. Try asking “Which tests reach `tempo.bpm`, and who calls it?”

The eight [MCP tools](assistant/README.md) query saved files, compiler diagnostics, symbols, callers, tests, module dependencies, guides and packages. Clients can also use the change-impact and triage prompts, guide resources and the `blood-workspace` skill. The test tool lists relevant tests without executing them.

AI access starts off. The local server runs fixed compiler queries. Your chat client may share returned paths, signatures and code excerpts with its model provider. Use the same command to disable access for the workspace.

## Preview Markdown

Label a fenced code block `blood` or `🩸` and run **Markdown: Open Preview**. Blood's [syntax lexer](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/syntax) highlights the block with the preview's token colors. Other languages keep their existing highlighters.

Enable `blood-blood-blood.documentStyle` and reopen the preview for 16px body text, 1.5 line spacing, 85% code in SF Mono with system fallbacks, neutral inline code and striped tables. This optional style applies to all Markdown previews in its scope.

![Three passing tests in tempo.🩸 beside the highlighted Markdown preview of the sample README](docs/tempo.png)

## Troubleshooting

- **Blood: Show Project Status** reports the compiler, workspace host, language server, index and AI status. Use **Blood: Show Output** for details.
- Set `blood-blood-blood.compilerPath` to an absolute path on the workspace host. Otherwise the extension tries `BLOOD_COMPILER`, `~/.blood/bin/blood` and then PATH. Run **Blood: Restart Language Server** after upgrading.
- `blood-blood-blood.compilerFeatures` defaults to `auto`, which leaves compiler features to LegacyCodeHQ Blood when it is enabled. Disable that extension and reload to switch, or choose `on` to run this integration explicitly. Choose `off` for grammar, snippets and Markdown alone.
- If the debugger is missing, point `blood-blood-blood.lldbDapPath` to its executable on the workspace host. On Linux, use LLDB 23 for local variables and watches. LLDB 19 can stop at breakpoints but may leave Locals empty.

See the [release notes](CHANGELOG.md) and [build instructions](CONTRIBUTING.md). Report problems with the platform, Blood version and a minimal example in [GitHub Issues](https://github.com/tomnagengast/blood-blood-blood/issues).
