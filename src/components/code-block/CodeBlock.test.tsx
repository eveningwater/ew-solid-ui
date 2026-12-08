import { render } from '@solidjs/testing-library'
import { CodeBlock } from './CodeBlock'
import { createPrismHighlighter, type CodeHighlighter } from './highlighter'
import { highlightJsHighlighter } from './hljs'

describe('CodeBlock', () => {
  it('渲染代码内容与默认标题', () => {
    const { getByText, container } = render(() => (
      <CodeBlock code={'const answer = 42'} language="ts" />
    ))
    expect(getByText('TS')).toBeTruthy()
    expect(container.textContent).toContain('const answer')
  })

  it('title 覆盖默认标题，copyable 为 false 时不渲染复制按钮', () => {
    const { getByText, queryByRole } = render(() => (
      <CodeBlock code="pnpm add ew-solid-ui" language="bash" title="安装" copyable={false} />
    ))
    expect(getByText('安装')).toBeTruthy()
    expect(queryByRole('button')).toBeNull()
  })

  it('bash 行首的第三方命令也会着色', () => {
    const { container } = render(() => (
      <CodeBlock code={'pnpm create ew-solid-ui my-app\ncd my-app'} language="bash" copyable={false} />
    ))
    const tokens = [...container.querySelectorAll('code span.hljs-built_in')].map(el =>
      el.textContent?.trim(),
    )
    expect(tokens).toContain('pnpm')
    expect(tokens).toContain('cd')
  })

  it('未指定语言时自动检测并高亮', () => {
    const { container, getByText } = render(() => (
      <CodeBlock code={'const answer = 42'} copyable={false} />
    ))
    const code = container.querySelector('code')
    expect(code?.getAttribute('data-highlighter')).toBe('ew')
    expect(code?.querySelector('span.hljs-keyword')).toBeTruthy()
    expect(getByText(/JAVASCRIPT|TYPESCRIPT/)).toBeTruthy()
  })

  it('可选 highlight.js 高亮器仍输出 hljs 结构', () => {
    const { container } = render(() => (
      <CodeBlock
        code={'const answer = 42'}
        language="js"
        highlighter={highlightJsHighlighter}
        copyable={false}
      />
    ))
    const code = container.querySelector('code')
    expect(code?.classList.contains('hljs')).toBe(true)
    expect(code?.querySelector('span.hljs-keyword')).toBeTruthy()
  })

  it('支持传入自定义高亮器', () => {
    const custom: CodeHighlighter = {
      id: 'custom',
      name: 'Custom',
      supports: () => true,
      highlight: (code, language) => ({
        html: `<span class="custom-token">${code}</span>`,
        language: language ?? 'custom',
      }),
    }
    const { container, getByText } = render(() => (
      <CodeBlock code="abc" highlighter={custom} copyable={false} />
    ))
    expect(container.querySelector('code')?.getAttribute('data-highlighter')).toBe('custom')
    expect(container.querySelector('.custom-token')).toBeTruthy()
    expect(getByText('CUSTOM')).toBeTruthy()
  })

  it('可通过工厂接入 Prism 并保留其 token 结构', () => {
    const prism = {
      languages: { javascript: {} },
      highlight: (code: string) => `<span class="token keyword">${code}</span>`,
    }
    const { container } = render(() => (
      <CodeBlock
        code="const answer = 42"
        language="js"
        highlighter={createPrismHighlighter(prism)}
        copyable={false}
      />
    ))
    expect(container.querySelector('.token.keyword')).toBeTruthy()
    expect(container.querySelector('code')?.classList.contains('hljs')).toBe(false)
    expect(container.querySelector('code')?.getAttribute('data-highlighter')).toBe('prism')
  })

  it('未注册语言按纯文本转义输出', () => {
    const { container } = render(() => (
      <CodeBlock code={'<div class="demo">x</div>'} language="unknown-lang" />
    ))
    const code = container.querySelector('code')
    expect(code?.textContent).toContain('<div class="demo">x</div>')
  })

  it('可折叠时展开/收起按钮切换 aria-expanded', () => {
    const { getByRole } = render(() => (
      <CodeBlock code="line" language="js" collapsible />
    ))
    const toggle = getByRole('button', { name: /展开代码|收起代码/ })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.textContent).toContain('展开代码')
  })
})
