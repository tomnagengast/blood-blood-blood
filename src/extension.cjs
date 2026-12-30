const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const styles = ['', 'keyword', 'string', 'comment', 'number', 'type', 'function', 'literal']

function renderBlood(module, source, escape) {
  const bytes = Buffer.from(source)
  if (!bytes.length) return ''

  // Each fence owns its lexer state and linear memory, including temporary Blood allocations.
  const wasm = new WebAssembly.Instance(module).exports
  const size = bytes.length
  const ptr = wasm.blood_alloc(size * 2, 16)
  if (!ptr) return escape(source)
  const colors = ptr + size
  new Uint8Array(wasm.memory.buffer, ptr, size).set(bytes)
  new Uint8Array(wasm.memory.buffer, colors, size).fill(0)
  wasm.highlight(ptr, size, colors, size)

  const tones = new Uint8Array(wasm.memory.buffer, colors, size)
  let html = ''
  for (let start = 0; start < size;) {
    let end = start + 1
    while (end < size && tones[end] === tones[start]) end++
    const text = escape(bytes.toString('utf8', start, end))
    const style = styles[tones[start]]
    html += style ? `<span class="hljs-${style}">${text}</span>` : text
    start = end
  }
  return html
}

exports.activate = function activate(context) {
  if (context) require('./editor.cjs').register(context)
  const module = new WebAssembly.Module(readFileSync(join(__dirname, '../dist/preview.wasm')))
  return {
    extendMarkdownIt(md) {
      const highlight = md.options.highlight
      md.options.highlight = (source, language, attrs) => {
        if (language?.toLowerCase() !== 'blood') return highlight?.(source, language, attrs) ?? ''
        try {
          return renderBlood(module, source, md.utils.escapeHtml)
        } catch (error) {
          console.error('Blood highlighting failed', error)
          return md.utils.escapeHtml(source)
        }
      }

      const render = md.renderer.render.bind(md.renderer)
      md.renderer.render = (tokens, options, env) => {
        const html = render(tokens, options, env)
        if (!env?.currentDocument) return html
        const { workspace } = require('vscode')
        return workspace.getConfiguration('vscode-blood', env.currentDocument).get('documentStyle')
          ? html + '<span hidden data-blood-document></span>'
          : html
      }
      return md
    }
  }
}
