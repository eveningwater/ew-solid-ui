import { createContext, createEffect, onCleanup, useContext } from 'solid-js'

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