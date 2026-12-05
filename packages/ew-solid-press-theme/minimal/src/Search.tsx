import { For, Show, createEffect, createMemo, createSignal } from 'solid-js'
import type MiniSearch from 'minisearch'
import { normalizePath, useDocs, withBase, type SearchDoc } from 'ew-solid-press/runtime'
import { createSearchEngine, createSnippet } from 'ew-solid-press/runtime/search'

/**
 * 本地搜索浮层：索引在构建期生成，打开时按需加载。
 * 只用原生元素实现，方便用户直接改成自己的样式或交互。
 * Local search overlay built from native elements only.
 */
export const Search = (props: { open: boolean; onClose: () => void }) => {
  const docs = useDocs()
  const [query, setQuery] = createSignal('')
  const [items, setItems] = createSignal<SearchDoc[]>([])
  const [engine, setEngine] = createSignal<MiniSearch<SearchDoc> | null>(null)
  let input: HTMLInputElement | undefined

  const maxResults = () => {
    const search = docs.themeConfig.search
    return (search ? search.maxResults : undefined) ?? 10
  }

  const load = async (): Promise<void> => {
    if (engine()) return
    const response = await fetch(withBase(docs.config.base, 'search-index.json'))
    const list = (await response.json()) as SearchDoc[]
    setItems(list)
    setEngine(createSearchEngine(list))
  }

  createEffect(() => {
    if (!props.open) return
    void load()
    queueMicrotask(() => input?.focus())
  })

  const results = createMemo<SearchDoc[]>(() => {
    const value = query().trim()
    if (!value) return []
    const current = engine()
    if (!current) return []
    return current
      .search(value)
      .slice(0, maxResults())
      .map(hit => items().find(item => item.id === hit.id))
      .filter((item): item is SearchDoc => Boolean(item))
  })

  const go = (doc: SearchDoc): void => {
    props.onClose()
    setQuery('')
    // navigate 内部会处理 #锚点，这里补上 base 让浏览器地址栏保持站点前缀
    docs.navigate(withBase(docs.config.base, normalizePath(doc.path)))
  }

  return (
    <Show when={props.open}>
      <div class="ewp-mask" onClick={props.onClose}>
        <div
          class="ewp-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={docs.t('search')}
          onClick={event => event.stopPropagation()}
        >
          <input
            ref={input}
            class="ewp-dialog__input"
            type="search"
            placeholder={docs.t('searchPlaceholder')}
            value={query()}
            onInput={event => setQuery(event.currentTarget.value)}
            onKeyDown={event => {
              if (event.key === 'Escape') props.onClose()
              if (event.key === 'Enter') {
                const first = results()[0]
                if (first) go(first)
              }
            }}
          />
          <ul class="ewp-dialog__list">
            <For
              each={results()}
              fallback={
                <li class="ewp-dialog__empty">
                  {query().trim() && items().length ? docs.t('searchEmpty') : ''}
                </li>
              }
            >
              {doc => (
                <li>
                  <button type="button" class="ewp-dialog__item" onClick={() => go(doc)}>
                    <span class="ewp-dialog__title">{doc.titles ?? doc.title}</span>
                    <Show when={createSnippet(doc.text, query())}>
                      {snippet => <span class="ewp-dialog__snippet">{snippet()}</span>}
                    </Show>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
    </Show>
  )
}