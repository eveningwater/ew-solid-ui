import { Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocBlock, DocsPageModule, RouteRecord } from '../types'
import { DocContent, PageMeta, localeLink, normalizePath, useDocs, withBase } from 'ew-solid-press/runtime'

export type PageModule = DocsPageModule

const usePrevNext = (route: RouteRecord) => {
  const docs = useDocs()
  return createMemo(() => {
    const siblings = docs.routes.filter(item => item.locale === route.locale && item.layout === 'doc')
    const index = siblings.findIndex(item => normalizePath(item.path) === normalizePath(route.path))
    return { prev: index > 0 ? siblings[index - 1] : undefined, next: index >= 0 ? siblings[index + 1] : undefined }
  })
}

export const DocPage = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  const links = usePrevNext(props.route)
  const description = () => (props.route.meta?.description as string | undefined) ?? docs.config.description
  const editLink = () => {
    const pattern = docs.themeConfig.editLink?.pattern
    if (!pattern) return ''
    return pattern.replace(':path', props.route.file.replace(/^\/+/, ''))
  }

  return (
    <article class="ew-doc-page">
      <PageMeta title={props.route.title ? `${props.route.title} · ${docs.config.title}` : docs.config.title} description={description()} />
      <Show when={props.route.title}>
        <h1 class="ew-doc-page__title">{props.route.title}</h1>
      </Show>
      <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
        <DocContent blocks={props.mod.blocks as DocBlock[]} />
      </Show>
      <Show when={editLink()}>
        <p class="ew-doc-page__edit">
          <a href={editLink()} target="_blank" rel="noreferrer">
            {docs.themeConfig.editLink?.text ?? docs.t('editPage')}
          </a>
        </p>
      </Show>
      <nav class="ew-doc-prevnext">
        <Show when={links().prev}>
          {item => (
            <a class="ew-doc-prevnext__link ew-doc-prevnext__link--prev" href={withBase(docs.config.base, item().path)}>
              <span class="ew-doc-prevnext__label">{docs.t('previous')}</span>
              <span class="ew-doc-prevnext__title">{item().title}</span>
            </a>
          )}
        </Show>
        <Show when={links().next}>
          {item => (
            <a class="ew-doc-prevnext__link ew-doc-prevnext__link--next" href={withBase(docs.config.base, item().path)}>
              <span class="ew-doc-prevnext__label">{docs.t('next')}</span>
              <span class="ew-doc-prevnext__title">{item().title}</span>
            </a>
          )}
        </Show>
      </nav>
    </article>
  )
}

export const PageLayout = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  return (
    <div class="ew-doc-page ew-doc-page--full">
      <PageMeta title={props.route.title ? `${props.route.title} · ${docs.config.title}` : docs.config.title} />
      <Dynamic component={props.mod.default} />
    </div>
  )
}

export const NotFound = () => {
  const docs = useDocs()
  return (
    <div class="ew-doc-notfound">
      <PageMeta title={`404 · ${docs.config.title}`} />
      <p class="ew-doc-notfound__code">404</p>
      <h1>{docs.t('notFoundTitle')}</h1>
      <p>{docs.t('notFoundText')}</p>
      <a class="ew-doc-btn ew-doc-btn--primary" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
        {docs.t('backHome')}
      </a>
    </div>
  )
}