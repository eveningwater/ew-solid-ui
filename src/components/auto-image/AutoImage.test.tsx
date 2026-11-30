import { render } from '@solidjs/testing-library'
import { AutoImage } from './AutoImage'

const { instances, destroySpy } = vi.hoisted(() => ({
  instances: [] as Array<{ src: string; options: Record<string, unknown>; host: HTMLElement }>,
  destroySpy: vi.fn(),
}))

vi.mock('ew-auto-image', () => ({
  default: class {
    constructor(src: string, options: Record<string, unknown>, host: HTMLElement) {
      instances.push({ src, options, host })
    }
    destroy = destroySpy
  },
}))

const SRC = 'https://example.com/long.png'

describe('AutoImage', () => {
  beforeEach(() => {
    instances.length = 0
    destroySpy.mockClear()
  })

  it('渲染宿主容器并把 src / 选项传给厂商实例', () => {
    const { container } = render(() => (
      <AutoImage src={SRC} scale={2} alt="长图" direction="horizontal" />
    ))
    const host = container.firstElementChild as HTMLElement

    expect(host).toBeTruthy()
    expect(instances.length).toBe(1)
    expect(instances[0]?.src).toBe(SRC)
    expect(instances[0]?.options).toEqual({
      scale: 2,
      alt: '长图',
      direction: 'horizontal',
    })
    expect(instances[0]?.host).toBe(host)
  })

  it('未传可选参数时不写入 options，避免覆盖厂商默认值', () => {
    render(() => <AutoImage src={SRC} />)
    expect(instances[0]?.options).toEqual({})
  })

  it('自定义 class 合并到宿主容器上', () => {
    const { container } = render(() => <AutoImage src={SRC} class="custom-host" />)
    const host = container.firstElementChild as HTMLElement

    expect(host.classList.contains('ew-auto-image')).toBe(true)
    expect(host.classList.contains('custom-host')).toBe(true)
  })

  it('卸载时销毁厂商实例', () => {
    const { unmount } = render(() => <AutoImage src={SRC} />)
    unmount()
    expect(destroySpy).toHaveBeenCalledTimes(1)
  })
})
