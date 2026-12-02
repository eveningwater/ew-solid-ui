import { fireEvent, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ReadAloud } from './ReadAloud'

class FakeSpeechSynthesisUtterance {
  text: string
  rate = 1
  pitch = 1
  volume = 1
  lang = ''
  voice: SpeechSynthesisVoice | null = null
  onboundary: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null

  constructor(text: string) {
    this.text = text
  }
}

const defineGlobal = (key: string, value: unknown) => {
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
}

beforeEach(() => {
  defineGlobal('SpeechSynthesisUtterance', FakeSpeechSynthesisUtterance)
  defineGlobal('speechSynthesis', {
    speak: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    cancel: vi.fn(),
    getVoices: vi.fn(() => []),
  })
})

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'speechSynthesis')
  Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance')
})

describe('ReadAloud', () => {
  it('空闲态显示朗读按钮，点击后切换为暂停与停止', async () => {
    const { getByRole } = render(() => <ReadAloud text="测试文本。" />)

    fireEvent.click(getByRole('button', { name: '朗读' }))
    await Promise.resolve()

    expect(getByRole('button', { name: '暂停' })).toBeTruthy()
    expect(getByRole('button', { name: '停止' })).toBeTruthy()
  })

  it('支持自定义 label 与关闭停止按钮', async () => {
    const { getByRole, queryByRole } = render(() => (
      <ReadAloud text="测试文本。" label="听文章" stoppable={false} />
    ))

    fireEvent.click(getByRole('button', { name: '听文章' }))
    await Promise.resolve()

    expect(getByRole('button', { name: '暂停' })).toBeTruthy()
    expect(queryByRole('button', { name: '停止' })).toBeNull()
  })

  it('children 可以完全接管 UI', () => {
    const { getByText } = render(() => (
      <ReadAloud text="测试文本。">{(api) => <span>{api.state()}</span>}</ReadAloud>
    ))

    expect(getByText('idle')).toBeTruthy()
  })

  it('缺少 Web Speech 且无 adapter 时按钮禁用', () => {
    Reflect.deleteProperty(globalThis, 'speechSynthesis')
    Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance')

    const { getByRole } = render(() => <ReadAloud text="测试文本。" />)
    const button = getByRole('button', { name: '朗读' }) as HTMLButtonElement

    expect(button.disabled).toBe(true)
  })
})