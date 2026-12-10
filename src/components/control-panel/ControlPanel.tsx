import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
  type JSX,
} from 'solid-js'
import { isNumber, off, on } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Drawer } from '../drawer'
import { Icon } from '../icon'
import { Popover } from '../popover'
import { Switch as ToggleSwitch } from '../switch'
import { Slider } from '../slider'
import { Select } from '../select'
import { Segmented } from '../segmented'
import { NumberInput } from '../number-input'
import { ColorPicker } from '../color-picker'
import { useStorage } from '../../headless/useStorage'
import { useDismiss } from '../../headless/useDismiss'
import { useHotkey } from '../../headless/useHotkey'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 控制面板里单个字段的值 / Value of a single control field */
export type ControlPanelValue = boolean | number | string

/** 行布局选项 / Row layout options */
export interface ControlPanelRowLayout {
  /** 行布局：inline 左右两列（默认），stacked 标签在上、控件占满整行 / Row layout: inline two columns (default), stacked label above a full-width control */
  layout?: 'inline' | 'stacked'
  /** 标签列宽（仅 inline），数字按 px / Label column width (inline only); numbers are px */
  labelWidth?: number | string
  /** 控件列宽（仅 inline），数字按 px / Control column width (inline only); numbers are px */
  controlWidth?: number | string
}

/** 面板的 section 行（标题）/ A section row of the panel (heading) */
export type ControlPanelRow = ControlPanelRowLayout &
  (
  | {
      type: 'heading'
      label: string
      /** 允许点击标题折叠该组后续行 / Lets the heading collapse the rows that follow it */
      collapsible?: boolean
      /** 初始折叠状态，默认展开 / Initial collapsed state, expanded by default */
      collapsed?: boolean
    }
  | { type: 'toggle'; key: string; label: string; value?: boolean; description?: string }
  | {
      type: 'range'
      key: string
      label: string
      min?: number
      max?: number
      step?: number
      value?: number
      unit?: string
      /** 自定义数值文案，例如 1.15× 或 85 mm / Custom value text such as 1.15× or 85 mm */
      format?: (value: number) => string
      /** 刻度点，label 省略时显示数值 / Tick marks; the label falls back to the value */
      marks?: { value: number; label?: string }[]
    }
  | {
      type: 'select'
      key: string
      label: string
      options: { label: string; value: string }[]
      value?: string
    }
  | {
      type: 'segmented'
      key: string
      label: string
      options: { label: string; value: string }[]
      value?: string
      /** 每个选项的最小宽度（px），窄面板里避免被省略号截断 / Minimum option width in px so narrow panels do not truncate labels */
      minItemWidth?: number
    }
  | {
      type: 'color'
      key: string
      label: string
      value?: string
      /** 色板；提供后直接点选，否则退回取色器 / Swatches for direct picking; falls back to the color picker when empty */
      palette?: string[]
    }
  | {
      type: 'number'
      key: string
      label: string
      min?: number
      max?: number
      step?: number
      value?: number
      unit?: string
    }
  | {
      type: 'action'
      key?: string
      label: string
      /** 仅展示的按键提示 / Display-only key hint */
      kbd?: string
      /** 实际绑定的快捷键，如 'mod+k'、's'；与 kbd 分开维护 / Bound hotkey such as 'mod+k' or 's', separate from kbd */
      hotkey?: string
      onClick?: (values: Record<string, ControlPanelValue>) => void
    }
  )

