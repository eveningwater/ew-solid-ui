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
})
