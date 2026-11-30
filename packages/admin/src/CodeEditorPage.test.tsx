import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { CodeEditorPage } from './CodeEditorPage'

describe('CodeEditorPage', () => {
  it('挂载指向编辑器地址的 iframe', () => {
    const { container } = render(() => (
      <CodeEditorPage
        title="代码工作台"
        editorUrl="about:blank"
        code={{ js: 'console.log(1)' }}
      />
    ))

    const frame = container.querySelector('iframe')
    expect(frame).toBeTruthy()
    expect(frame?.getAttribute('src')).toBe('about:blank')
    expect(frame?.className).toBe('ew-admin-code__iframe')
  })
})
