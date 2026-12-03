import { For, Show } from 'solid-js'
import type { DocBlock, RouteRecord } from '../types'
import { Dynamic } from 'solid-js/web'
import { DocContent, PageMeta, localeLink, useDocs, withBase } from 'ew-solid-press/runtime'
import type { PageModule } from './DocPage'

interface HeroAction {
  text: string
  link: string
  theme?: 'primary' | 'secondary' | 'ghost'
}

interface Hero {
  name?: string
  text?: string
  tagline?: string
  actions?: HeroAction[]
}

interface Feature {
  title: string
  details: string
}

export const Home = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  const hero = () => (props.route.meta?.hero as Hero | undefined) ?? {}
  const features = () => (props.route.meta?.features as Feature[] | undefined) ?? []

  return (
    <div class="ew-doc-home">
      <PageMeta title={docs.config.title} description={docs.config.description} />
      <section class="ew-doc-hero">
        <Show when={hero().tagline}>
          <p class="ew-doc-hero__tagline">{hero().tagline}</p>
        </Show>
        <h1 class="ew-doc-hero__name">{hero().name ?? docs.config.title}</h1>
        <Show when={hero().text ?? docs.config.description}>
          <p class="ew-doc-hero__text">{hero().text ?? docs.config.description}</p>
        </Show>
        <Show when={hero().actions?.length}>
          <div class="ew-doc-hero__actions">
            <For each={hero().actions}>
              {action => (
                <a
                  class={`ew-doc-btn ew-doc-btn--${action.theme ?? 'primary'}`}
                  href={
                    action.link.startsWith('http')
                      ? action.link
                      : withBase(docs.config.base, localeLink(action.link, docs.localeBase, docs.config.locales))
                  }
                >
                  {action.text}
                </a>
              )}
            </For>
          </div>
        </Show>
      </section>
      <Show when={features().length}>
        <section class="ew-doc-features">
          <For each={features()}>
            {feature => (
              <div class="ew-doc-feature">
                <h2>{feature.title}</h2>
                <p>{feature.details}</p>
              </div>
            )}
          </For>
        </section>
      </Show>
      <section class="ew-doc-home__content">
        <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
          <DocContent blocks={props.mod.blocks as DocBlock[]} />
        </Show>
      </section>
    </div>
  )
}