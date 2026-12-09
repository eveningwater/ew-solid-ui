import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const styleDir = dirname(fileURLToPath(import.meta.url))
const indexCss = readFileSync(resolve(styleDir, 'index.css'), 'utf8')
const imports = [...indexCss.matchAll(/@import\s+'([^']+)'/g)].map(match => match[1])

describe('样式入口', () => {
  it('全量入口引用的样式文件都存在', () => {
    expect(imports.length).toBeGreaterThan(0)
    expect(imports.filter(path => !existsSync(resolve(styleDir, path)))).toEqual([])
  })

  it('主题切换器的 vendor 样式已接入并带作用域前缀', () => {
    expect(imports).toContain('./vendor/ew-color-picker-theme.css')
    const themeCss = readFileSync(resolve(styleDir, 'vendor/ew-color-picker-theme.css'), 'utf8')
    expect(themeCss).toContain('.ewcp-theme-scope')
  })
})