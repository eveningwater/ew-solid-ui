import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Anchor, type AnchorItem } from './Anchor'

const items: AnchorItem[] = [
  { key: 'intro', href: '#intro', title: '介绍' },
  {
    key: 'usage',
    href: '#usage',
    title: '用法',
    children: [{ key: 'api', href: '#api', title: 'API' }],
  },
]

describe('Anchor', () => {
  it('渲染所有锚点链接，包含嵌套子项', () => {
    const { getAllByRole, getByRole } = render(() => <Anchor items={items} />)

    expect(getAllByRole('link')).toHaveLength(3)
    expect(getByRole('link', { name: '介绍' }).getAttribute('href')).toBe('#intro')
    expect(getByRole('link', { name: 'API' }).getAttribute('href')).toBe('#api')
  })

  it('点击锚点滚动到对应区块', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { getByRole } = render(() => (
      <>
        <div id="intro">介绍区块</div>
        <div id="usage">用法区块</div>
        <div id="api">API 区块</div>
        <Anchor items={items} />
      </>
    ))

    fireEvent.click(getByRole('link', { name: '用法' }))
    expect(scrollTo).toHaveBeenCalledTimes(1)

    scrollTo.mockRestore()
  })

  it('linkAs="button" 时改用 Button 的 link 变体，仍可直接跳转', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { getByRole } = render(() => (
      <>
        <div id="intro">介绍区块</div>
        <Anchor items={items} linkAs="button" />
      </>
    ))

    const link = getByRole('link', { name: '介绍' })
    expect(link.getAttribute('href')).toBe('#intro')
    expect(link.className).toContain('ew-anchor__link--button')

    fireEvent.click(link)
    expect(scrollTo).toHaveBeenCalledTimes(1)

    scrollTo.mockRestore()
  })

  it('页面上没有对应区块时不触发滚动与 onChange', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const onChange = vi.fn()
    const { getByRole } = render(() => <Anchor items={items} onChange={onChange} />)

    fireEvent.click(getByRole('link', { name: '介绍' }))

    expect(scrollTo).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()

    scrollTo.mockRestore()
  })
})
