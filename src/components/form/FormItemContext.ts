import { createContext, createEffect, onCleanup, useContext } from 'solid-js'
import { off, on } from '@ew-color-picker/utils'

/** FormItem 与内部控件共享的 id 上下文 / Id context shared between FormItem and its control */
export interface FormItemContextValue {
  /** 内部控件应使用的 id，与 label 的 for 对应 / Id the inner control should use, matching the label's for */
  controlId: string
  /** 标签元素的 id（有 label 时），供 radiogroup 等容器通过 aria-labelledby 关联 / Id of the label element when present, for aria-labelledby on containers such as radiogroup */
  labelId?: () => string | undefined
  /** 控件显式 id 覆盖 label 的 for，返回注销函数 / Override the label's for with an explicit control id; returns an unregister function */
  registerControlId?: (id: string) => () => void
}

export const FormItemContext = createContext<FormItemContextValue>()

export const useFormItemContext = () => useContext(FormItemContext)

/**
 * FormItem 下发给内部控件的字段绑定：FormItem 传了 name 时自动提供。
 * The field binding a FormItem hands to its control; provided automatically when the FormItem has a name.
 */
export interface FormItemField {
  name: string
  /** 读取表单里的实时值 / Read the live value from the form */
  value: () => unknown
  /** 写入值，并按 rules 的 trigger: 'input' 触发校验 / Write the value and validate when a rule uses trigger: 'input' */
  onInput: (value: unknown) => void
  /** 失焦校验 / Validate on blur */
  onBlur: () => void
  error: () => string | undefined
}

/** 没有 name 的 FormItem 显式下发 undefined，隔离外层的字段绑定 / A FormItem without a name provides undefined to isolate any outer binding */
export const FormItemFieldContext = createContext<FormItemField | undefined>()

/**
 * 控件读取 FormItem 的自动绑定。显式传入的 value / onChange 优先，
 * 这里只在未传时兜底，因此同一控件既可以手动绑定也能放进带 name 的 FormItem。
 * A control reads the FormItem auto-binding here. Explicit value / onChange win, so a control
 * can be hand-wired or dropped into a named FormItem without changing its own props.
 */
export const useFormItemField = () => useContext(FormItemFieldContext)

/**
 * 控件根节点的失焦转发：焦点真正移出整个控件时才校验，组合控件内部换焦点不触发。
 * Forward blur from a control root: validate only when focus leaves the whole control, so moving
 * focus between the inner parts of a composite control does not fire it.
 */
export const useFieldBlur = (
  root: () => HTMLElement | undefined,
  field: () => FormItemField | undefined,
) => {
  createEffect(() => {
    const el = root()
    const binding = field()
    if (!el || !binding) return
    const handle = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null
      if (next && el.contains(next)) return
      binding.onBlur()
    }
    on(el, 'focusout', handle as EventListener)
    onCleanup(() => off(el, 'focusout', handle as EventListener))
  })
}

/**
 * 把显式 id 注册给 FormItem，让 label 的 for 指向真实控件。
 * 多个控件同时注册时以第一个为准（组合控件里日期触发器先于时间触发器挂载）。
 * Register an explicit id with the FormItem so the label's for points at the real control.
 * When several controls register, the first one wins (in composite controls the date trigger mounts before the time trigger).
 */
export const useFormItemControlId = (id: () => string | undefined) => {
  const ctx = useFormItemContext()
  createEffect(() => {
    const value = id()
    if (!value || !ctx?.registerControlId) return
    onCleanup(ctx.registerControlId(value))
  })
}