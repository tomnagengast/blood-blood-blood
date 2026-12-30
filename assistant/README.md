# Blood tools for chat

The `bloodai` package serves MCP over standard input and output. It uses the installed Blood compiler in the project directory. Save your changes before asking about the current project.

| Ask in chat | Tool |
| --- | --- |
| Which Blood packages support parsing XML? | `blood_packages` |
| How do `needs` and `fails` work in my installed version? | `blood_guide` |
| Find the qualified name of a function. | `blood_symbols` |
| Show its signature and documentation. | `blood_docs` |
| Who calls it directly and transitively? | `blood_callers` |
| Which tests reach it? | `blood_tests` |
| What does the compiler reject? | `blood_diagnostics` |
| Which modules would a change affect, and which functions have the most callers? | `blood_dependencies` |

The `blood_change_impact` prompt takes a qualified symbol name. `blood_triage` asks for a diagnosis and a verification step. Clients can also read 16 guide topics under `blood://guide/` and the `blood-workspace` skill. The beta MCP Skills interface provides the skill metadata and digest.

## Access and limits

Enable the server only in trusted projects with a trusted Blood compiler. Starting a session lists capabilities without inspecting project files. Tool calls run predefined compiler queries. The compiler may update its own cache. Test discovery uses `--list` and diagnostics use `check` and `lint` without fixes.

The server has no network client, file browser or shell tool. A chat client can share the returned code signatures, documentation, paths and diagnostic excerpts with its model provider. Review the client's permissions before enabling it.

Each compiler query has a 20-second deadline and a 16 MiB capture limit. Tool replies are capped at 32 KiB. Symbol search ranks up to 10,000 names. The dependency report analyzes up to 1,000 edges and draws up to 48 nodes and 64 links. Red outlines identify modules in a cycle. The impact table shows up to five project modules with the most dependents. The total counts each dependent once, including indirect dependencies.

The function table includes up to five project functions by caller count and five by cyclomatic complexity, with duplicates shown once. Blood returns up to 1,000 entries per ranking before the extension filters out cached packages and build files. Use `blood_callers` on a function name to see the individual callers.

## Native integration

Launch `bloodai.serve(compiler)` in the workspace directory with Blood 0.0.28 or newer. For an editor preview, pass the output of `blood map --deps --hotspots --json --limit 1000 --frozen` to `bloodai.dependency_diagram` for Markdown or `bloodai.dependency_page` for a scriptless HTML page with a native SVG diagram.
