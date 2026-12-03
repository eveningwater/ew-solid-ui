import { describe, expect, it } from 'vitest'
import type { RouteRecord, ThemeConfig } from '../types'
import { resolvePrevNext } from './nav'

const route = (path: string, locale = 'root'): RouteRecord => ({
  path,
  locale,
  layout: 'doc',
  file: `/content${path}.md`,
})

/** 扫描结果按路径字母序，和侧栏展示顺序无关 */
const routes = [
  route('/guide/component-pages'),
  route('/guide/configuration'),
  route('/guide/getting-started'),
  route('/guide/plugins'),
  route('/guide/theming'),
  route('/guide/writing'),
]

const themeConfig: ThemeConfig = {
  sidebar: {
    '/guide/': [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: '配置参考', link: '/guide/configuration' },
          { text: '编写内容', link: '/guide/writing' },
          { text: '组件文档页', link: '/guide/component-pages' },
          { text: '主题', link: '/guide/theming' },
          { text: '插件', link: '/guide/plugins' },
        ],
      },
    ],
  },
}

describe('resolvePrevNext', () => {
  it('follows the sidebar order instead of the path order', () => {
    const start = resolvePrevNext(themeConfig, routes, routes[2], '/')
    expect(start.prev).toBeUndefined()
    expect(start.next?.path).toBe('/guide/configuration')

    const configuration = resolvePrevNext(themeConfig, routes, routes[1], '/')
    expect(configuration.prev?.path).toBe('/guide/getting-started')
    expect(configuration.next?.path).toBe('/guide/writing')

    const plugins = resolvePrevNext(themeConfig, routes, routes[3], '/')
    expect(plugins.prev?.path).toBe('/guide/theming')
    expect(plugins.next).toBeUndefined()
  })

  it('flattens nested sidebar groups', () => {
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [
          {
            text: '开始',
            items: [
              { text: '安装', link: '/guide/getting-started' },
              { text: '进阶', items: [{ text: '配置', link: '/guide/configuration' }] },
            ],
          },
        ],
      },
    }

    expect(resolvePrevNext(config, routes, routes[1], '/').prev?.path).toBe('/guide/getting-started')
  })

  it('resolves locale-prefixed and locale-relative links', () => {
    const localeRoutes = [
      route('/zh/guide/getting-started', 'zh'),
      route('/zh/guide/configuration', 'zh'),
      route('/zh/guide/plugins', 'zh'),
    ]
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [
          {
            text: '指南',
            items: [
              { text: '快速开始', link: '/zh/guide/getting-started' },
              { text: '配置参考', link: '/guide/configuration' },
              { text: '插件', link: '/zh/guide/plugins' },
            ],
          },
        ],
      },
    }

    expect(resolvePrevNext(config, localeRoutes, localeRoutes[1], '/zh/').next?.path).toBe(
      '/zh/guide/plugins',
    )
  })

  it('falls back to path order when the route is not in a sidebar group', () => {
    const result = resolvePrevNext({ sidebar: {} }, routes, routes[2], '/')
    expect(result.prev?.path).toBe('/guide/configuration')
    expect(result.next?.path).toBe('/guide/plugins')
  })

  it('ignores external and unknown sidebar links', () => {
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [{ text: 'Guide', items: [{ text: 'GitHub', link: 'https://github.com/eveningwater/ew-solid-ui' }] }],
      },
    }

    const result = resolvePrevNext(config, routes, routes[2], '/')
    expect(result.prev?.path).toBe('/guide/configuration')
    expect(result.next?.path).toBe('/guide/plugins')
  })
})