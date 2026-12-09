import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import {
  computePlacementCoords,
  getOppositePlacement,
  getViewportBounds,
  off,
  on,
  resolvePlacement,
  shiftIntoBounds,
} from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { resolveElement } from '../../utils/dom'
import { clamp } from '../../utils/number'

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TourStep {
  /** 目标元素：CSS 选择器、元素或返回元素的函数；缺省时面板居中 / Target element: a CSS selector, an element or a function returning the element; the panel is centered when omitted */
  target?: string | HTMLElement | (() => HTMLElement | null | undefined)
  title: JSX.Element | string
  description?: JSX.Element | string
  placement?: TourPlacement
  cover?: JSX.Element
}

export interface TourProps {
  open: boolean
  steps: TourStep[]
  /** 受控当前步 / Controlled current step */
  current?: number
  onChange?: (current: number) => void
  onClose?: () => void
  onFinish?: () => void
  /** 点击遮罩是否关闭，默认 true / Whether clicking the mask closes the tour, defaults to true */
  maskClosable?: boolean
  class?: string
}

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

const resolveTarget = (target: TourStep['target']) => resolveElement(target)

/** 面板与目标的间距 / Gap between the panel and its target */
const PANEL_GAP = 12

/** 引导：聚光灯高亮目标 + 跟随定位的面板，Esc 关闭 / Tour: a spotlight highlights the target and a panel follows it; Esc closes */
export function Tour(props: TourProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'open',
    'steps',
    'current',
    'onChange',
    'onClose',
    'onFinish',
    'maskClosable',
    'class',
  ])
  const [inner, setInner] = createSignal(local.current ?? 0)
  const [rect, setRect] = createSignal<Rect | null>(null)
  const [panelSize, setPanelSize] = createSignal<{ width: number; height: number } | null>(null)
  let panelEl: HTMLDivElement | undefined

  const index = () => clamp(local.current ?? inner(), 0, Math.max(local.steps.length - 1, 0))
  const step = () => local.steps[index()]

  const setIndex = (next: number) => {
    setInner(next)
    local.onChange?.(next)
  }

  const syncRect = () => {
    const el = resolveTarget(step()?.target)
    if (!el) {
      setRect(null)
      return
    }
    const box = el.getBoundingClientRect()
    setRect({ top: box.top, left: box.left, width: box.width, height: box.height })
  }

  const next = () => {
    if (index() >= local.steps.length - 1) {
      local.onFinish?.()
      local.onClose?.()
      return
    }
    setIndex(index() + 1)
  }

  const prev = () => {
    if (index() > 0) setIndex(index() - 1)
  }

  createEffect(() => {
    if (!local.open) return
    index()
    const el = resolveTarget(step()?.target)
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    syncRect()
    // 等平滑滚动结束后再校正一次位置 / Re-measure once after the smooth scroll settles
    const timer = window.setTimeout(syncRect, 260)
    queueMicrotask(() => panelEl?.focus())
    onCleanup(() => window.clearTimeout(timer))
  })

  onMount(() => {
    const onScroll = () => {
      if (local.open) syncRect()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (local.open && event.key === 'Escape') local.onClose?.()
    }
    // capture 阶段监听，覆盖内部滚动容器 / Listen in the capture phase so inner scroll containers are covered
    on(window, 'scroll', onScroll, true)
    on(window, 'resize', onScroll)
    on(document, 'keydown', onKeyDown as EventListener)
    onCleanup(() => {
      off(window, 'scroll', onScroll, true)
      off(window, 'resize', onScroll)
      off(document, 'keydown', onKeyDown as EventListener)
    })
  })

  // 面板尺寸决定翻转与夹边，内容变化后重新测量 / The panel size drives the flip and clamping, so re-measure after content changes
  createEffect(() => {
    rect()
    index()
    if (!local.open || !panelEl) return
    setPanelSize({ width: panelEl.offsetWidth, height: panelEl.offsetHeight })
  })

  /**
   * 面板优先放在 step.placement 一侧，放不下时翻到对侧，再把交叉轴夹进视口；
   * 几何计算复用 @ew-color-picker/utils，与 Tooltip / 日期面板口径一致
   * The panel prefers the step placement, falls back to the opposite side and then clamps the
   * cross axis into the viewport; the geometry comes from @ew-color-picker/utils, matching
   * Tooltip and the date panels
   */
  const panelStyle = (): JSX.CSSProperties => {
    const box = rect()
    const size = panelSize()
    if (!box || !size) return {}
    const anchor = {
      top: box.top,
      left: box.left,
      width: box.width,
      height: box.height,
      right: box.left + box.width,
      bottom: box.top + box.height,
    }
    const bounds = getViewportBounds()
    const preferred = step()?.placement ?? 'bottom'
    const placement = resolvePlacement(
      preferred,
      anchor,
      size,
      bounds,
      [getOppositePlacement(preferred)],
      PANEL_GAP,
    )
    const { top, left } = shiftIntoBounds(
      placement,
      computePlacementCoords(placement, anchor, size, PANEL_GAP),
      size,
      bounds,
    )
    return { top: `${top}px`, left: `${left}px` }
  }

  return (
    <Show when={local.open}>
      <Portal>
        <div class="ew-tour" role="dialog" aria-modal="true">
          <div
            class="ew-tour__mask"
            classList={{ 'ew-tour__mask--transparent': !!rect() }}
            onClick={() => {
              if (local.maskClosable === false) return
              local.onClose?.()
            }}
          />
          <Show when={rect()}>
            {box => (
              <div
                class="ew-tour__spotlight"
                style={{
                  top: `${box().top - 6}px`,
                  left: `${box().left - 6}px`,
                  width: `${box().width + 12}px`,
                  height: `${box().height + 12}px`,
                }}
              />
            )}
          </Show>
          <div
            ref={el => {
              panelEl = el
            }}
            class={cn('ew-tour__panel', !rect() && 'ew-tour__panel--center', local.class)}
            style={rect() ? panelStyle() : undefined}
            tabindex={-1}
          >
            <Show when={step()?.cover}>{cover => <div class="ew-tour__cover">{cover()}</div>}</Show>
            <div class="ew-tour__header">
              <div class="ew-tour__title">{step()?.title}</div>
              <Button
                size="sm"
                variant="ghost"
                class="ew-tour__close"
                aria-label={t.notification.close}
                onClick={() => local.onClose?.()}
              >
                <Icon name="close" size="xs" />
              </Button>
            </div>
            <Show when={step()?.description}>
              <div class="ew-tour__description">{step()!.description}</div>
            </Show>
            <div class="ew-tour__footer">
              <span class="ew-tour__progress">{t.tour.step(index() + 1, local.steps.length)}</span>
              <div class="ew-tour__actions">
                <Show when={index() > 0}>
                  <Button size="sm" onClick={prev}>
                    {t.tour.prev}
                  </Button>
                </Show>
                <Button size="sm" variant="primary" onClick={next}>
                  {index() === local.steps.length - 1 ? t.tour.finish : t.tour.next}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </Show>
  )
}
