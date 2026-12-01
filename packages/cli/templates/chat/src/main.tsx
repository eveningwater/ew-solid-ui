import { render } from 'solid-js/web'
import {
  ConfirmHost,
  LocaleProvider,
  Notifications,
  ThemeProvider,
  Toasts,
  zhCN,
} from 'ew-solid-ui'
import { ChatApp } from './ChatApp'

import 'ew-solid-ui/styles.css'
import './styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic" storageKey="ew-chat-theme">
      <LocaleProvider locale={zhCN}>
        <ChatApp lang="zh" storageKey="ew-chat" />
        {/* 命令式浮层宿主：toast / confirm 依赖它们渲染 */}
        <Toasts />
        <ConfirmHost />
        <Notifications />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)