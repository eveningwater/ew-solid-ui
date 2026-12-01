import { createEffect, createRoot, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { insert, isServer } from 'solid-js/web'
import {
  Button as RawButton,
  type ButtonComponentOptions,
  type ButtonSize as RawButtonSize,
} from '@ew-color-picker/button'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'
import { staticText } from '../../utils/ssr'

export type ButtonVariant = 'default' | 'primary' | 'danger' | 'link' | 'ghost' | 'text'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  /** 占满父容器宽度 */
  block?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
  title?: string
  /** 图标按钮的可访问名称 */
  'aria-label'?: string
  /** 展开状态：用于菜单、折叠等触发器 */
  'aria-expanded'?: boolean | 'true' | 'false'
  /** 选中状态：用于 listbox / tab 等复合控件 */
  'aria-selected'?: boolean | 'true' | 'false'
  /** 关联的面板 id，用于 tab / option 等复合控件 */
  'aria-controls'?: string
  /** 弹出层类型：用于下拉、日期面板等触发器 */
  'aria-haspopup'?: 'dialog' | 'menu' | 'listbox' | 'grid' | 'tree' | boolean
  /** 元素 id，供 aria-labelledby 等反向关联 */
  id?: string
  /** roving tabindex 场景：标签页、树形开关等只有当前项可聚焦 */
  tabindex?: number
  /** 语义角色，例如 role="option" */
  role?: string
  children?: JSX.Element
  /** 存在 href 时渲染为原生 <a>，路由能力交给使用方 */
  href?: string
  target?: string
  rel?: string
  onClick?: (event: MouseEvent) => void
  /** 列表项等场景需要阻止默认的聚焦转移时使用 */
  onMouseDown?: (event: MouseEvent) => void
  /** 列表项等场景的悬停联动 */
  onMouseEnter?: (event: MouseEvent) => void
  /** 复合控件的方向键导航 */
  onKeyDown?: (event: KeyboardEvent) => void
}

/** 组件 API 的 size 映射到 ew-color-picker 的尺寸命名 */
const toRawSize = (size?: ButtonSize): RawButtonSize =>
  size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'

/**
 * 统一按钮：能力完全交给 @ew-color-picker/button，
 * 本组件只负责 Solid 生命周期、children 节点渲染与属性同步。
 */
export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, [
    'variant',
    'size',
    'disabled',
    'block',
    'type',
    'class',
    'children',
    'href',
    'onClick',
    'onMouseDown',
    'onMouseEnter',
    'onKeyDown',
  ])

  let hostEl: HTMLSpanElement | undefined
  let instance: RawButton | undefined
  let contentEl: HTMLSpanElement | undefined
  let disposeContent: (() => void) | undefined
  // 渲染形态（a / button）或 href 相关属性变化时必须重建实例
  let signature = ''
  // 记录已同步到 vendor 根节点的自定义 class，支持响应式增删
  let appliedClassTokens: string[] = []

  const splitClass = (value?: string) => (value ?? '').split(/\s+/).filter(Boolean)

  // vendor 只接管 click，键盘、鼠标按下与悬停需要自己绑到根节点
  const handleMouseDown = (event: MouseEvent) => props.onMouseDown?.(event)
  const handleMouseEnter = (event: MouseEvent) => props.onMouseEnter?.(event)
  const handleKeyDown = (event: KeyboardEvent) => props.onKeyDown?.(event)

  /** vendor 只在创建时写入 className，这里补齐后续变化（如侧栏选中态切换） */
  const syncClass = () => {
    const element = instance?.getElement()
    if (!element) return
    const next = splitClass(local.class)
    if (next.join(' ') === appliedClassTokens.join(' ')) return
    for (const name of appliedClassTokens) {
      if (!next.includes(name)) element.classList.remove(name)
    }
    for (const name of next) {
      if (!appliedClassTokens.includes(name)) element.classList.add(name)
    }
    appliedClassTokens = next
  }

  const currentSignature = () =>
    [local.href === undefined ? 'button' : 'a', local.href ?? '', props.target ?? '', props.rel ?? ''].join('|')

  const createInstance = () => {
    if (!hostEl) return
    const attrs = rest as Record<string, string | number | boolean | null | undefined>
    signature = currentSignature()

    instance = new RawButton({
      text: contentEl,
      type: local.variant ?? 'default',
      size: toRawSize(local.size),
      disabled: local.disabled ?? false,
      block: local.block ?? false,
      nativeType: local.type ?? 'button',
      href: local.href,
      target: props.target,
      rel: props.rel,
      prefix: UI_PREFIX,
      className: cn('ew-btn', local.class),
      attrs,
      onClick: event => props.onClick?.(event),
    } satisfies ButtonComponentOptions)
    instance.mount(hostEl)
    const element = instance.getElement()
    element?.addEventListener('mousedown', handleMouseDown)
    element?.addEventListener('mouseenter', handleMouseEnter)
    element?.addEventListener('keydown', handleKeyDown)
    appliedClassTokens = splitClass(local.class)
  }

  const destroyInstance = () => {
    const element = instance?.getElement()
    element?.removeEventListener('mousedown', handleMouseDown)
    element?.removeEventListener('mouseenter', handleMouseEnter)
    element?.removeEventListener('keydown', handleKeyDown)
    instance?.destroy()
    instance = undefined
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染
    hostEl.innerHTML = ''
    contentEl = document.createElement('span')
    contentEl.className = 'ew-btn__content'
    // 用 insert 建立响应式插入，children 变化时（含纯文本）能实时更新
    disposeContent = createRoot(dispose => {
      insert(contentEl!, () => local.children)
      return dispose
    })
    createInstance()
  })

  createEffect(() => {
    // 读取依赖，保证 href / target / rel 变化能被追踪
    const next = currentSignature()
    if (!instance) return
    if (next !== signature) {
      destroyInstance()
      createInstance()
      return
    }
    instance.setType(local.variant ?? 'default')
    instance.setSize(toRawSize(local.size))
    instance.setDisabled(local.disabled ?? false)
    instance.setBlock(local.block ?? false)
    instance.setNativeType(local.type ?? 'button')
    instance.setAttrs(rest as Record<string, string | number | boolean | null | undefined>)
    syncClass()
  })

  onCleanup(() => {
    destroyInstance()
    disposeContent?.()
    disposeContent = undefined
    contentEl = undefined
  })

  // 服务端：输出 vendor 的静态标记，首屏即有按钮与文字
  if (isServer) {
    return (
      <span
        class="ew-btn-host"
        innerHTML={RawButton.renderStatic(
          withStaticPrefix({
            text: staticText(local.children),
            type: local.variant ?? 'default',
            size: toRawSize(local.size),
            disabled: local.disabled ?? false,
            block: local.block ?? false,
            nativeType: local.type ?? 'button',
            href: local.href,
            target: props.target,
            rel: props.rel,
            className: cn('ew-btn', local.class),
            attrs: rest as Record<string, string | number | boolean | null | undefined>,
          } satisfies ButtonComponentOptions),
        )}
      />
    )
  }

  return (
    <span
      class="ew-btn-host"
      ref={el => {
        hostEl = el
      }}
    />
  )
}
