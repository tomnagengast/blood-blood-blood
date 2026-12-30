const vscode = require('vscode')
const { query } = require('./compiler.cjs')

const kinds = vscode.CompletionItemKind
const symbolKinds = new Map([
  ['fn', kinds.Function], ['const', kinds.Constant], ['enum', kinds.Enum],
  ['struct', kinds.Struct], ['trait', kinds.Interface], ['refined', kinds.TypeParameter],
])

async function complete(document, position, token, compiler, folder) {
  const before = document.lineAt(position.line).text.slice(0, position.character)
  const match = before.match(/\b([A-Za-z_]\w*(?:\.\w+)*)\.\w*$/)
  if (!match || before.includes('//')) return
  const prefix = match[1] + '.'
  const abort = new AbortController()
  const listener = token.onCancellationRequested(() => abort.abort())
  try {
    const symbols = await query(compiler, folder.uri.fsPath, ['map', '--all', prefix + '*'], abort.signal)
    const items = new Map()
    for (const symbol of symbols) {
      if (!symbol.name.startsWith(prefix) || !symbol.sig?.startsWith('pub ')) continue
      const suffix = symbol.name.slice(prefix.length)
      const [name, child] = suffix.split('.')
      if (child && items.has(name)) continue
      const kind = child ? kinds.Module : symbolKinds.get(symbol.kind) ?? kinds.Class
      const item = new vscode.CompletionItem(name, kind)
      item.detail = child ? prefix + name : symbol.sig
      if (!child && symbol.doc) item.documentation = symbol.doc
      items.set(name, item)
    }
    return [...items.values()]
  } catch (error) {
    if (!token.isCancellationRequested) console.warn('Blood completion:', error.message)
  } finally {
    listener.dispose()
  }
}

async function callers(folder, compiler) {
  const editor = vscode.window.activeTextEditor
  const position = editor?.selection.active
  const range = editor?.document.languageId === 'blood' && editor.document.getWordRangeAtPosition(position, /[A-Za-z_]\w*(?:\.\w+)*/)
  const name = range ? editor.document.getText(range) : await vscode.window.showInputBox({
    prompt: 'Blood symbol', placeHolder: 'sample.square',
  })
  if (!name || !/^[A-Za-z_]\w*(?:\.\w+)*$/.test(name)) return
  const report = await query(compiler, folder.uri.fsPath, ['show', '--callers', name])
  if (!report.callers.length) return vscode.window.showInformationMessage('No direct callers of ' + report.target)
  const pick = await vscode.window.showQuickPick(report.callers.map(caller => ({
    label: caller.name, description: caller.file + ':' + caller.line, caller,
  })), { title: 'Direct callers of ' + report.target, matchOnDescription: true })
  if (!pick) return
  const target = vscode.Uri.joinPath(folder.uri, pick.caller.file)
  const start = new vscode.Position(pick.caller.line - 1, 0)
  await vscode.window.showTextDocument(target, { selection: new vscode.Range(start, start) })
}

exports.register = function register(context, enabled, compilerPath) {
  const { workspace, window, commands } = vscode
  function project() {
    const uri = window.activeTextEditor?.document.uri
    return uri && workspace.getWorkspaceFolder(uri)
  }

  context.subscriptions.push(vscode.languages.registerCompletionItemProvider(
    { language: 'blood', scheme: 'file' }, {
      provideCompletionItems(document, position, token) {
        const folder = workspace.getWorkspaceFolder(document.uri)
        if (folder && enabled()) return complete(document, position, token, compilerPath(), folder)
      },
    }, '.'))

  for (const verb of ['check', 'lint', 'build', 'run', 'callers']) {
    context.subscriptions.push(commands.registerCommand('vscode-blood.' + verb, async () => {
      if (!enabled()) return window.showInformationMessage('Blood compiler features are disabled in this workspace.')
      const folder = project() ?? (workspace.workspaceFolders?.length === 1
        ? workspace.workspaceFolders[0] : await window.showWorkspaceFolderPick())
      if (!folder || folder.uri.scheme !== 'file') return
      if (verb === 'callers') {
        try {
          return await callers(folder, compilerPath())
        } catch (error) {
          return window.showErrorMessage('Blood: ' + error.message)
        }
      }
      const args = verb === 'lint' ? ['lint', '--no-color'] : [verb]
      const process = new vscode.ProcessExecution(compilerPath(), args, { cwd: folder.uri.fsPath })
      const task = new vscode.Task({ type: 'blood', verb }, folder, verb, 'Blood', process,
        verb === 'lint' ? ['$blood-lint'] : [])
      if (verb === 'build' || verb === 'check') task.group = vscode.TaskGroup.Build
      await vscode.tasks.executeTask(task)
    }))
  }
}
