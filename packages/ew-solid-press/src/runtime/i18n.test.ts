import { describe, expect, it } from 'vitest'
import { createTranslator, isZh, pickLocalized } from './i18n'

describe('i18n', () => {
  it('picks the dictionary by language prefix', () => {
    expect(createTranslator('zh-CN')('search')).toBe('搜索')
    expect(createTranslator('zh')('onThisPage')).toBe('本页目录')
    expect(createTranslator('en')('menu')).toBe('Menu')
    expect(createTranslator('en-US')('menu')).toBe('Menu')
  })

  it('detects Chinese locales', () => {
    expect(isZh('zh-CN')).toBe(true)
    expect(isZh('zh')).toBe(true)
    expect(isZh('en-US')).toBe(false)
  })

  it('picks localized data fields', () => {
    const value = { zh: '中文', en: 'English' }
    expect(pickLocalized(value, 'zh-CN')).toBe('中文')
    expect(pickLocalized(value, 'en')).toBe('English')
  })
})