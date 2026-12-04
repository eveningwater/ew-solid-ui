import { For, Show, createEffect, createMemo, createSignal } from 'solid-js'
import type MiniSearch from 'minisearch'
import type { SearchDoc } from '../types'
import { normalizePath, useDocs, withBase } from 'ew-solid-press/runtime'
import { createSearchEngine, createSnippet } from 'ew-solid-press/runtime/search'

/** 本地搜索：构建期生成 search-index.json，运行时按需加载 */
/** 结果带锚点时，等目标页渲染后滚动到对应标题 */
const scrollToAnchor = (id: string, tries = 12): void => {
  const target = document.getElementById(id)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  if (tries > 0) window.setTimeout(() => scrollToAnchor(id, tries - 1), 50)
}

export const Search = (props: { open: boolean; onClose: () => void }) => {
  const docs = useDocs()
  const [query, setQuery] = createSignal('')
  const [items, setItems] = createSignal<SearchDoc[]>([])
  const [engine, setEngine] = createSignal<MiniSearch<SearchDoc> | null>(null)
  const [loading, setLoading] = createSignal(false)
  let inputRef: HTMLInputElement | undefined

  const load = async (): Promise<void> => {
    if (engine() || loading()) return
    setLoading(true)
    try {
      const response = await fetch(withBase(docs.config.base, 'search-index.json'))
      const list = (await response.json()) as SearchDoc[]
      setItems(list)
      setEngine(createSearchEngine(list))
    } finally {
      setLoading(false)
    }
  }

  const results = createMemo(() => {
    const value = query().trim()
    if (!value) return []
    const index = engine()
    if (!index) return []
    const max = docs.themeConfig.search === false ? 0 : docs.themeConfig.search?.maxResults ?? 12
    return index
      .search(value)
      .slice(0, max)
      .map(hit => items().find(item => item.id === hit.id))
      .filter((item): item is SearchDoc => Boolean(item))
  })

  const close = (): void => {
    props.onClose()
    setQuery('')
  }

  const go = (doc: SearchDoc): void => {
    close()
    const [path, hash] = doc.path.split('#')
    docs.navigate(normalizePath(path))
    if (hash) scrollToAnchor(hash)
  }

  createEffect(() => {
    if (!props.open) return
    void load()
    queueMicrotask(() => inputRef?.focus())
  })

  createEffect(() => {
    if (!props.open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Show when={props.open}>
      <div class="ew-doc-search" role="dialog" aria-modal="true">
        <div class="ew-doc-search__backdrop" onClick={close} />
        <div class="ew-doc-search__panel">
          <input
            ref={inputRef}
            class="ew-doc-search__input"
            type="search"
            placeholder={docs.t('searchPlaceholder')}
            value={query()}
            onInput={event => {
              void load()
              setQuery(event.currentTarget.value)
            }}
          />
          <div class="ew-doc-search__results">
            <Show when={query().trim()} fallback={<p class="ew-doc-search__hint">{docs.t('searchPlaceholder')}</p>}>
              <Show when={results().length} fallback={<p class="ew-doc-search__hint">{docs.t('searchEmpty')}</p>}>
                <For each={results()}>
                  {doc => (
                    <button type="button" class="ew-doc-search__item" onClick={() => go(doc)}>
                      <span class="ew-doc-search__title">{doc.titles ?? doc.title}</span>
                      <Show when={createSnippet(doc.text, query())}>
                        {snippet => <span class="ew-doc-search__snippet">{snippet()}</span>}
                      </Show>
                      <span class="ew-doc-search__path">{doc.path}</span>
                    </button>
                  )}
                </For>
              </Show>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  )
}