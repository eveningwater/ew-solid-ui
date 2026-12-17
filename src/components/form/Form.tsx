import { createContext, splitProps, useContext, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import type { AnyFormInstance } from './useForm'

export type FormLayout = 'horizontal' | 'vertical' | 'inline'

export interface FormContextValue {
  form: AnyFormInstance
  layout: () => FormLayout
  labelWidth: () => string | undefined
  colon: () => boolean
  disabled: () => boolean
}

const FormContext = createContext<FormContextValue>()

export const useFormContext = () => useContext(FormContext)

export interface FormProps {
  /** createForm 的返回值，带任意泛型都可用 / The createForm instance; any generic instantiation fits */
  form: AnyFormInstance
  /** 布局，默认 horizontal / Layout; defaults to horizontal */
  layout?: FormLayout
  /** 标签宽度（horizontal / inline 生效） / Label width (applies to horizontal and inline layouts) */
  labelWidth?: string
  /** 标签后是否加冒号，默认 true / Whether to append a colon after the label; defaults to true */
  colon?: boolean
  /** 统一禁用子控件（通过 useFormContext 读取） / Disable child controls globally (read through useFormContext) */
  disabled?: boolean
  class?: string
  children: JSX.Element
}

/** 表单容器：提供布局上下文、拦截原生提交并统一触发校验 / Form container: provides the layout context, intercepts native submit and triggers validation uniformly */
export function Form(props: FormProps) {
  const [local] = splitProps(props, [
    'form',
    'layout',
    'labelWidth',
    'colon',
    'disabled',
    'class',
    'children',
  ])

  return (
    <FormContext.Provider
      value={{
        form: local.form,
        layout: () => local.layout ?? 'horizontal',
        labelWidth: () => local.labelWidth,
        colon: () => local.colon !== false,
        disabled: () => !!local.disabled,
      }}
    >
      <form
        class={cn('ew-form', `ew-form--${local.layout ?? 'horizontal'}`, local.class)}
        onSubmit={event => {
          event.preventDefault()
          local.form.submit()
        }}
      >
        {local.children}
      </form>
    </FormContext.Provider>
  )
}
