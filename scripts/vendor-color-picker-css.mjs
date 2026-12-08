/**
 * 把 ew-color-picker 的样式转成组件库可发布的 vendor CSS。
 *
 * 为什么要转：
 * 1. 隔离命名空间：ew-color-picker 默认类名前缀是 ew-，与本库的 .ew-checkbox / .ew-field
 *    等存在潜在冲突，这里统一改成 ewcp-，组件里通过 prefix 选项保持一致。
 * 2. 收敛全局变量：它把 --container-radius 这类通用变量声明在 :root，会污染宿主工程，
 *    这里改成挂在 .ewcp-scope 上，由组件宿主节点携带。
 *
 * 产物（提交进仓库，examples / docs 开发态直接可用）：
 * - src/styles/vendor/ew-color-picker.css            面板 + 输入框 + 按钮
 * - src/styles/vendor/ew-color-picker-tooltip.css    tooltip
 * - src/styles/vendor/ew-color-picker-input-number.css 数字输入
 * - src/styles/vendor/ew-color-picker-theme.css      主题切换器 UI（类名保持 ew-，统一挂在 .ewcp-theme-scope 下）
 *
 * 升级 ew-color-picker 后重新执行：pnpm vendor:css
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const rootDir = fileURLToPath(new URL('..', import.meta.url))
const styleDir = path.dirname(require.resolve('@ew-color-picker/style/dist/index.css'))

/** 组件里传给 ew-color-picker 的 prefix 必须与此一致 */
const PREFIX = 'ewcp-'

/** 按组件拆分的 vendor 产物：面板本体 / 独立按钮 / 下拉 / 复选框 / tooltip / 数字输入 / 主题切换器 */
const BUNDLES = [
  { output: 'ew-color-picker.css', sources: ['index.css'] },
  { output: 'ew-color-picker-input.css', sources: ['input.css'] },
  { output: 'ew-color-picker-button.css', sources: ['button.css'] },
  { output: 'ew-color-picker-select.css', sources: ['select.css'] },
  { output: 'ew-color-picker-checkbox.css', sources: ['checkbox.css'] },
  { output: 'ew-color-picker-tooltip.css', sources: ['tooltip.css'] },
  { output: 'ew-color-picker-input-number.css', sources: ['input-number.css'] },
  {
    // 主题切换器的类名在运行时写死为 ew-，无法通过 prefix 改；改为整包挂在作用域类下
    // The switcher hardcodes ew- class names at runtime, so scope every rule instead of renaming
    output: 'ew-color-picker-theme.css',
    sources: ['theme.css', 'switch.css', 'tabs.css', 'select.css'],
    scope: '.ewcp-theme-scope',
  },
]

const transform = css =>
  css
    .replace(/@charset\s+"[^"]+";/g, '')
    .replace(/\.ew-/g, `.${PREFIX}`)
    .replace(/:root\s*\{/g, '.ewcp-scope {')

/** 给每条规则的选择器加作用域前缀，类名保持不变；@media 内的规则同样处理 */
const scopeCss = (css, scope) => {
  const source = css.replace(/@charset\s+"[^"]+";/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
  let out = ''
  let buffer = ''
  let depth = 0
  for (const char of source) {
    if (char === '{') {
      const prelude = buffer.trim()
      if (prelude.startsWith('@')) {
        out += `${buffer}{`
      } else {
        const indent = buffer.match(/^\s*/)[0]
        const scoped = prelude
          .split(',')
          .map(part => `${scope} ${part.trim().replace(/\s+/g, ' ')}`)
          .join(', ')
        out += `${indent}${scoped} {`
      }
      buffer = ''
      depth++
      continue
    }
    if (char === '}') {
      out += `${buffer}}`
      buffer = ''
      depth--
      continue
    }
    if (char === ';' && depth === 0) {
      out += `${buffer};`
      buffer = ''
      continue
    }
    buffer += char
  }
  return out + buffer
}

const build = async () => {
  const outDir = path.join(rootDir, 'src/styles/vendor')
  await mkdir(outDir, { recursive: true })

  for (const bundle of BUNDLES) {
    const chunks = [
      '/* ==========================================================================',
      ' * ew-color-picker 样式（自动生成，请勿手改）',
      ` * 来源：@ew-color-picker/style/dist/{${bundle.sources.join(',')}}`,
      bundle.scope
        ? ` * 变换：所有选择器加 ${bundle.scope} 前缀，类名保持不变`
        : ' * 变换：.ew- → .ewcp-；:root → .ewcp-scope',
      ' * 重新生成：pnpm vendor:css',
      ' * ========================================================================== */',
    ]

    for (const file of bundle.sources) {
      const css = await readFile(path.join(styleDir, file), 'utf8')
      const content = bundle.scope ? scopeCss(css, bundle.scope) : transform(css)
      chunks.push(`\n/* ---------- @ew-color-picker/style/dist/${file} ---------- */\n${content}`)
    }

    await writeFile(path.join(outDir, bundle.output), chunks.join('\n'))
    console.log(`[vendor:css] 已生成 src/styles/vendor/${bundle.output}`)
  }
}

build().catch(error => {
  console.error('[vendor:css] 失败：', error)
  process.exit(1)
})
