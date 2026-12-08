import { render } from '@solidjs/testing-library'
import { expect, it } from 'vitest'
import { useThemeSwitcher, type UseThemeSwitcherReturn } from './useThemeSwitcher'

let api: UseThemeSwitcherReturn | undefined
let host: HTMLDivElement | undefined
let seq = 0

function Demo() {
  api = useThemeSwitcher({
    variant: 'tabs',
    modes: ['light', 'dark', 'system'],
    storageKey: `ew-test-vendor-theme-${++seq}`,
    target: () => host,
  })
  return (
    <div
      ref={node => {
        host = node
        api!.el(node)
      }}
    />
  )
}

it('挂载 vendor 切换器并暴露状态与作用域类', () => {
  render(() => <Demo />)

  expect(api?.instance()).not.toBeNull()
  expect(api?.state()?.mode).toBe('system')
  expect(host?.classList.contains('ewcp-theme-scope')).toBe(true)
  expect(host?.classList.contains('ewcp-scope')).toBe(true)
  expect(host?.querySelector('.ew-theme-switcher')).not.toBeNull()
})

it('setMode 切换明暗基底并写入作用域变量', () => {
  render(() => <Demo />)

  api!.setMode('dark')

  expect(api?.state()?.mode).toBe('dark')
  expect(api?.state()?.resolved).toBe('dark')
  expect(host?.getAttribute('data-theme')).toBe('dark')
  expect(api?.instance()?.getState().resolved).toBe('dark')
})

it('接受 el 字符串并从 options 挂载', () => {
  const mount = document.createElement('div')
  mount.id = 'vendor-theme-host'
  document.body.appendChild(mount)

  const container = render(() => {
    useThemeSwitcher({
      variant: 'tabs',
      el: '#vendor-theme-host',
      storageKey: `ew-test-vendor-theme-${++seq}`,
    })
    return <span />
  })

  expect(mount.querySelector('.ew-theme-switcher')).not.toBeNull()
  expect(mount.classList.contains('ewcp-theme-scope')).toBe(true)
  container.unmount()
  expect(mount.classList.contains('ewcp-theme-scope')).toBe(false)
  mount.remove()
})