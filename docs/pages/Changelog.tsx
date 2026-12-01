import { For, Show } from 'solid-js'
import { StatusBadge } from 'ew-solid-ui'
import type { Lang } from '../types'

interface ReleaseItem {
  zh: string
  en: string
}

interface ReleaseSection {
  zh: string
  en: string
  items: ReleaseItem[]
}

interface Release {
  version: string
  date?: string
  /** 未发布的最新版本 */
  unreleased?: boolean
  sections: ReleaseSection[]
}

const item = (zh: string, en: string): ReleaseItem => ({ zh, en })

/** 与仓库根目录的 CHANGELOG.md 保持一致 */
const RELEASES: Release[] = [
  {
    version: '0.0.5',
    unreleased: true,
    sections: [
      {
        zh: '新增',
        en: 'Added',
        items: [
          item(
            '新增 43 个内置图标，图标总数达到 123（120 个 24×24 描边图标 + 3 个品牌图标）：数据报表、组织账号、交易电商、设备网络、文件编辑、媒体与其它，另含 GitHub / Gitee / GitCode 品牌图标',
            'Added 43 icons (123 in total: 120 24×24 line icons + 3 brand marks): analytics, organization, commerce, devices, files, media and more, plus GitHub / Gitee / GitCode brand marks',
          ),
          item(
            '文档站图标墙为 0.0.5 新增图标加版本角标',
            'The docs icon wall now tags icons added in 0.0.5 with a version badge',
          ),
          item('新增更新日志：仓库 CHANGELOG.md 与文档站「更新日志」页', 'Added a changelog: CHANGELOG.md and this page'),
        ],
      },
      {
        zh: '变更',
        en: 'Changed',
        items: [
          item(
            'Collapse、Menu、Dropdown、Tabs、Tree、Carousel 的整行条目与图标按钮统一复用 Button，不再手写原生 button，原有 hover / focus-visible / disabled 表现保持不变',
            'Collapse, Menu, Dropdown, Tabs, Tree and Carousel now reuse Button for row items and icon buttons instead of raw <button>, keeping the existing hover / focus-visible / disabled behavior',
          ),
          item(
            'Button 新增 id、tabindex、aria-controls、onKeyDown 透传，支持标签页的 roving tabindex 与方向键导航',
            'Button now forwards id, tabindex, aria-controls and onKeyDown to support roving tabindex and arrow-key navigation',
          ),
        ],
      },
      {
        zh: '依赖升级',
        en: 'Upgraded',
        items: [item('ew-color-picker 与 @ew-color-picker/* 全量升级到 2.0.23', 'ew-color-picker and @ew-color-picker/* upgraded to 2.0.23')],
      },
      {
        zh: '文档',
        en: 'Docs',
        items: [
          item(
            '中英文 README 重构：新增目录、扩展包表、环境要求，图标章节按用途分组并标注新增版本',
            'Rewrote both READMEs: table of contents, packages table, requirements, and an icon section grouped by purpose with version marks',
          ),
          item('中文 README 补齐 ProComponents / JSON Schema Form / 图标章节，修正过期信息', 'Filled the missing ProComponents / JSON Schema Form / Icons chapters in the Chinese README'),
          item('补齐 MIT LICENSE', 'Added the MIT LICENSE file'),
        ],
      },
    ],
  },
  {
    version: '0.0.4',
    date: '2026-11-30',
    sections: [
      {
        zh: '新增',
        en: 'Added',
        items: [item('SliderCaptcha 滑块验证码组件', 'SliderCaptcha component'), item('SharePoster 分享海报组件', 'SharePoster component')],
      },
      {
        zh: '文档',
        en: 'Docs',
        items: [
          item('组件数量更正为 93（不含 pro / bits / charts 扩展包）', 'Component count corrected to 93 (excluding the pro / bits / charts packages)'),
          item('文档站新增 admin 在线演示入口', 'Added an entry for the online admin demo'),
        ],
      },
    ],
  },
  {
    version: '0.0.3',
    date: '2026-11-30',
    sections: [
      {
        zh: '新增',
        en: 'Added',
        items: [
          item(
            '新增 ew-solid-ui-admin 一站式后台方案包：AdminLayout、登录态 createAuth、CRUD / 表单 / 详情 / 异常页、路由适配',
            'Added the ew-solid-ui-admin package: AdminLayout, createAuth, CRUD / form / detail / exception pages and a router adapter',
          ),
          item(
            'Playground 内嵌在线编辑器（ew-iframe-editor），切换示例时注入对应的 Solid TypeScript 代码',
            'Playground embeds an online editor (ew-iframe-editor) and injects the matching Solid TypeScript code per sample',
          ),
        ],
      },
      {
        zh: '文档',
        en: 'Docs',
        items: [item('线上示例页发布地址更新', 'Updated the online examples URL'), item('新增后台方案与 CLI 指南入口', 'Added admin and CLI guide entries')],
      },
    ],
  },
  {
    version: '0.0.2',
    date: '2026-11-30',
    sections: [
      {
        zh: '变更',
        en: 'Changed',
        items: [
          item('@ew-color-picker/* 依赖统一到 2.0.18', '@ew-color-picker/* dependencies aligned to 2.0.18'),
          item('在线编辑器资源改为从 npm 加载，默认 CDN 指向 GitHub Pages', 'Editor assets are loaded from npm, with the default CDN on GitHub Pages'),
        ],
      },
    ],
  },
  {
    version: '0.0.1',
    date: '2026-11-30',
    sections: [
      {
        zh: '新增',
        en: 'Added',
        items: [
          item(
            '首个版本：完整 Solid.js 组件库，包含组件、5 套主题、中英文案、headless hooks 与纯函数工具',
            'First release: the complete Solid.js component library with components, 5 themes, zh/en copy, headless hooks and pure utils',
          ),
        ],
      },
    ],
  },
]

export function Changelog(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  return (
    <div class="doc-page">
      <h1>{t('更新日志', 'Changelog')}</h1>
      <p class="doc-lead">
        {t(
          '记录每个版本的新增、变更与升级；完整提交记录见 GitHub 仓库。',
          'New features, changes and upgrades per release. See the GitHub repository for the full commit history.',
        )}
      </p>

      <For each={RELEASES}>
        {release => (
          <section class="doc-release">
            <div class="doc-release__head">
              <h2>v{release.version}</h2>
              <Show when={release.unreleased}>
                <StatusBadge label={t('未发布', 'Unreleased')} tone="primary" />
              </Show>
              <Show when={release.date}>
                <span class="doc-note">{release.date}</span>
              </Show>
            </div>
            <For each={release.sections}>
              {section => (
                <div class="doc-release__section">
                  <h3>{t(section.zh, section.en)}</h3>
                  <ul class="doc-release__list">
                    <For each={section.items}>{entry => <li>{t(entry.zh, entry.en)}</li>}</For>
                  </ul>
                </div>
              )}
            </For>
          </section>
        )}
      </For>

      <p class="doc-note">
        <a href="https://github.com/eveningwater/ew-solid-ui/commits/main" target="_blank" rel="noreferrer">
          {t('查看全部提交', 'Browse all commits')}
        </a>
      </p>
    </div>
  )
}
