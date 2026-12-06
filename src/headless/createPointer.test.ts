import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPointer, type PointerReturn } from './createPointer'

const mount = (element: HTMLElement, trackRelease?: boolean) => {
  let view!: PointerReturn
  const dispose = createRoot(root => {
    view = createPointer(() => element, { trackRelease })
    return root
  })
  return { view, dispose }
}

const makeElement = () => {
  const element = document.createElement('div')
  document.body.appendChild(element)
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    width: 200,
    height: 100,
    left: 0,
    top: 0,
    x: 0,
    y: 0,
    right: 200,
    bottom: 100,
    toJSON: () => ({}),
  } as DOMRect)
  return element
}

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('createPointer', () => {
  it('换算相对坐标与 NDC，并跟随按下、离开状态', () => {
    const element = makeElement()
    const { view, dispose } = mount(element)

    element.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 50, clientY: 25, bubbles: true }),
    )
    expect(view.x()).toBe(50)
    expect(view.y()).toBe(25)
    expect(view.ndcX()).toBe(-0.5)
    expect(view.ndcY()).toBe(0.5)
    expect(view.inside()).toBe(true)

    element.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 50, clientY: 25, bubbles: true }),
    )
    expect(view.isDown()).toBe(true)

    window.dispatchEvent(new MouseEvent('pointerup'))
    expect(view.isDown()).toBe(false)

    element.dispatchEvent(new MouseEvent('pointerleave'))
    expect(view.inside()).toBe(false)

    dispose()
  })

  it('移出元素后 inside 为 false', () => {
    const element = makeElement()
    const { view, dispose } = mount(element)

    element.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 250, clientY: 25, bubbles: true }),
    )

    expect(view.x()).toBe(250)
    expect(view.inside()).toBe(false)
    expect(view.ndcX()).toBe(1.5)
    dispose()
  })

  it('trackRelease 为 false 时只在元素上监听 pointerup', () => {
    const element = makeElement()
    const { view, dispose } = mount(element, false)

    element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    expect(view.isDown()).toBe(true)

    window.dispatchEvent(new MouseEvent('pointerup'))
    expect(view.isDown()).toBe(true)

    element.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }))
    expect(view.isDown()).toBe(false)
    dispose()
  })
})