import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { canUseDOM, resolveElement } from '../../utils/dom'
import { clamp } from '../../utils/number'

export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TourStep {
  /** 目标元素：CSS 选择器或返回元素的函数；缺省时面板居中 / Target element: a CSS selector or a function returning the element; the panel is centered when omitted */
  target?: string | (() => HTMLElement | null | undefined)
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

const resolveTarget = (target: TourStep['target']) => {
  if (!target) return null
  if (isString(target)) {
    return canUseDOM() ? document.querySelector<HTMLElement>(target) : null
  }
  return resolveElement(target)
}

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
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    document.addEventListener('keydown', onKeyDown)
    onCleanup(() => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('keydown', onKeyDown)
    })
  })

  const panelStyle = (): JSX.CSSProperties => {
    const box = rect()
    if (!box) return {}
    const gap = 12
    switch (step()?.placement ?? 'bottom') {
      case 'top':
        return {
          top: `${box.top - gap}px`,
          left: `${box.left + box.width / 2}px`,
          transform: 'translate(-50%, -100%)',
        }
      case 'left':
        return {
          top: `${box.top}px`,
          left: `${box.left - gap}px`,
          transform: 'translate(-100%, 0)',
        }
      case 'right':
        return {
          top: `${box.top}px`,
          left: `${box.left + box.width + gap}px`,
        }
      default:
        return {
          top: `${box.top + box.height + gap}px`,
          left: `${box.left + box.width / 2}px`,
          transform: 'translate(-50%, 0)',
        }
    }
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
