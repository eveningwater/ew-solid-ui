import { createContext, useContext } from 'solid-js'

/** FormItem 与内部控件共享的 id 上下文 / Id context shared between FormItem and its control */
export interface FormItemContextValue {
  /** 内部控件应使用的 id，与 label 的 for 对应 / Id the inner control should use, matching the label's for */
  controlId: string
}

export const FormItemContext = createContext<FormItemContextValue>()

export const useFormItemContext = () => useContext(FormItemContext)