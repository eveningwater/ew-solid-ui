import { Show, Suspense, createResource, createSignal, type Component, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { demoSource, loadDemoModule } from 'virtual:ew-solid-press/demos'

export interface DemoProps {
  name: string
  title?: string
  since?: string
  /** 默认展示源码，点击后收起 */
  code?: string
}

const loadDemo = async (name: string): Promise<Component> => {
  const loader = loadDemoModule(name)
  if (!loader) {
    return () => <p class="ew-doc-demo__missing">Demo "{name}" not found.</p>
  }
  const mod = (await loader()) as { default: Component }
  return mod.default
}

/** Markdown 里的 <Demo name="button/basic" />：预览 + 源码 */
export const Demo = (props: DemoProps): JSX.Element => {
  const [open, setOpen] = createSignal(false)
  const [component] = createResource(() => props.name, loadDemo)
  const source = () => props.code ?? demoSource(props.name) ?? ''

  return (
    <section class="ew-doc-demo">
      <Show when={props.title}>
        <header class="ew-doc-demo__head">
          <h4>{props.title}</h4>
          <Show when={props.since}>
            <span class="ew-doc-badge">v{props.since}</span>
          </Show>
        </header>
      </Show>
      <div class="ew-doc-demo__preview">
        <Suspense fallback={<span class="ew-doc-demo__loading">Loading…</span>}>
          <Show when={component()}>{(resolved) => <Dynamic component={resolved()} />}</Show>
        </Suspense>
      </div>
      <Show when={source()}>
        <div class="ew-doc-demo__toolbar">
          <button type="button" class="ew-doc-textbtn" onClick={() => setOpen(value => !value)}>
            {open() ? 'Hide code' : 'Show code'}
          </button>
        </div>
        <Show when={open()}>
          <pre class="ew-doc-demo__code">
            <code>{source()}</code>
          </pre>
        </Show>
      </Show>
    </section>
  )
}

export const demoRegistry = { loadDemoModule, demoSource }