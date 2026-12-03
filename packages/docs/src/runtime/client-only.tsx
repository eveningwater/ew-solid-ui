import { Show, createSignal, onMount, type JSX } from 'solid-js'

export interface ClientOnlyProps {
  children: JSX.Element
  fallback?: JSX.Element
}

/** 隔离只能在浏览器运行的组件，SSG 阶段只输出 fallback */
export const ClientOnly = (props: ClientOnlyProps): JSX.Element => {
  const [mounted, setMounted] = createSignal(false)
  onMount(() => setMounted(true))
  return <Show when={mounted()} fallback={props.fallback ?? null}>{props.children}</Show>
}