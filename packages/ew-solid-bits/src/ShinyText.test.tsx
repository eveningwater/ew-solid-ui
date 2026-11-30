import { render } from '@solidjs/testing-library'
import { ShinyText } from './ShinyText'

describe('ShinyText', () => {
  it('渲染文字内容与基础类名', () => {
    const { getByText } = render(() => <ShinyText>扫光文字</ShinyText>)
    const element = getByText('扫光文字')
    expect(element.tagName).toBe('SPAN')
    expect(element.classList.contains('ew-shiny-text')).toBe(true)
    expect(element.textContent).toBe('扫光文字')
  })

  it('默认保留扫光动画（不加静态类）', () => {
    const { getByText } = render(() => <ShinyText>默认动画</ShinyText>)
    expect(getByText('默认动画').classList.contains('ew-shiny-text--static')).toBe(false)
  })

  it('animated={true} 时不加静态类（保留扫光动画）', () => {
    const { getByText } = render(() => <ShinyText animated>开启动画</ShinyText>)
    expect(getByText('开启动画').classList.contains('ew-shiny-text--static')).toBe(false)
  })

  it('speed 缺省时写入 3s 的 CSS 变量', () => {
    const { getByText } = render(() => <ShinyText>默认速度</ShinyText>)
    expect(getByText('默认速度').style.getPropertyValue('--ew-shiny-duration')).toBe('3s')
  })

  it('自定义 speed 写入对应秒数', () => {
    const { getByText } = render(() => <ShinyText speed={1.5}>快速扫光</ShinyText>)
    expect(getByText('快速扫光').style.getPropertyValue('--ew-shiny-duration')).toBe('1.5s')
  })

  it('animated={false} 加上静态类（关闭动画）', () => {
    const { getByText } = render(() => <ShinyText animated={false}>静态文字</ShinyText>)
    const element = getByText('静态文字')
    expect(element.classList.contains('ew-shiny-text--static')).toBe(true)
    expect(element.classList.contains('ew-shiny-text')).toBe(true)
  })

  it('合并外部 class 且保留自定义节点', () => {
    const { getByText } = render(() => (
      <ShinyText class="hero-title" speed={4}>
        <strong>加粗扫光</strong>
      </ShinyText>
    ))
    const strong = getByText('加粗扫光')
    const host = strong.parentElement as HTMLElement
    expect(host.classList.contains('hero-title')).toBe(true)
    expect(host.style.getPropertyValue('--ew-shiny-duration')).toBe('4s')
  })
})
