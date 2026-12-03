import { For, Show } from 'solid-js'
import { Anchor, Button, Icon, type AnchorItem } from 'ew-solid-ui'
import { useDocs, type TocItem } from 'ew-solid-press/runtime'

/** 把扁平大纲整理成 h2 为父、h3 为子的两级结构 */
const toAnchorItems = (items: TocItem[]): AnchorItem[] => {
  const roots: AnchorItem[] = []
  for (const item of items) {
    const node: AnchorItem = { key: item.id, title: item.text, href: `#${item.id}` }
    const parent = roots[roots.length - 1]
    if (item.level >= 3 && parent) {
      parent.children = [...(parent.children ?? []), node]
      continue
    }
    roots.push(node)
  }
  return roots
}

/** 右侧目录：滚动高亮、平滑跳转与层级缩进全部交给 ew-solid-ui 的 Anchor */
export const Aside = (props: { items: TocItem[] }) => {
  const docs = useDocs()
  const label = () => {
    const outline = docs.themeConfig.outline
    return outline === false ? '' : (outline?.label ?? docs.t('onThisPage'))
  }

  return (
    <aside class="ew-doc-aside">
      <Show when={label()}>
        <p class="ew-doc-aside__title">{label()}</p>
      </Show>
      <Anchor items={toAnchorItems(props.items)} offsetTop={80} class="ew-doc-toc" />
    </aside>
  )
}

export const Footer = () => {
  const docs = useDocs()
  const footer = () => docs.themeConfig.footer
  const socials = () => docs.themeConfig.socialLinks ?? []
  const links = () => footer()?.links ?? []

  return (
    <footer class="ew-doc-footer">
      <div class="ew-doc-footer__inner">
        <p>{footer()?.message ?? `${docs.config.title} · Built with ew-solid-press`}</p>
        <Show when={footer()?.copyright}>
          <p class="ew-doc-footer__copy">{footer()?.copyright}</p>
        </Show>
        <Show when={links().length}>
          <div class="ew-doc-footer__links">
            <span class="ew-doc-footer__links-label">{docs.t('links')}</span>
            <For each={links()}>
              {item => (
                <a href={item.link} target="_blank" rel="noreferrer">
                  {item.text}
                </a>
              )}
            </For>
          </div>
        </Show>
        <Show when={socials().length}>
          <ul class="ew-doc-footer__social">
            <For each={socials()}>
              {item => (
                <li>
                  <Button
                    variant="ghost"
                    size="sm"
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.icon}
                  >
                    <Icon name={item.icon === 'github' ? 'github' : 'link'} size="sm" />
                  </Button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </footer>
  )
}