import { render } from '@solidjs/testing-library'
import { CodeBlock } from './CodeBlock'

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
