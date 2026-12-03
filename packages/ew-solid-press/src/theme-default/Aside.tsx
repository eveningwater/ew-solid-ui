import { For, Show } from 'solid-js'
import type { TocItem } from '../types'
import { useDocs } from 'ew-solid-press/runtime'

export const Aside = (props: { items: TocItem[] }) => {
  const docs = useDocs()
  const label = () => {
    const outline = docs.themeConfig.outline
    return outline === false ? '' : outline?.label ?? docs.t('onThisPage')
  }

  return (
    <aside class="ew-doc-aside">
      <Show when={label()}>
        <p class="ew-doc-aside__title">{label()}</p>
      </Show>
      <ul class="ew-doc-toc">
        <For each={props.items}>
          {item => (
            <li classList={{ 'ew-doc-toc__item--3': item.level >= 3 }}>
              <a href={`#${item.id}`}>{item.text}</a>
            </li>
          )}
        </For>
      </ul>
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
                  <a href={item.link} target="_blank" rel="noreferrer">
                    {item.icon}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </footer>
  )
}