import { createMemo } from 'solid-js'
import { marked } from 'marked'
import changelogEn from '../../CHANGELOG.md?raw'
import changelogZh from '../../CHANGELOG.zh-CN.md?raw'
import type { Lang } from '../types'

/** 直接渲染仓库根目录的 CHANGELOG 文件，避免文档站再维护一份副本 */
const SOURCES: Record<Lang, string> = { zh: changelogZh, en: changelogEn }

/** 去掉文件级 H1，页面标题由组件渲染 */
const stripTitle = (source: string) => source.replace(/^#\s.*\n+/, '')

export function Changelog(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const html = createMemo(() => marked.parse(stripTitle(SOURCES[props.lang]), { async: false }) as string)

  return (
    <div class="doc-page">
      <h1>{t('更新日志', 'Changelog')}</h1>
      <p class="doc-lead">
        {t(
          '记录每个版本的新增、变更与升级；完整提交记录见 GitHub 仓库。',
          'New features, changes and upgrades per release. See the GitHub repository for the full commit history.',
        )}
      </p>
      {/* 内容来自 CHANGELOG.md / CHANGELOG.zh-CN.md，渲染前已去掉 H1 */}
      <div class="doc-changelog" innerHTML={html()} />
      <p class="doc-note">
        <a
          href={`https://github.com/eveningwater/ew-solid-ui/blob/main/${props.lang === 'zh' ? 'CHANGELOG.zh-CN.md' : 'CHANGELOG.md'}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('查看源文件', 'View source')}
        </a>
      </p>
    </div>
  )
}
