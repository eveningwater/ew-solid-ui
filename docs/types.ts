import type { JSX } from 'solid-js'

export type Lang = 'zh' | 'en'
export type DocGroup =
  | 'guide'
  | 'basic'
  | 'layout'
  | 'form'
  | 'data'
  | 'charts'
  | 'bits'
  | 'pro'
  | 'feedback'
  | 'ai'
  | 'media'

export interface Localized {
  zh: string
  en: string
}

export interface PropRow {
  name: string
  type: string
  default?: string
  desc: Localized
}

/** 一个示例区块：标题 + 可运行示例 + 对应源码 */
export interface DocDemo {
  title: Localized
  desc?: Localized
  /** 该示例对应的新增版本，例如 '0.0.9'，渲染为标题旁角标 / Version that introduced this demo, e.g. '0.0.9', rendered as a badge next to the title */
  since?: string
  demo: () => JSX.Element
  code: string
}

export interface DocEntry {
  id: string
  group: DocGroup
  name: Localized
  desc: Localized
  /** 版本标记，例如「0.0.4 新增」，渲染在标题旁 */
  badge?: Localized
  /** 展示在「代码」区块的示例源码 */
  code: string
  /** 可运行的示例；纯指南页不需要 */
  demo?: () => JSX.Element
  /** 额外的示例区块，按顺序渲染在基础示例之后 */
  demos?: DocDemo[]
  props?: PropRow[]
  /** 上游 / 完整 API 文档地址，渲染在 API 表格下方 */
  more?: { href: string; label?: Localized }
}

export const pick = (value: Localized, lang: Lang): string => value[lang]
