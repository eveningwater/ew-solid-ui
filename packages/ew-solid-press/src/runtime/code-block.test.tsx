import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { CodeCopyButton, resolveCodeBlockOptions } from './code-block'
import { getCodeHighlighter, highlightInline, setCodeHighlighter } from './highlight'
import { createTranslator } from './i18n'

describe('resolveCodeBlockOptions', () => {
  it('默认开启复制并按语言取文案', () => {
    expect(resolveCodeBlockOptions(undefined, createTranslator('zh-CN'))).toMatchObject({
      copy: true,
      labels: { copy: '复制', copied: '已复制' },
      resetDelay: 1600,
    })
    expect(resolveCodeBlockOptions(true, createTranslator('en'))?.labels.copy).toBe('Copy')
  })

  it('false 关闭，选项可覆盖文案、延迟与容器类名', () => {
    expect(resolveCodeBlockOptions(false, createTranslator('en'))).toBeNull()
    expect(
      resolveCodeBlockOptions(
        { copy: false, labels: { copy: '拷贝' }, resetDelay: 800, class: 'site-code' },
        createTranslator('en'),
      ),
    ).toEqual({
      copy: false,
      labels: { copy: '拷贝', copied: 'Copied' },
      resetDelay: 800,
      class: 'site-code',
      highlight: false,
    })
  })

  it('组件页源码高亮默认关闭，可由选项打开', () => {
    expect(resolveCodeBlockOptions({}, createTranslator('en'))?.highlight).toBe(false)
    expect(
      resolveCodeBlockOptions({ highlight: true }, createTranslator('en'))?.highlight,
    ).toBe(true)
  })
})

describe('setCodeHighlighter', () => {
  it('默认不内置高亮，注册后使用自定义实现', () => {
    expect(getCodeHighlighter()).toBeNull()
    expect(highlightInline('<b>a</b>')).toBe('&lt;b&gt;a&lt;/b&gt;')
    setCodeHighlighter((code, language) => `<i data-lang="${language}">${code}</i>`)
    expect(highlightInline('x', 'ts')).toBe('<i data-lang="ts">x</i>')
    setCodeHighlighter(null)
    expect(getCodeHighlighter()).toBeNull()
  })

  it('高亮器抛错时退回转义后的纯文本', () => {
    setCodeHighlighter(() => {
      throw new Error('boom')
    })
    expect(highlightInline('<x>')).toBe('&lt;x&gt;')
    setCodeHighlighter(null)
  })
})

describe('CodeCopyButton', () => {
  it('复制去掉结尾换行的文本并切换文案', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const { getByRole } = render(() => (
      <CodeCopyButton
        text={() => 'const a = 1\n'}
        labels={{ copy: '复制', copied: '已复制' }}
        resetDelay={5000}
      />
    ))
    const button = getByRole('button') as HTMLButtonElement
    expect(button.textContent).toBe('复制')
    fireEvent.click(button)
    await waitFor(() => expect(button.textContent).toBe('已复制'))
    expect(writeText).toHaveBeenCalledWith('const a = 1')
  })
})