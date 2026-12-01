import { Button, Icon } from 'ew-solid-ui'
import type { Lang } from '../types'

/** 仓库地址：顶栏、落地页与侧栏的统一来源 */
export const GITHUB_URL = 'https://github.com/eveningwater/ew-solid-ui'

export interface GitHubLinkProps {
  lang: Lang
  /** 按钮尺寸：顶栏用 sm，首页主视觉用 lg */
  size?: 'sm' | 'lg'
  class?: string
}

/**
 * GitHub 源码入口：品牌图标 + 文案的深色胶囊按钮。
 * 放在顶栏与首页主视觉里比普通文字链更显眼，深浅主题下都能保持足够对比度。
 */
export function GitHubLink(props: GitHubLinkProps) {
  return (
    <Button
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer"
      size={props.size ?? 'sm'}
      variant="default"
      class={`doc-github${props.class ? ` ${props.class}` : ''}`}
      aria-label={
        props.lang === 'zh' ? '在 GitHub 查看 ew-solid-ui 源码' : 'View ew-solid-ui source on GitHub'
      }
    >
      <Icon name="github" size={15} />
      <span class="doc-github__label">GitHub</span>
    </Button>
  )
}
