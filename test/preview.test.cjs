const { test } = require('node:test')
const assert = require('node:assert/strict')
const MarkdownIt = require('markdown-it')
const { activate } = require('../src/extension.cjs')

test('Blood fences preserve Unicode and escape markup while other languages keep their highlighter', () => {
  const md = activate().extendMarkdownIt(new MarkdownIt({
    highlight: (source, language) => `<b>${language}: ${source.trim()}</b>`,
  }))
  const html = md.render(`~~~blood
pub fn café() { let x = "<&>" } // ✅
~~~
~~~js
42
~~~`)
  assert.equal(html, `<pre><code class="language-blood"><span class="hljs-keyword">pub</span> <span class="hljs-keyword">fn</span> <span class="hljs-function">café</span>() { <span class="hljs-keyword">let</span> x = <span class="hljs-string">&quot;&lt;&amp;&gt;&quot;</span> } <span class="hljs-comment">// ✅</span>
</code></pre>
<pre><code class="language-js"><b>js: 42</b></code></pre>
`)
})
