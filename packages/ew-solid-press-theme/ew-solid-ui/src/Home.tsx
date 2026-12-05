import { For, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button, Card } from 'ew-solid-ui'
import {
  DocContent,
  PageMeta,
  localeLink,
  useDocs,
  withBase,
  type DocBlock,
  type DocsPageProps,
} from 'ew-solid-press/runtime'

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

const actionVariant = (theme?: HeroAction['theme']) =>
  theme === 'primary' ? 'primary' : theme === 'ghost' ? 'ghost' : 'default'

/** 首页：hero 按钮用 Button，特性卡片用 Card，正文继续走 Markdown 渲染 */
export const Home = (props: DocsPageProps) => {
  const docs = useDocs()
  const hero = () => (props.route.meta?.hero as Hero | undefined) ?? {}
  const features = () => (props.route.meta?.features as Feature[] | undefined) ?? []

  return (
    <div class="ew-doc-home">
      <PageMeta title={docs.config.title} description={docs.config.description} />
      <section class="ew-doc-hero">
        <Show when={hero().tagline}>
          <span class="ew-doc-hero__tagline">{hero().tagline}</span>
        </Show>
        <h1 class="ew-doc-hero__name">{hero().name ?? docs.config.title}</h1>
        <Show when={hero().text ?? docs.config.description}>
          <p class="ew-doc-hero__text">{hero().text ?? docs.config.description}</p>
        </Show>
        <Show when={hero().actions?.length}>
          <div class="ew-doc-hero__actions">
            <For each={hero().actions}>
              {action => (
                <Button
                  size="lg"
                  variant={actionVariant(action.theme)}
                  href={
                    action.link.startsWith('http')
                      ? action.link
                      : withBase(docs.config.base, localeLink(action.link, docs.localeBase, docs.config.locales))
                  }
                >
                  {action.text}
                </Button>
              )}
            </For>
          </div>
        </Show>
      </section>
      <Show when={features().length}>
        <section class="ew-doc-features">
          <For each={features()}>
            {feature => (
              <Card class="ew-doc-feature" title={feature.title}>
                <p>{feature.details}</p>
              </Card>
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