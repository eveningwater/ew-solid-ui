import { For, type JSX } from 'solid-js'
import type { DocBlock } from '../types'
import { Demo } from './demo'

const Block = (props: { block: DocBlock }): JSX.Element => {
  if (props.block.type === 'demo') {
    return (
      <div class="ew-doc-block ew-doc-block--demo">
        <Demo name={props.block.name} title={props.block.title} since={props.block.since} />
      </div>
    )
  }
  return (
    <div
      class={
        props.block.type === 'code'
          ? 'ew-doc-block ew-doc-code'
          : 'ew-doc-block ew-doc-block--html'
      }
      innerHTML={props.block.html}
    />
  )
}

/** Markdown 渲染结果：块数据由框架统一渲染，保证 SSR 与客户端一致 */
export const DocContent = (props: { blocks: DocBlock[] }): JSX.Element => (
  <div class="ew-doc-content">
    <For each={props.blocks}>{block => <Block block={block} />}</For>
  </div>
)