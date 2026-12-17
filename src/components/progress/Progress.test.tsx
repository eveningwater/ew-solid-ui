import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Progress } from './Progress'

describe('Progress', () => {
  it('渲染百分比与无障碍数值属性', () => {
    const { getByRole, getByText } = render(() => <Progress percent={30} />)

    const bar = getByRole('progressbar')
    expect(bar.getAttribute('aria-valuenow')).toBe('30')
    expect(bar.getAttribute('aria-valuemin')).toBe('0')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
    expect(getByText('30%')).toBeTruthy()
  })

  it('自定义 format 与 showInfo=false', () => {
    const formatted = render(() => (
      <Progress percent={45} format={percent => `${percent} 分`} />
    ))
    expect(formatted.getByText('45 分')).toBeTruthy()

    const hidden = render(() => <Progress percent={45} showInfo={false} />)
    expect(hidden.queryByText('45%')).toBeNull()
    expect(hidden.container.querySelector('.ew-progress__info')).toBeNull()
  })

  it('percent 越界时收敛到 0-100', () => {
    const { getByRole, getByText } = render(() => <Progress percent={150} />)
    expect(getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
    expect(getByText('100%')).toBeTruthy()
  })

  it('环形进度渲染 svg 且支持状态类名', () => {
    const { container, getByRole, getByText } = render(() => (
      <Progress percent={72} type="circle" status="success" />
    ))

    expect(getByRole('progressbar').getAttribute('aria-valuenow')).toBe('72')
    expect(container.querySelector('svg')).toBeTruthy()
    expect(getByText('72%')).toBeTruthy()
    expect((container.querySelector('.ew-progress') as HTMLElement).classList.contains('ew-progress--success')).toBe(true)
  })

  it('strokeWidth 通过 CSS 变量同时作用于线性轨道与环形线宽', () => {
    const line = render(() => <Progress percent={40} strokeWidth={14} />)
    const lineRoot = line.getByRole('progressbar') as HTMLElement
    expect(lineRoot.style.getPropertyValue('--ew-progress-track-height')).toBe('14px')
    expect(lineRoot.style.getPropertyValue('--ew-progress-stroke-width')).toBe('14')
    line.unmount()

    const circle = render(() => <Progress percent={40} type="circle" strokeWidth={6} />)
    const circleRoot = circle.getByRole('progressbar') as HTMLElement
    expect(circleRoot.style.getPropertyValue('--ew-progress-stroke-width')).toBe('6')
  })

  it('未传 strokeWidth 时不写内联变量，保持 size 的默认值', () => {
    const { getByRole } = render(() => <Progress percent={40} />)
    const root = getByRole('progressbar') as HTMLElement
    expect(root.style.getPropertyValue('--ew-progress-track-height')).toBe('')
    expect(root.style.getPropertyValue('--ew-progress-stroke-width')).toBe('')
  })
})
