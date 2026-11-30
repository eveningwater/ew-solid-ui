import { fireEvent, render } from '@solidjs/testing-library'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('有 src 时渲染图片并透传 alt', () => {
    const { getByRole } = render(() => <Avatar src="/avatar.png" alt="夕水" />)
    const img = getByRole('img') as HTMLImageElement
    expect(img.tagName).toBe('IMG')
    expect(img.getAttribute('src')).toBe('/avatar.png')
    expect(img.getAttribute('alt')).toBe('夕水')
  })

  it('图片加载失败时回退到文字（最多两个字符）', () => {
    const { container, getByText } = render(() => <Avatar src="/broken.png" text="夕水" />)
    fireEvent.error(container.querySelector('img') as HTMLImageElement)
    expect(container.querySelector('img')).toBeNull()
    expect(getByText('夕水')).toBeTruthy()
  })

  it('无 src 时优先渲染 children，其次 text，最后图标', () => {
    const { getByText } = render(() => <Avatar text="夕水组件" />)
    expect(getByText('夕水')).toBeTruthy()

    const icon = render(() => <Avatar icon={<span>ICON</span>} />)
    expect(icon.getByText('ICON')).toBeTruthy()
  })
})
