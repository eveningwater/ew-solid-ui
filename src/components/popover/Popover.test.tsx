import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { Popover } from './Popover'
import { Button } from '../button'

describe('Popover', () => {
  it('点击触发元素后显示标题与内容', async () => {
    const { container } = render(() => (
      <Popover title="标题" content="气泡内容">
        <Button>点击查看</Button>
      </Popover>
    ))

    fireEvent.click(screen.getByRole('button', { name: '点击查看' }))

    await waitFor(() => expect(screen.getByText('气泡内容')).toBeTruthy())
    screen.getByText('标题')
    expect(screen.getByRole('tooltip')).toBeTruthy()
    expect(container.querySelector('.ew-popover-trigger')).toBeTruthy()
  })

  it('hostClass 与 hostStyle 作用于宿主 span', () => {
    const { container } = render(() => (
      <Popover content="内容" hostClass="pop-host" hostStyle={{ display: 'contents' }}>
        <Button>触发</Button>
      </Popover>
    ))

    const host = container.firstElementChild as HTMLElement
    expect(host.className).toContain('pop-host')
    expect(host.style.display).toBe('contents')
  })

  it('trigger=hover 时悬停显示内容', async () => {
    const { container } = render(() => (
      <Popover trigger="hover" content="悬停触发的气泡内容">
        <Button>悬停</Button>
      </Popover>
    ))

    fireEvent.mouseEnter(container.firstElementChild as HTMLElement)

    await waitFor(() => expect(screen.getByText('悬停触发的气泡内容')).toBeTruthy())
  })

  it('受控 open 为 true 时直接显示，点击触发 onOpenChange', async () => {
    const onOpenChange = vi.fn()
    render(() => (
      <Popover open content="受控气泡内容" onOpenChange={onOpenChange}>
        <Button>触发元素</Button>
      </Popover>
    ))

    await waitFor(() => expect(screen.getByText('受控气泡内容')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '触发元素' }))
    expect(onOpenChange).toHaveBeenCalled()
  })
})
