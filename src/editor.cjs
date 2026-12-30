const vscode = require('vscode')
const { existsSync } = require('node:fs')
const { homedir } = require('node:os')
const { join } = require('node:path')

function compilerPath() {
  const configured = vscode.workspace.getConfiguration('vscode-blood').get('compilerPath')
  const installed = join(homedir(), '.blood', 'bin', process.platform === 'win32' ? 'blood.exe' : 'blood')
  return configured || process.env.BLOOD_COMPILER || (existsSync(installed) ? installed : 'blood')
}

function enabled() {
  const mode = vscode.workspace.getConfiguration('vscode-blood').get('compilerFeatures')
  return vscode.workspace.isTrusted && (mode === 'on' ||
    (mode === 'auto' && !vscode.extensions.getExtension('legacycodehq.blood')))
}

exports.register = function register(context) {
  const { workspace, commands } = vscode
  require('./tools.cjs').register(context, enabled, compilerPath)
  const clients = new Map()
  const suites = new Map()
  const output = vscode.window.createOutputChannel('Blood')

  function discoverProjects() {
    if (!enabled()) return
    for (const folder of workspace.workspaceFolders ?? []) {
      if (folder.uri.scheme !== 'file') continue
      if (['package.blood', 'workspace.blood'].some(name => existsSync(join(folder.uri.fsPath, name)))) {
        suites.set(folder, require('./testing.cjs').createTests(folder, compilerPath()))
      }
    }
  }

  async function open(document) {
    if (document.languageId !== 'blood' || document.uri.scheme !== 'file' || !enabled()) return
    const folder = workspace.getWorkspaceFolder(document.uri)
    if (!folder || clients.has(folder)) return
    const { LanguageClient, TransportKind } = require('vscode-languageclient/node')
    const client = new LanguageClient('blood', 'Blood', {
      command: compilerPath(), args: ['lsp'], transport: TransportKind.stdio,
      options: { cwd: folder.uri.fsPath },
    }, {
      workspaceFolder: folder,
      outputChannel: output,
      documentSelector: [{ language: 'blood', scheme: 'file', pattern: new vscode.RelativePattern(folder, '**/*.blood') }],
    })
    clients.set(folder, client)
    try {
      await client.start()
    } catch (error) {
      output.appendLine(String(error))
      if (clients.get(folder) === client) clients.delete(folder)
      const action = await vscode.window.showErrorMessage(
        'Blood could not start. Check the compiler path on this workspace host.', 'Set Compiler Path')
      if (action) commands.executeCommand('workbench.action.openSettings', 'vscode-blood.compilerPath')
    }
  }

  async function stop() {
    suites.forEach(suite => suite.dispose())
    suites.clear()
    const running = [...clients.values()]
    clients.clear()
    await Promise.allSettled(running.map(client => client.dispose()))
  }

  async function restart() {
    await stop()
    discoverProjects()
    await Promise.all(workspace.textDocuments.map(open))
  }

  context.subscriptions.push(
    output,
    workspace.onDidOpenTextDocument(open),
    workspace.onDidGrantWorkspaceTrust(restart),
    workspace.onDidChangeWorkspaceFolders(restart),
    workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('vscode-blood.compilerPath') ||
          event.affectsConfiguration('vscode-blood.compilerFeatures')) return restart()
    }),
    commands.registerCommand('vscode-blood.restart', restart),
    { dispose: stop },
  )
  discoverProjects()
  workspace.textDocuments.forEach(open)
}
