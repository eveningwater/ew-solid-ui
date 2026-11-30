import { render } from 'solid-js/web'
import { App } from './App'
import { printConsoleArt } from './console-art'
import 'ew-solid-ui/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-pro/styles.css'

printConsoleArt()

render(() => <App />, document.getElementById('root')!)
