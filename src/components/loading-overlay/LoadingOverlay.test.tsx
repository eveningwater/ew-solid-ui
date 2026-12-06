import { describe, expect, it, vi } from 'vitest'
import { render } from '@solidjs/testing-library'
import { LoadingOverlay } from './LoadingOverlay'

describe('LoadingOverlay', () => {
  it('默认渲染遮罩、locale 文案与不确定进度条', () => {
    const { container, getByText } = render(() => <LoadingOverlay />)
    const root = container.querySelector('.ew-loading-overlay')
    expect(root?.getAttribute('role')).toBe('status')
    expect(root?.getAttribute('aria-live')).toBe('polite')
    expect(getByText('加载中…')).toBeTruthy()

    const progress = container.querySelector('.ew-loading-overlay__progress')
    expect(progress?.classList.contains('ew-loading-overlay__progress--indeterminate')).toBe(true)
    expect(progress?.getAttribute('aria-valuenow')).toBeNull()
    expect(container.querySelector('.ew-loading-overlay__percent')).toBeNull()
  })

  it('progress 有值时输出 aria-valuenow、百分比文本与进度条宽度', () => {
    const { container, getByRole, getByText } = render(() => (
      <LoadingOverlay progress={42} label="上传中" />
    ))

    const progress = getByRole('progressbar')
    expect(progress.getAttribute('aria-valuemin')).toBe('0')
    expect(progress.getAttribute('aria-valuemax')).toBe('100')
    expect(progress.getAttribute('aria-valuenow')).toBe('42')
    expect(progress.getAttribute('aria-label')).toBe('上传中')
    expect(getByText('上传中')).toBeTruthy()
    expect(getByText('42%')).toBeTruthy()

    const bar = container.querySelector<HTMLElement>('.ew-loading-overlay__bar')
    expect(bar?.style.width).toBe('42%')
  })

  it('进度超出 0-100 时收敛到边界值', () => {
    const over = render(() => <LoadingOverlay progress={140} />)
    expect(over.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')

    const under = render(() => <LoadingOverlay progress={-10} />)
    expect(under.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0')
  })

  it('visible 为 false 时保留 DOM，只加 hidden 类', () => {
    const { container, getByText } = render(() => (
      <LoadingOverlay visible={false} label="加载中" />
    ))
    const root = container.querySelector('.ew-loading-overlay')
    expect(root?.classList.contains('ew-loading-overlay--hidden')).toBe(true)
    expect(getByText('加载中')).toBeTruthy()
  })

  it('渲染附加内容，并合并自定义 class', () => {
    const { container, getByText } = render(() => (
      <LoadingOverlay class="upload-mask" progress={10}>
        <span>正在处理图片</span>
      </LoadingOverlay>
    ))

    expect(container.querySelector('.ew-loading-overlay')?.classList.contains('upload-mask')).toBe(
      true,
    )
    expect(
      container
        .querySelector('.ew-loading-overlay')
        ?.classList.contains('ew-loading-overlay--hidden'),
    ).toBe(false)
    expect(getByText('正在处理图片')).toBeTruthy()
    // 复用 Spin 指示器 / Reuses the Spin indicator
    expect(container.querySelector('.ew-spin__indicator')).toBeTruthy()
  })

  it('error 为 true 时切换为失败态并渲染重试按钮', () => {
    const onRetry = vi.fn()
    const { container, getByRole, getByText, queryByRole } = render(() => (
      <LoadingOverlay error onRetry={onRetry} />
    ))
    const root = container.querySelector('.ew-loading-overlay')

    expect(root?.getAttribute('role')).toBe('alert')
    expect(root?.classList.contains('ew-loading-overlay--error')).toBe(true)
    expect(getByText('加载失败')).toBeTruthy()
    // 失败态不再渲染加载指示与进度条 / The failure state drops the indicator and progress bar
    expect(container.querySelector('.ew-spin__indicator')).toBeNull()
    expect(queryByRole('progressbar')).toBeNull()
    expect(container.querySelector('.ew-loading-overlay__error-icon')).toBeTruthy()

    getByRole('button').click()
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('失败态可覆盖文案，未提供 onRetry 时不渲染按钮', () => {
    const { container, getByText } = render(() => (
      <LoadingOverlay error errorLabel="模型加载失败" retryLabel="重新加载" />
    ))

    expect(getByText('模型加载失败')).toBeTruthy()
    expect(container.querySelector('button')).toBeNull()
  })
})