export interface ControlPanelProps {
  schema: ControlPanelRow[]
  /** 外部受控值，优先级高于内部状态与持久值 / Externally controlled values, beating internal state and persisted values */
  values?: Record<string, ControlPanelValue>
  onChange?: (key: string, value: ControlPanelValue) => void
  /** 重置后回调，便于同步外部状态或受控值 / Fired after reset so external state or controlled values can follow */
  onReset?: () => void
  /** 传入后才持久化；属于创建期选项 / Only persists when provided; a creation-time option */
  storageKey?: string
  title?: string
  /** 重置按钮文案，默认取 locale.controlPanel.reset / Reset button text, defaulting to locale.controlPanel.reset */
  resetLabel?: string
  /** 展示形态：inline 静态面板（默认）、popover 浮层、drawer 抽屉 / Display mode: inline (default), popover or drawer */
  mode?: 'inline' | 'popover' | 'drawer'
  /** 浮层/抽屉模式下触发按钮的内容，默认使用本地化标题 / Trigger content in popover/drawer modes, defaulting to the localized title */
  trigger?: JSX.Element
  /** popover 在窄屏自动切为 drawer，默认 true / Popover switches to a drawer on narrow screens, defaults to true */
  drawerOnMobile?: boolean
  /** 窄屏断点（px），默认 640 / Narrow-screen breakpoint in pixels, defaults to 640 */
  mobileBreakpoint?: number
  class?: string
}

/** 面板实例计数：没有 storageKey 时生成一次性 key，避免多个面板互相覆盖 / Panel counter: unique keys keep multiple panels from overwriting each other */
let panelSeed = 0

/** 数字按 px、字符串原样输出 / Numbers become px while strings pass through */
const toCssSize = (value?: number | string) =>
  value === undefined ? undefined : isNumber(value) ? `${value}px` : value

/** 单行的栅格列宽；stacked 不写内联列宽 / Grid columns of one row; stacked rows keep no inline columns */
const rowColumns = (row: ControlPanelRowLayout): JSX.CSSProperties | undefined => {
  if (row.layout === 'stacked') return undefined
  const label = toCssSize(row.labelWidth)
  const control = toCssSize(row.controlWidth)
  if (label === undefined && control === undefined) return undefined
  return {
    'grid-template-columns': `${label ?? 'minmax(0, 1fr)'} ${control ?? 'minmax(0, 1fr)'}`,
  }
}

/** 行类名：统一叠加 stacked / Row class, adding the stacked modifier when needed */
const rowClass = (row: ControlPanelRow, extra?: string) =>
  cn('ew-control-panel__row', extra, row.layout === 'stacked' && 'ew-control-panel__row--stacked')

/** 某一行的默认值 / Default value of one row */
const rowDefault = (row: ControlPanelRow): ControlPanelValue | undefined => {
  if (row.type === 'toggle') return row.value ?? false
  if (row.type === 'range') return row.value ?? row.min ?? 0
  if (row.type === 'number') return row.value ?? row.min ?? 0
  if (row.type === 'select' || row.type === 'segmented')
    return row.value ?? row.options[0]?.value ?? ''
  if (row.type === 'color') return row.value ?? row.palette?.[0] ?? ''
  return undefined
}

/** 从 schema 收集全部默认值 / Collect every default value from the schema */
const collectDefaults = (schema: ControlPanelRow[]) => {
  const defaults: Record<string, ControlPanelValue> = {}
  for (const row of schema) {
    if (row.type === 'heading' || row.type === 'action') continue
    defaults[row.key] = rowDefault(row) as ControlPanelValue
  }
  return defaults
}

/**
 * 控制面板：由 schema 描述的紧凑调参面板，toggle / range / select 分别复用 Switch / Slider / Select。
 * Control panel: a compact tuning panel described by a schema; toggle, range and select
 * reuse the Switch, Slider and Select components.
 */
