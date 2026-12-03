import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { DocsConfig } from '../types'
import { resolveConfig, toRuntimeConfig } from './schema'

const roots: string[] = []

const createRoot = (locales: string[] = ['en', 'zh']): string => {
  const root = mkdtempSync(join(tmpdir(), 'ew-press-schema-'))
  roots.push(root)
  for (const dir of locales) mkdirSync(join(root, 'content', dir), { recursive: true })
  return root
}

const config = (overrides: Partial<DocsConfig> = {}): DocsConfig => ({
  title: 'Docs',
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
  },
  ...overrides,
})

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('resolveConfig defaults', () => {
  it('fills site, markdown and component docs defaults', () => {
    const resolved = resolveConfig(config(), createRoot())

    expect(resolved.base).toBe('/')
    expect(resolved.cleanUrls).toBe(true)
    expect(resolved.outDir).toBe(join(resolved.root, 'dist'))
    expect(resolved.markdown.theme).toEqual({ light: 'github-light', dark: 'github-dark' })
    expect(resolved.markdown.containers).toEqual(['tip', 'warning', 'danger', 'details'])
    expect(resolved.componentDocs).toMatchObject({
      dataDir: 'data',
      demosDir: 'demos',
      routePrefix: '/components/',
      propsTable: true,
      codeFromSource: false,
      versionBadge: true,
    })
    expect(resolved.plugins).toEqual([])
    expect(resolved.theme).toBe('default')
  })

  it('normalizes base with a trailing slash', () => {
    expect(resolveConfig(config({ base: '/docs' }), createRoot()).base).toBe('/docs/')
    expect(resolveConfig(config({ base: '/docs/' }), createRoot()).base).toBe('/docs/')
  })

  it('resolves locale base, dir and absolute content directory', () => {
    const resolved = resolveConfig(config(), createRoot())
    const [root, zh] = resolved.locales

    expect(root).toMatchObject({ key: 'root', base: '/', dir: 'en' })
    expect(zh).toMatchObject({ key: 'zh', base: '/zh/', dir: 'zh' })
    expect(zh.absDir).toBe(join(resolved.srcDir, 'zh'))
  })

  it('keeps locale theme config and merges theme defaults', () => {
    const resolved = resolveConfig(
      config({
        themeConfig: { nav: [{ text: 'Guide', link: '/guide/' }] },
        locales: {
          root: { label: 'English', lang: 'en', dir: 'en' },
          zh: {
            label: '简体中文',
            lang: 'zh-CN',
            dir: 'zh',
            base: '/zh/',
            themeConfig: { nav: [{ text: '指南', link: '/guide/' }] },
          },
        },
      }),
      createRoot(),
    )

    expect(resolved.locales[1].themeConfig.nav?.[0].text).toBe('指南')
    expect(resolved.themeConfig.outline).toEqual({ level: [2, 3], label: 'On this page' })
    expect(resolved.themeConfig.search).toEqual({})
    expect(resolved.themeConfig.sidebar).toEqual({})
  })

  it('serializes only the runtime subset for virtual modules', () => {
    const runtime = toRuntimeConfig(resolveConfig(config(), createRoot()))

    expect(runtime.title).toBe('Docs')
    expect(runtime.locales.map(locale => locale.base)).toEqual(['/', '/zh/'])
    expect(runtime).not.toHaveProperty('plugins')
    expect(runtime).not.toHaveProperty('vite')
  })
})

describe('resolveConfig validation', () => {
  it('rejects an empty title', () => {
    expect(() => resolveConfig(config({ title: ' ' }), createRoot())).toThrow(/title 不能为空/)
  })

  it('rejects a base without a leading slash', () => {
    expect(() => resolveConfig(config({ base: 'docs' }), createRoot())).toThrow(/base 必须以 \/ 开头/)
  })

  it('rejects a missing srcDir', () => {
    const root = mkdtempSync(join(tmpdir(), 'ew-press-schema-'))
    roots.push(root)

    expect(() => resolveConfig(config(), root)).toThrow(/srcDir 不存在或不是目录/)
  })

  it('rejects a missing locale directory', () => {
    expect(() => resolveConfig(config(), createRoot(['en']))).toThrow(/语言目录不存在/)
  })

  it('rejects an invalid sidebar shape', () => {
    expect(() =>
      resolveConfig(config({ themeConfig: { sidebar: { '/guide/': 'bad' as never } } }), createRoot()),
    ).toThrow(/themeConfig\.sidebar\["\/guide\/"\]/)
  })
})