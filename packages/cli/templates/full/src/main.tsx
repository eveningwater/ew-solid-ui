import { render } from 'solid-js/web'
import { Route, Router } from '@solidjs/router'
import { LocaleProvider, Notifications } from 'ew-solid-ui'
import { AdminProvider } from '@/admin'
import AppShell from '@/app/AppShell'
import { initTheme } from '@/app/theme'
import { AuthProvider } from '@/auth'
import { initLanguage, localeMessages } from '@/i18n'

import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import '@/admin/admin.css'
import './styles.css'

initTheme()
initLanguage()

render(
  () => (
    <LocaleProvider locale={localeMessages()}>
      <AdminProvider>
        <AuthProvider>
          <Router>
            <Route path="*" component={AppShell} />
          </Router>
        </AuthProvider>
        <Notifications />
      </AdminProvider>
    </LocaleProvider>
  ),
  document.getElementById('root')!,
)