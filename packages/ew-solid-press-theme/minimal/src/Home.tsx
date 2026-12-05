import { For, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocBlock, RouteRecord } from 'ew-solid-press/runtime'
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

  const href = (link: string): string =>
    link.startsWith('http')
      ? link
      : withBase(docs.config.base, localeLink(link, docs.localeBase, docs.config.locales))

  return (
    <div class="ewp-home">
      <PageMeta title={docs.config.title} description={docs.config.description} />
      <section class="ewp-hero">
        <Show when={hero().tagline}>
          <p class="ewp-hero__tagline">{hero().tagline}</p>
        </Show>
        <h1 class="ewp-hero__name">{hero().name ?? docs.config.title}</h1>
        <Show when={hero().text ?? docs.config.description}>
          <p class="ewp-hero__text">{hero().text ?? docs.config.description}</p>
        </Show>
        <Show when={hero().actions?.length}>
          <p class="ewp-hero__actions">
            <For each={hero().actions}>
              {action => (
                <a class={`ewp-button ewp-button--${action.theme ?? 'primary'}`} href={href(action.link)}>
                  {action.text}
                </a>
              )}
            </For>
          </p>
        </Show>
      </section>
      <Show when={features().length}>
        <section class="ewp-features">
          <For each={features()}>
            {feature => (
              <div class="ewp-feature">
                <h2>{feature.title}</h2>
                <p>{feature.details}</p>
              </div>
            )}
          </For>
        </section>
      </Show>
      <section class="ewp-home__content">
        <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
          <DocContent blocks={props.mod.blocks as DocBlock[]} />
        </Show>
      </section>
    </div>
  )
}