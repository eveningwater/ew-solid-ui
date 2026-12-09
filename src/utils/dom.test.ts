import { afterEach, describe, expect, it } from 'vitest'
import { resolveElement } from './dom'

describe('resolveElement', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('解析选择器字符串 / resolves a selector string', () => {
    document.body.innerHTML = '<div id="host"></div>'
    expect(resolveElement('#host')).toBe(document.querySelector('#host'))
  })

  it('解析元素与访问器 / resolves elements and accessors', () => {
    const el = document.createElement('div')
    expect(resolveElement(el)).toBe(el)
    expect(resolveElement(() => el)).toBe(el)
  })

  it('未命中或为空时返回 undefined / returns undefined for misses and empty targets', () => {
    expect(resolveElement('#missing')).toBeUndefined()
    expect(resolveElement('#')).toBeUndefined()
    expect(resolveElement(null)).toBeUndefined()
    expect(resolveElement(() => null)).toBeUndefined()
  })
})