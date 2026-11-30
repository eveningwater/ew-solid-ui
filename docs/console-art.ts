import { VERSION } from './version'

const MONO =
  'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.15'

const ART = `  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
   ▂▃▅▇      ╭───────────────────╮      ╱╲
   █ █ █     │   ew-solid-ui     │     ╱  ╲
   █ █ █     ╰───────────────────╯    ╱    ╲
  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄▄▄┄▄▄┄▄▄┄▄▄┄▄▄┄┄┄┄`

let printed = false

/** 浏览器控制台插画：虚线描边面板 + 柱状图 + 折线，只在 docs 站打印一次 */
export function printConsoleArt() {
  if (printed || typeof console === 'undefined') return
  printed = true

  console.log(`%c${ART}`, `color:#9a5b33;${MONO}`)

  console.log(
    '%c ew-solid-ui %c v%s %c Solid.js component library ',
    'background:#9a5b33;color:#fff;padding:3px 8px;border-radius:4px 0 0 4px;font-weight:600',
    'background:#2d8f73;color:#fff;padding:3px 8px;font-weight:600',
    VERSION,
    'background:#f3e6da;color:#7d4523;padding:3px 8px;border-radius:0 4px 4px 0',
  )

  console.log(
    '%c docs %chttps://eveningwater.github.io/ew-solid-ui/  %c GitHub %chttps://github.com/eveningwater/ew-solid-ui',
    'color:#2d8f73;font-weight:600',
    'color:#7d4523;text-decoration:underline',
    'color:#c98a2e;font-weight:600',
    'color:#7d4523;text-decoration:underline',
  )
}
