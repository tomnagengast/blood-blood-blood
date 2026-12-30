const vscode = require('vscode')
const { execFile } = require('node:child_process')

function query(command, cwd, args, signal) {
  return new Promise((resolve, reject) => {
    execFile(command, ['test', '--json', ...args], {
      cwd, signal, maxBuffer: 32 * 1024 * 1024, windowsHide: true,
    }, (error, stdout, stderr) => {
      // Failed assertions also return a complete report with a nonzero exit code.
      try {
        const report = JSON.parse(stdout)
        if (Array.isArray(report.choices)) return resolve(report)
        if (report.message) return reject(new Error(report.message))
      } catch {}
      reject(new Error(stderr.trim() || stdout.trim() || error?.message || 'Missing Blood test report'))
    })
  })
}

exports.createTests = function createTests(folder, compiler) {
  const controller = vscode.tests.createTestController('blood:' + folder.uri.toString(), 'Blood · ' + folder.name)
  const cwd = folder.uri.fsPath
  let discovery

  async function refresh() {
    discovery?.abort()
    discovery = new AbortController()
    const { signal } = discovery
    try {
      const report = await query(compiler, cwd, ['--list'], signal)
      if (signal.aborted) return
      const files = new Map()
      for (const choice of report.choices) {
        const path = choice.path
        if (!path) continue
        if (!files.has(path)) {
          files.set(path, controller.createTestItem(path, path, vscode.Uri.joinPath(folder.uri, path)))
        }
        const file = files.get(path)
        file.children.add(controller.createTestItem(choice.name, choice.name, file.uri))
      }
      controller.items.replace([...files.values()])
      for (const doc of vscode.workspace.textDocuments) locate(doc)
    } catch (error) {
      if (!signal.aborted) vscode.window.showErrorMessage('Blood test discovery: ' + error.message)
    }
  }

  async function locate(document) {
    if (document.languageId !== 'blood' || vscode.workspace.getWorkspaceFolder(document.uri) !== folder) return
    const file = controller.items.get(vscode.workspace.asRelativePath(document.uri, false).replaceAll('\\', '/'))
    if (!file) return
    const symbols = await vscode.commands.executeCommand('vscode.executeDocumentSymbolProvider', document.uri)
    if (file !== controller.items.get(file.id)) return
    file.children.forEach(test => {
      test.range = symbols?.find(symbol => test.id.endsWith('.' + symbol.name))?.range
    })
  }

  async function execute(request, token) {
    const run = controller.createTestRun(request)
    const selected = new Map()
    function include(test) {
      if (request.exclude?.includes(test)) return
      if (test.children.size) test.children.forEach(include)
      else selected.set(test.id, test)
    }
    if (request.include) request.include.forEach(include)
    else controller.items.forEach(include)

    const abort = new AbortController()
    const cancel = token.onCancellationRequested(() => abort.abort())
    try {
      if (!selected.size || token.isCancellationRequested) return
      selected.forEach(test => run.started(test))
      const args = request.include || request.exclude?.length
        ? ['--exact', ...[...selected.keys()].flatMap(name => ['-k', name])] : []
      const report = await query(compiler, cwd, args, abort.signal)
      const results = new Map(report.choices.map(choice => [choice.name, choice]))
      for (const [name, test] of selected) {
        const choice = results.get(name)
        const result = choice?.observation
        for (const text of [result?.stdout, result?.stderr]) {
          if (text) run.appendOutput(text.replace(/\r?\n/g, '\r\n'), undefined, test)
        }
        if (result?.stop === 'Complete') run.passed(test)
        else if (result?.stop === 'Skipped') run.skipped(test)
        else {
          const detail = result?.detail || choice?.refusal ||
            report.refusals?.find(entry => entry.name === name)?.why || result?.stop || 'No result from Blood'
          const message = new vscode.TestMessage(detail)
          const line = detail.match(/\(([^()]+\.blood):(\d+)\)/)
          if (line) message.location = new vscode.Location(vscode.Uri.joinPath(folder.uri, line[1]),
            new vscode.Position(Number(line[2]) - 1, 0))
          if (result?.stop === 'Failed') run.failed(test, message)
          else run.errored(test, message)
        }
      }
    } catch (error) {
      selected.forEach(test => {
        if (abort.signal.aborted) run.skipped(test)
        else run.errored(test, new vscode.TestMessage(error.message))
      })
    } finally {
      cancel.dispose()
      run.end()
    }
  }

  controller.createRunProfile('Run Blood Tests', vscode.TestRunProfileKind.Run, execute, true)
  controller.refreshHandler = refresh
  controller.resolveHandler = item => item ? undefined : refresh()
  const saved = vscode.workspace.onDidSaveTextDocument(doc => {
    if (doc.languageId === 'blood' && vscode.workspace.getWorkspaceFolder(doc.uri) === folder) return refresh()
  })
  const opened = vscode.workspace.onDidOpenTextDocument(locate)
  return vscode.Disposable.from(saved, opened, controller, { dispose: () => discovery?.abort() })
}