export function ControlPanel(props: ControlPanelProps) {
  const [local] = splitProps(props, [
    'schema',
    'values',
    'onChange',
    'onReset',
    'storageKey',
    'title',
    'resetLabel',
    'mode',
    'trigger',
    'drawerOnMobile',
    'mobileBreakpoint',
    'class',
  ])

  const t = useLocale()

  const [open, setOpen] = createSignal(false)
  const [narrow, setNarrow] = createSignal(false)
  const mode = () => local.mode ?? 'inline'
  const isDrawer = () =>
    mode() === 'drawer' || (mode() === 'popover' && narrow() && local.drawerOnMobile !== false)

  onMount(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia(`(max-width: ${local.mobileBreakpoint ?? 640}px)`)
    const sync = () => setNarrow(query.matches)
    sync()
    on(query, 'change', sync)
    onCleanup(() => off(query, 'change', sync))
  })

  const { setRootRef } = useDismiss({
    enabled: () => mode() === 'popover' && !isDrawer() && open(),
    onDismiss: () => setOpen(false),
    // 浮层内容由 Popover portal 到 body，下拉面板也可能挂到 body，按类名一起豁免 / Popover portals its content and Select may portal its dropdown, so exempt both
    ignoreSelector: '.ew-popover-popper, .ewcp-select',
  })

  const defaults = () => collectDefaults(local.schema)
  // ew-responsive-store 没有禁用选项，因此没有 storageKey 时用实例唯一 key 且不主动写值
  // ew-responsive-store has no disable option, so without storageKey a unique per-instance key is used and never written
  const storageKey = local.storageKey ?? `ew-control-panel-${++panelSeed}`
  const storage = useStorage<Record<string, ControlPanelValue>>(storageKey, defaults())
  const [inner, setInner] = createSignal<Record<string, ControlPanelValue>>({})
  const [collapsed, setCollapsed] = createSignal<Record<number, boolean>>({})

  /** 可折叠分组是否收起 / Whether a collapsible group is collapsed */
  const isCollapsed = (index: number) => {
    const row = local.schema[index]
    if (row?.type !== 'heading' || !row.collapsible) return false
    return collapsed()[index] ?? row.collapsed ?? false
  }

  const toggleGroup = (index: number) =>
    setCollapsed(previous => ({ ...previous, [index]: !isCollapsed(index) }))

  /** 某一行是否被所属可折叠分组隐藏；标题行自身始终可见 / Whether a row is hidden by its collapsible group; headings always stay visible */
  const isRowHidden = (index: number) => {
    if (local.schema[index]?.type === 'heading') return false
    for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
      const row = local.schema[cursor]
      if (row.type === 'heading') return isCollapsed(cursor)
    }
    return false
  }

  /** 持久值按当前 schema 过滤后合并到默认值上，避免 schema 变更后缺字段 / Persisted values are filtered by the current schema before merging, so schema changes never leave gaps */
  const stored = () => {
    const merged = defaults()
    const persisted = storage.value() ?? {}
    for (const key of Object.keys(merged)) {
      const value = persisted[key]
      if (value !== undefined) merged[key] = value
    }
    return merged
  }

  const valueOf = (key: string) => local.values?.[key] ?? inner()[key] ?? stored()[key]

  /** action 行拿到的完整快照 / Full snapshot handed to action rows */
  const snapshot = () => {
    const values = stored()
    for (const row of local.schema) {
      if (row.type === 'heading' || row.type === 'action') continue
      values[row.key] = valueOf(row.key) as ControlPanelValue
    }
    return values
  }

  const update = (key: string, value: ControlPanelValue) => {
    setInner(previous => ({ ...previous, [key]: value }))
    if (local.storageKey) storage.setValue({ ...stored(), [key]: value })
    local.onChange?.(key, value)
  }

  // action 行的 hotkey：kbd 只负责展示，绑定交给 useHotkey，避免两处维护
  // Action row hotkeys: kbd is display-only while useHotkey owns the actual binding
  const hotkeys: Record<string, () => void> = {}
  useHotkey(hotkeys, { preventDefault: true })
  createEffect(() => {
    for (const key of Object.keys(hotkeys)) delete hotkeys[key]
    for (const row of local.schema) {
      if (row.type === 'action' && row.hotkey) {
        hotkeys[row.hotkey] = () => row.onClick?.(snapshot())
      }
    }
  })

  const reset = () => {
    setInner({})
    if (local.storageKey) storage.remove()
    local.onReset?.()
  }

  const renderRow = (row: ControlPanelRow, index: number) => {
    if (row.type === 'heading') {
      if (!row.collapsible) {
        return <div class="ew-control-panel__heading">{row.label}</div>
      }
      return (
        <Button
          variant="plain"
          class="ew-control-panel__heading ew-control-panel__heading--button"
          aria-expanded={!isCollapsed(index)}
          onClick={() => toggleGroup(index)}
        >
          <Icon
            name="chevron-down"
            size="xs"
            class={cn(
              'ew-control-panel__chevron',
              isCollapsed(index) && 'ew-control-panel__chevron--collapsed',
            )}
          />
          {row.label}
        </Button>
      )
    }

    if (row.type === 'action') {
      return (
        <div class="ew-control-panel__row ew-control-panel__row--action">
          <Button
            variant="default"
            size="sm"
            class="ew-control-panel__action"
            onClick={() => row.onClick?.(snapshot())}
          >
            {row.label}
          </Button>
          <Show when={row.kbd}>
            <kbd class="ew-control-panel__kbd">{row.kbd}</kbd>
          </Show>
        </div>
      )
    }

    if (row.type === 'toggle') {
      // 开关自身就是 <label>（vendor 输出），外层再包 label 会形成非法的嵌套 label，
      // 这里改成整行可点，并跳过源自开关内部的点击避免重复切换。
      // The switch is already a <label> (vendor markup), so wrapping the row in another
      // label would nest labels illegally; the row itself handles clicks instead and skips
      // clicks coming from the switch to avoid toggling twice.
      return (
        <div
          class={rowClass(row)}
          style={rowColumns(row)}
          onClick={event => {
            if ((event.target as HTMLElement).closest('.ew-switch')) return
            update(row.key, !(valueOf(row.key) === true))
          }}
        >
          <span class="ew-control-panel__label">
            {row.label}
            <Show when={row.description}>
              <span class="ew-control-panel__description">{row.description}</span>
            </Show>
          </span>
          <span class="ew-control-panel__control">
            <ToggleSwitch
              size="sm"
              aria-label={row.label}
              checked={valueOf(row.key) === true}
              onChange={checked => update(row.key, checked)}
            />
          </span>
        </div>
      )
    }

    if (row.type === 'range') {
      const min = () => row.min ?? 0
      const max = () => row.max ?? 100
      const current = () => Number(valueOf(row.key) ?? 0)
      const display = () => (row.format ? row.format(current()) : String(current()))
      const markPercent = (value: number) =>
        `${((value - min()) / (max() - min() || 1)) * 100}%`
      return (
        <label class={rowClass(row, 'ew-control-panel__row--wide')} style={rowColumns(row)}>
          <span class="ew-control-panel__label">{row.label}</span>
          <span class="ew-control-panel__control ew-control-panel__control--range">
            <span class="ew-control-panel__range">
              <Slider
                value={current()}
                min={min()}
                max={max()}
                step={row.step ?? 1}
                onChange={value => update(row.key, value)}
              />
              <Show when={row.marks?.length}>
                <span class="ew-control-panel__marks" aria-hidden="true">
                  <For each={row.marks}>
                    {mark => (
                      <span
                        class="ew-control-panel__mark"
                        style={{ left: markPercent(mark.value) }}
                      >
                        {mark.label ?? mark.value}
                      </span>
                    )}
                  </For>
                </span>
              </Show>
            </span>
            <span class="ew-control-panel__value">
              {display()}
              {row.unit ? <span class="ew-control-panel__unit">{row.unit}</span> : null}
            </span>
          </span>
        </label>
      )
    }

    if (row.type === 'segmented') {
      return (
        <div class={rowClass(row, 'ew-control-panel__row--wide')} style={rowColumns(row)}>
          <span class="ew-control-panel__label">{row.label}</span>
          <span class="ew-control-panel__control">
            <Segmented
              size="sm"
              options={row.options}
              value={String(valueOf(row.key) ?? '')}
              minItemWidth={row.minItemWidth}
              onChange={value => update(row.key, value)}
            />
          </span>
        </div>
      )
    }

    if (row.type === 'number') {
      return (
        <div class={rowClass(row)} style={rowColumns(row)}>
          <span class="ew-control-panel__label">{row.label}</span>
          <span class="ew-control-panel__control">
            <NumberInput
              size="small"
              aria-label={row.label}
              value={Number(valueOf(row.key) ?? 0)}
              min={row.min}
              max={row.max}
              step={row.step}
              onChange={value => value !== null && update(row.key, value)}
            />
            <Show when={row.unit}>
              <span class="ew-control-panel__unit">{row.unit}</span>
            </Show>
          </span>
        </div>
      )
    }

    if (row.type === 'color') {
      const palette = row.palette ?? []
      return (
        <div class={rowClass(row, 'ew-control-panel__row--wide')} style={rowColumns(row)}>
          <span class="ew-control-panel__label">{row.label}</span>
          <span
            class="ew-control-panel__control ew-control-panel__swatches"
            role="radiogroup"
            aria-label={row.label}
          >
            <Show
              when={palette.length > 0}
              fallback={
                <ColorPicker
                  value={String(valueOf(row.key) ?? '')}
                  onChange={value => update(row.key, value)}
                />
              }
            >
              <For each={palette}>
                {color => (
                  <span class="ew-control-panel__swatch" style={{ '--swatch-color': color }}>
                    <Button
                      variant="plain"
                      shape="circle"
                      size="sm"
                      role="radio"
                      aria-checked={String(valueOf(row.key)) === color}
                      aria-label={color}
                      onClick={() => update(row.key, color)}
                    />
                  </span>
                )}
              </For>
            </Show>
          </span>
        </div>
      )
    }

    return (
      <div class={rowClass(row, 'ew-control-panel__row--wide')} style={rowColumns(row)}>
        <span class="ew-control-panel__label">{row.label}</span>
        <span class="ew-control-panel__control">
          <Select
            size="sm"
            value={String(valueOf(row.key) ?? '')}
            options={row.options}
            onSelect={value => update(row.key, value)}
            // 下拉触发器由 vendor 生成，可访问名称通过透传属性补上
            // The dropdown trigger is vendor-generated, so its accessible name comes from forwarded attributes
            vendorOptions={{ attrs: { 'aria-label': row.label } }}
          />
        </span>
      </div>
    )
  }

  const panel = (showHeader: boolean) => (
    <div
      class={cn(
        'ew-control-panel',
        mode() !== 'inline' && 'ew-control-panel--overlay',
        isDrawer() && 'ew-control-panel--drawer',
        local.class,
      )}
    >
      <Show when={showHeader && local.title}>
        <div class="ew-control-panel__header">
          <h3 class="ew-control-panel__title">{local.title}</h3>
        </div>
      </Show>
      <div class="ew-control-panel__rows">
        <For each={local.schema}>
          {(row, index) => (
            <Show when={!isRowHidden(index())}>{renderRow(row, index())}</Show>
          )}
        </For>
      </div>
      <div class="ew-control-panel__footer">
        <Button
          variant="default"
          size="sm"
          class="ew-control-panel__reset"
          onClick={reset}
        >
          {local.resetLabel ?? t.controlPanel.reset}
        </Button>
      </div>
    </div>
  )

  const triggerButton = () => (
    <Button
      variant="default"
      size="sm"
      class="ew-control-panel__trigger"
      aria-haspopup="dialog"
      aria-expanded={open()}
      aria-label={t.controlPanel.toggle}
      onClick={() => {
        // popover 由 Tooltip 的点击触发负责开合，避免同一次点击被切换两次 / Let Tooltip own the popover toggle so one click is not applied twice
        if (isDrawer()) setOpen(value => !value)
      }}
    >
      {local.trigger ?? t.controlPanel.title}
    </Button>
  )

  return (
    <Switch>
      <Match when={mode() === 'inline'}>{panel(true)}</Match>
      <Match when={isDrawer()}>
        {triggerButton()}
        <Drawer
          open={open()}
          onClose={() => setOpen(false)}
          title={local.title ?? t.controlPanel.title}
          placement="bottom"
        >
          {panel(false)}
        </Drawer>
      </Match>
      <Match when={mode() === 'popover'}>
        <div class="ew-control-panel__anchor" ref={el => setRootRef(el)}>
          <Popover
            content={panel(true)}
            open={open()}
            onOpenChange={setOpen}
            placement="bottom"
            showArrow={false}
          >
            {triggerButton()}
          </Popover>
        </div>
      </Match>
    </Switch>
  )
}