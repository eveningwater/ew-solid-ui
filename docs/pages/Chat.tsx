import { ChatApp } from '../../packages/cli/templates/chat/src/ChatApp'
import type { Lang } from '../types'

/**
 * 在线对话页：直接复用 CLI chat 模板的聊天应用源码，
 * 文档站与生成的项目只是宿主不同（Provider、挂载方式），对话能力完全一致。
 */
export function Chat(props: { lang: Lang }) {
  return (
    <div class="doc-chat">
      <ChatApp lang={props.lang} storageKey="ew-solid-ui-docs-chat" />
    </div>
  )
}