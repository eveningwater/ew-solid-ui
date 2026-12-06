import { For, Show, createEffect, createSignal, splitProps } from 'solid-js'
import { Button } from '../button'
import { Switch } from '../switch'
import { Slider } from '../slider'
import { Select } from '../select'
import { useStorage } from '../../headless/useStorage'
import { useHotkey } from '../../headless/useHotkey'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 控制面板里单个字段的值 / Value of a single control field */
export type ControlPanelValue = boolean | number | string

/** 面板的 section 行（标题）/ A section row of the panel (heading) */
export type ControlPanelRow =
  | { type: 'heading'; label: string }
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
    }
  | {
      type: 'select'
      key: string
      label: string
      options: { label: string; value: string }[]
      value?: string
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

export interface ControlPanelProps {
  schema: ControlPanelRow[]
  /** 外部受控值，优先级高于内部状态与持久值 / Externally controlled values, beating internal state and persisted values */
  values?: Record<string, ControlPanelValue>
  onChange?: (key: string, value: ControlPanelValue) => void
  /** 传入后才持久化；属于创建期选项 / Only persists when provided; a creation-time option */
  storageKey?: string
  title?: string
  /** 重置按钮文案，默认取 locale.controlPanel.reset / Reset button text, defaulting to locale.controlPanel.reset */
  resetLabel?: string
  class?: string
}

/** 面板实例计数：没有 storageKey 时生成一次性 key，避免多个面板互相覆盖 / Panel counter: unique keys keep multiple panels from overwriting each other */
let panelSeed = 0

/** 某一行的默认值 / Default value of one row */
const rowDefault = (row: ControlPanelRow): ControlPanelValue | undefined => {
  if (row.type === 'toggle') return row.value ?? false
  if (row.type === 'range') return row.value ?? row.min ?? 0
  if (row.type === 'select') return row.value ?? row.options[0]?.value ?? ''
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
    'storageKey',
    'title',
    'resetLabel',
    'class',
  ])

  const t = useLocale()

  const defaults = () => collectDefaults(local.schema)
  // ew-responsive-store 没有禁用选项，因此没有 storageKey 时用实例唯一 key 且不主动写值
  // ew-responsive-store has no disable option, so without storageKey a unique per-instance key is used and never written
  const storageKey = local.storageKey ?? `ew-control-panel-${++panelSeed}`
  const storage = useStorage<Record<string, ControlPanelValue>>(storageKey, defaults())
  const [inner, setInner] = createSignal<Record<string, ControlPanelValue>>({})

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
  }

  const renderRow = (row: ControlPanelRow) => {
    if (row.type === 'heading') {
      return <div class="ew-control-panel__heading">{row.label}</div>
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
      // 用原生 label 包裹，隐式关联到开关按钮，读屏能读出字段名
      // A native label wraps the row and implicitly labels the switch button, so screen readers announce the field name
      return (
        <label class="ew-control-panel__row">
          <span class="ew-control-panel__label">
            {row.label}
            <Show when={row.description}>
              <span class="ew-control-panel__description">{row.description}</span>
            </Show>
          </span>
          <span class="ew-control-panel__control">
            <Switch
              size="sm"
              checked={valueOf(row.key) === true}
              onChange={checked => update(row.key, checked)}
            />
          </span>
        </label>
      )
    }

    if (row.type === 'range') {
      return (
        <label class="ew-control-panel__row ew-control-panel__row--wide">
          <span class="ew-control-panel__label">{row.label}</span>
          <span class="ew-control-panel__control">
            <Slider
              value={Number(valueOf(row.key) ?? 0)}
              min={row.min ?? 0}
              max={row.max ?? 100}
              step={row.step ?? 1}
              onChange={value => update(row.key, value)}
            />
            <span class="ew-control-panel__value">
              {valueOf(row.key)}
              {row.unit ? <span class="ew-control-panel__unit">{row.unit}</span> : null}
            </span>
          </span>
        </label>
      )
    }

    return (
      <div class="ew-control-panel__row ew-control-panel__row--wide">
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

  return (
    <div class={cn('ew-control-panel', local.class)}>
      <Show when={local.title}>
        <div class="ew-control-panel__header">
          <h3 class="ew-control-panel__title">{local.title}</h3>
        </div>
      </Show>
      <div class="ew-control-panel__rows">
        <For each={local.schema}>{row => renderRow(row)}</For>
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
}