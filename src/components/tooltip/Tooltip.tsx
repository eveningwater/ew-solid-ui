import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render } from 'solid-js/web'
import RawTooltip from '@ew-color-picker/tooltip'
import type {
  TooltipEffect,
  TooltipOptions,
  TooltipPlacement,
  TooltipTrigger,
} from '@ew-color-picker/tooltip'
import { isBoolean, isFunction, isHTMLElement, isNumber, isString, isUndefined } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 保持一致 */
const PREFIX = 'ewcp-'

/** 文本 / HTML 字符串 / DOM 节点 / JSX（含响应式 accessor） */
export type TooltipContent = string | number | HTMLElement | JSX.Element | (() => JSX.Element)

export interface TooltipProps {
  /** 提示内容：文本、HTML 字符串（配合 rawContent）、DOM 节点或 JSX */
  content?: TooltipContent
  /** 触发元素 */
  children: JSX.Element
  placement?: TooltipPlacement
  effect?: TooltipEffect
  trigger?: TooltipTrigger | TooltipTrigger[]
  /** 受控显示状态；提供后由外部控制 */
  visible?: boolean
  disabled?: boolean
  /** 显示/隐藏延迟（毫秒） */
  showAfter?: number
  hideAfter?: number
  offset?: number
  showArrow?: boolean
  /** 允许字符串 content 作为 HTML 渲染 */
  rawContent?: boolean
  /** 允许鼠标移入浮层（Popover 场景） */
  enterable?: boolean
  class?: string
  /** 追加到浮层根节点的类名 */
  popperClass?: string
  onVisibleChange?: (visible: boolean) => void
}

/** 去掉 undefined，避免覆盖 ew-color-picker 的默认值 */
const defined = (options: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(options).filter(([, value]) => !isUndefined(value)))

const isText = (value: unknown): value is string | number => isString(value) || isNumber(value)

const isHoverTrigger = (trigger?: TooltipTrigger | TooltipTrigger[]) => {
  const list = Array.isArray(trigger) ? trigger : [trigger ?? 'hover']
  return list.includes('hover')
}

/**
 * 文字提示：行为、定位与浮层由 @ew-color-picker/tooltip 负责，
 * 本组件只处理 Solid 生命周期、受控同步、JSX 内容渲染与主题化。
 */
export function Tooltip(props: TooltipProps) {
  const [local] = splitProps(props, [
    'content',
    'children',
    'placement',
    'effect',
    'trigger',
    'visible',
    'disabled',
    'showAfter',
    'hideAfter',
    'offset',
    'showArrow',
    'rawContent',
    'enterable',
    'class',
    'popperClass',
    'onVisibleChange',
  ])

  let hostEl: HTMLSpanElement | undefined
  let tooltip: RawTooltip | undefined
  // JSX 内容先渲染到游离节点，再整体交给 vendor 的 content
  let contentEl: HTMLDivElement | undefined
  let disposeContent: (() => void) | undefined
  let renderedSource: TooltipContent | undefined

  /** vendor 只接受 string | HTMLElement，JSX 统一渲染进同一个容器复用 */
  const ensureContentElement = () => {
    contentEl ??= document.createElement('div')
    const source = local.content
    if (disposeContent && renderedSource === source) return contentEl
    disposeContent?.()
    renderedSource = source
    disposeContent = render(
      () => (isFunction(source) ? source() : source) as JSX.Element,
      contentEl,
    )
    return contentEl
  }

  const resolveContent = (): string | HTMLElement | undefined => {
    const source = local.content
    if (source === null || source === undefined || isBoolean(source)) return undefined
    if (isText(source)) return String(source)
    if (isHTMLElement(source)) return source
    return ensureContentElement()
  }

  const buildOptions = (): Partial<TooltipOptions> => {
    const options: Record<string, unknown> = {
      prefix: PREFIX,
      target: hostEl,
      content: resolveContent(),
      placement: local.placement ?? 'top',
      effect: local.effect ?? 'light',
      trigger: local.trigger ?? 'hover',
      offset: local.offset ?? 8,
      showArrow: local.showArrow !== false,
      disabled: local.disabled,
      showAfter: local.showAfter,
      hideAfter: local.hideAfter,
      rawContent: local.rawContent,
      enterable: local.enterable,
      popperClass: cn('ew-tooltip-popper', local.popperClass),
      onVisibleChange: (visible: boolean) => local.onVisibleChange?.(visible),
    }
    // 只有显式布尔值才进入受控模式
    if (isBoolean(local.visible)) options.visible = local.visible
    return defined(options) as Partial<TooltipOptions>
  }

  onMount(() => {
    if (!hostEl) return
    tooltip = new RawTooltip(buildOptions())
    // 厂商 tooltip 会无条件给浮层绑定 mouseleave → requestHide，
    // 点击等非 hover 触发时不该因为鼠标离开浮层就关闭（关闭交给外部点击 / Esc / 选中项）
    if (!isHoverTrigger(local.trigger)) {
      ;(tooltip as unknown as { requestHide: () => void }).requestHide = () => {}
    }
  })

  // 文案 / 位置 / 受控状态等变化时同步给浮层
  createEffect(() => {
    const options = buildOptions()
    if (!tooltip) return
    tooltip.setOptions(options)
  })

  onCleanup(() => {
    tooltip?.destroy()
    tooltip = undefined
    disposeContent?.()
    disposeContent = undefined
    renderedSource = undefined
    contentEl = undefined
  })

  return (
    <span
      ref={el => {
        hostEl = el
      }}
      class={cn('ew-tooltip', local.class)}
    >
      {local.children}
    </span>
  )
}
