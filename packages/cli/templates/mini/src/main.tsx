import { render } from 'solid-js/web'
import { LocaleProvider, ThemeProvider, Toasts, zhCN } from 'ew-solid-ui'
import { App } from './App'

import 'ew-solid-ui/styles.css'
import './styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic" storageKey="ew-mini-theme">
      <LocaleProvider locale={zhCN}>
        <App />
        {/* toast 宿主：不占布局，挂在根节点即可 / Toast host: no layout, just mount it once */}
        <Toasts />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)