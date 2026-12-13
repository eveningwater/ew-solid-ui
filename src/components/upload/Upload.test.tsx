import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { Upload } from './Upload'

const pickFiles = (container: HTMLElement, files: File[]) => {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement
  Object.defineProperty(input, 'files', { value: files, configurable: true })
  fireEvent.change(input)
  return input
}

describe('Upload', () => {
  it('默认渲染触发器按钮，drag 时渲染拖拽区文案', () => {
    const { getByText, queryByText, container } = render(() => <Upload />)
    expect(getByText('上传文件')).toBeTruthy()
    expect(container.querySelector('input[type="file"]')).toBeTruthy()

    const drag = render(() => <Upload drag hint="仅支持图片" />)
    expect(drag.getByText('点击或拖拽文件到此处')).toBeTruthy()
    expect(drag.getByText('仅支持图片')).toBeTruthy()
    expect(queryByText('点击或拖拽文件到此处')).toBeNull()
  })

  it('隐藏的 file input 有可访问名称，自定义文案优先', () => {
    const { container } = render(() => <Upload />)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input.getAttribute('aria-label')).toBe('上传文件')

    const custom = render(() => <Upload>上传图片</Upload>)
    const customInput = custom.container.querySelector('input[type="file"]') as HTMLInputElement
    expect(customInput.getAttribute('aria-label')).toBe('上传图片')
  })

  it('选择文件后回填列表并回传 onChange', async () => {
    const onChange = vi.fn()
    const { container, getByText } = render(() => <Upload onChange={onChange} />)
    pickFiles(container, [new File(['hello'], 'note.txt', { type: 'text/plain' })])
    await waitFor(() => expect(getByText('note.txt')).toBeTruthy())
    expect(getByText('待上传')).toBeTruthy()
    expect(onChange.mock.calls.at(-1)?.[0][0].name).toBe('note.txt')
  })

  it('customRequest 成功后状态变为已完成并带上 url', async () => {
    const customRequest = vi.fn().mockResolvedValue('https://cdn.example.com/a.png')
    const { container, getByText } = render(() => <Upload customRequest={customRequest} />)
    pickFiles(container, [new File(['x'], 'a.png', { type: 'image/png' })])
    await waitFor(() => expect(getByText('已完成')).toBeTruthy())
    expect(customRequest).toHaveBeenCalledTimes(1)
  })

  it('maxCount 限制数量，beforeUpload 拒绝的文件不进入列表', async () => {
    const onChange = vi.fn()
    const { container, getByText, queryByText } = render(() => (
      <Upload
        maxCount={1}
        multiple
        beforeUpload={file => file.name !== 'bad.txt'}
        onChange={onChange}
      />
    ))
    pickFiles(container, [new File(['x'], 'bad.txt'), new File(['x'], 'ok.txt')])
    await waitFor(() => expect(getByText('ok.txt')).toBeTruthy())
    expect(queryByText('bad.txt')).toBeNull()
    expect(onChange.mock.calls.at(-1)?.[0]).toHaveLength(1)
  })

  it('点击移除按钮回调 onRemove 并清空列表', async () => {
    const onRemove = vi.fn()
    const { container, getByRole, getByText, queryByText } = render(() => (
      <Upload defaultFiles={[{ uid: 'a', name: 'cover.png', status: 'done', percent: 100 }]} onRemove={onRemove} />
    ))
    expect(getByText('cover.png')).toBeTruthy()
    fireEvent.click(getByRole('button', { name: '移除文件' }))
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ uid: 'a' }))
    await waitFor(() => expect(queryByText('cover.png')).toBeNull())
    expect(container.querySelectorAll('li')).toHaveLength(0)
  })

  it('customRequest 的 onProgress 同步到进度条', async () => {
    let report: ((percent: number) => void) | undefined
    const { container, getByRole } = render(() => (
      <Upload
        customRequest={(_file, ctx) =>
          new Promise<void>(resolve => {
            report = ctx.onProgress
            setTimeout(resolve, 50)
          })
        }
      />
    ))
    pickFiles(container, [new File(['x'], 'b.png', { type: 'image/png' })])

    await waitFor(() => expect(report).toBeTruthy())
    report?.(42)
    await waitFor(() =>
      expect(getByRole('progressbar').getAttribute('aria-valuenow')).toBe('42'),
    )

    // 越界的进度会被夹到 0-100 / Out-of-range values are clamped
    report?.(140)
    await waitFor(() =>
      expect(getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100'),
    )
  })

  it('移除上传中的文件会中止请求', async () => {
    let signal: AbortSignal | undefined
    const { container, getByRole } = render(() => (
      <Upload
        customRequest={(_file, ctx) => {
          signal = ctx.signal
          return new Promise<void>(() => {})
        }}
      />
    ))
    pickFiles(container, [new File(['x'], 'c.png', { type: 'image/png' })])

    await waitFor(() => expect(signal).toBeTruthy())
    expect(signal?.aborted).toBe(false)
    fireEvent.click(getByRole('button', { name: '移除文件' }))
    expect(signal?.aborted).toBe(true)
  })

  it('headless 只保留隐藏 input，ref.open 触发选择', () => {
    let api: { open: () => void } | undefined
    const { container } = render(() => (
      <Upload
        headless
        ref={value => {
          api = value
        }}
      />
    ))

    expect(container.querySelector('.ew-upload__trigger')).toBeNull()
    expect(container.querySelector('.ew-upload__list')).toBeNull()
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const onClick = vi.fn()
    input.addEventListener('click', onClick)
    api?.open()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('showFileList=false 隐藏内置列表，trigger 渲染自定义触发区', () => {
    const { getByText, queryByText } = render(() => (
      <Upload
        showFileList={false}
        defaultFiles={[{ uid: 'a', name: 'cover.png', status: 'done', percent: 100 }]}
        trigger={<span>选择作品图</span>}
      />
    ))

    expect(getByText('选择作品图')).toBeTruthy()
    expect(queryByText('cover.png')).toBeNull()
  })

  it('纯文本触发区渲染为可聚焦按钮，点击仍打开选择框', () => {
    const { getByRole } = render(() => <Upload trigger="选择作品图" />)
    const button = getByRole('button', { name: '选择作品图' })
    expect(button.tagName).toBe('BUTTON')

    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const onClick = vi.fn()
    input.addEventListener('click', onClick)
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('headless 且有文件时也不渲染内置列表', () => {
    const { container } = render(() => (
      <Upload headless defaultFiles={[{ uid: 'a', name: 'cover.png', status: 'done', percent: 100 }]} />
    ))
    expect(container.querySelector('.ew-upload__list')).toBeNull()
  })

  it('卸载后请求成功返回时仍发布完成状态与地址', async () => {
    let resolveRequest: ((url: string) => void) | undefined
    const onChange = vi.fn()
    const { container, unmount } = render(() => (
      <Upload
        onChange={onChange}
        customRequest={() =>
          new Promise<string>(resolve => {
            resolveRequest = resolve
          })
        }
      />
    ))
    pickFiles(container, [new File(['x'], 'd.png', { type: 'image/png' })])
    await waitFor(() => expect(resolveRequest).toBeTruthy())

    unmount()
    resolveRequest?.('https://cdn.example.com/d.png')
    await waitFor(() =>
      expect(onChange.mock.calls.at(-1)?.[0][0]).toMatchObject({
        status: 'done',
        url: 'https://cdn.example.com/d.png',
      }),
    )
  })

  it('卸载时未完成的 beforeUpload 不再回填列表', async () => {
    let passValidation: ((ok: boolean) => void) | undefined
    const onChange = vi.fn()
    const { container, unmount } = render(() => (
      <Upload
        onChange={onChange}
        beforeUpload={() =>
          new Promise<boolean>(resolve => {
            passValidation = resolve
          })
        }
      />
    ))
    pickFiles(container, [new File(['x'], 'e.png', { type: 'image/png' })])
    await waitFor(() => expect(passValidation).toBeTruthy())

    unmount()
    passValidation?.(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('请求成功后的迟到进度不再回写', async () => {
    let notifyProgress: ((percent: number) => void) | undefined
    const onChange = vi.fn()
    const { container } = render(() => (
      <Upload
        onChange={onChange}
        customRequest={(_, options) => {
          notifyProgress = options.onProgress
          options.onProgress(40)
          return Promise.resolve()
        }}
      />
    ))
    pickFiles(container, [new File(['x'], 'f.png', { type: 'image/png' })])
    await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0][0].status).toBe('done'))

    notifyProgress?.(10)
    expect(onChange.mock.calls.at(-1)?.[0][0]).toMatchObject({ status: 'done', percent: 100 })
  })

  it('启动上传时被同步卸载则不再调用 customRequest', async () => {
    const customRequest = vi.fn(() => Promise.resolve())
    const onChange = vi.fn()
    const { container, unmount } = render(() => (
      <Upload
        onChange={next => {
          onChange(next)
          if (next[0]?.status === 'uploading') unmount()
        }}
        customRequest={customRequest}
      />
    ))

    pickFiles(container, [new File(['x'], 'g.png', { type: 'image/png' })])
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(customRequest).not.toHaveBeenCalled()
    expect(onChange.mock.calls.at(-1)?.[0][0].status).toBe('ready')
  })
})
