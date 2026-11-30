import { existsSync } from 'node:fs'
import { cp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

import versions from './versions.json'

/** 模板目录：dist 与 src 同级向上都能找到 */
const templateDir = fileURLToPath(new URL('../templates/admin', import.meta.url))

const PROJECT_NAME_RE = /^[a-z0-9][a-z0-9._-]*$/

const HELP = `
用法：
  create-ew-solid-ui <项目名> [--no-charts]

示例：
  pnpm create ew-solid-ui my-admin
  npm create ew-solid-ui@latest my-admin
  pnpm create ew-solid-ui my-admin --no-charts

生成的项目包含：登录页、后台布局、仪表盘、用户 CRUD、系统设置、异常页，
数据与鉴权都是本地模拟，直接改 src 即可接入后端。
`

const fail = (message: string) => {
  console.error(`\n${message}\n`)
  process.exitCode = 1
}

const askYesNo = async (
  rl: ReturnType<typeof createInterface>,
  question: string,
  defaultValue: boolean,
) => {
  const hint = defaultValue ? '(Y/n)' : '(y/N)'
  const answer = (await rl.question(`${question} ${hint} `)).trim().toLowerCase()
  if (!answer) return defaultValue
  return answer === 'y' || answer === 'yes' || answer === '是'
}

interface GenerateOptions {
  target: string
  name: string
  charts: boolean
}

const renderPackageJson = (raw: string, name: string, charts: boolean) => {
  const pkg = JSON.parse(
    raw
      .replaceAll('__PROJECT_NAME__', name)
      .replaceAll('__VERSION_UI__', versions['ew-solid-ui'])
      .replaceAll('__VERSION_PRO__', versions['ew-solid-pro'])
      .replaceAll('__VERSION_BITS__', versions['ew-solid-bits'])
      .replaceAll('__VERSION_CHARTS__', versions['ew-solid-charts']),
  )

  if (!charts) {
    delete pkg.dependencies['ew-solid-charts']
    delete pkg.dependencies.echarts
  }

  return `${JSON.stringify(pkg, null, 2)}\n`
}

const stripPattern = async (file: string, pattern: RegExp) => {
  const text = await readFile(file, 'utf8')
  await writeFile(file, text.replace(pattern, ''))
}

/** 去掉图表页：页面文件、admin 导出、路由与依赖一并移除 */
const stripCharts = async (target: string) => {
  await rm(join(target, 'src/pages/Analytics.tsx'), { force: true })
  await rm(join(target, 'src/admin/AnalyticsPage.tsx'), { force: true })
  await stripPattern(
    join(target, 'src/admin/index.ts'),
    /export \{\n {2}AnalyticsPage,[\s\S]*?\} from '\.\/AnalyticsPage'\n\n?/,
  )
  await stripPattern(
    join(target, 'src/main.tsx'),
    /[ \t]*\/\/ @analytics:start[\s\S]*?\/\/ @analytics:end[^\n]*\n/g,
  )
}

const generate = async (options: GenerateOptions) => {
  const { target, name, charts } = options

  await cp(templateDir, target, {
    recursive: true,
    filter: source => !source.endsWith('.DS_Store'),
  })

  // npm 不会打包 .gitignore，模板里以 _gitignore 存放
  await rename(join(target, '_gitignore'), join(target, '.gitignore'))

  const pkgFile = join(target, 'package.json')
  await writeFile(pkgFile, renderPackageJson(await readFile(pkgFile, 'utf8'), name, charts))

  const htmlFile = join(target, 'index.html')
  await writeFile(
    htmlFile,
    (await readFile(htmlFile, 'utf8')).replaceAll('__PROJECT_TITLE__', name),
  )

  if (!charts) await stripCharts(target)

  // 保留图表时只清掉标记注释，内容保留
  await stripPattern(
    join(target, 'src/main.tsx'),
    /[ \t]*\/\/ @analytics:(?:start|end)[^\n]*\n/g,
  )
}

const main = async () => {
  const args = process.argv.slice(2)
  if (args.includes('--help') || args.includes('-h')) {
    console.log(HELP)
    return
  }

  const nameArg = args.find(arg => !arg.startsWith('-'))
  const chartsFlag = args.includes('--no-charts') ? false : undefined
  const interactive = Boolean(process.stdin.isTTY)
  const rl = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null

  try {
    const name = (nameArg ?? (rl ? (await rl.question('项目名：')).trim() : '')).trim()
    if (!name) {
      fail('缺少项目名，例如：pnpm create ew-solid-ui my-admin')
      return
    }
    if (!PROJECT_NAME_RE.test(name)) {
      fail('项目名只能包含小写字母、数字、-、_ 和 .，且以字母或数字开头')
      return
    }

    const target = resolve(process.cwd(), name)
    if (existsSync(target) && (await readdir(target)).length > 0) {
      fail(`目录 ${name} 已存在且不为空`)
      return
    }

    const charts =
      chartsFlag ??
      (rl ? await askYesNo(rl, '需要图表页（echarts + ew-solid-charts）？', true) : true)

    await generate({ target, name, charts })

    console.log(`\n已创建 ${name}\n`)
    console.log(`  cd ${name}`)
    console.log('  pnpm install')
    console.log('  pnpm dev\n')
    console.log('演示账号：admin / 123456')
    console.log('鉴权与数据都在 src 内，接入后端时替换 createAuth 的 onSignIn 与 src/store/users.ts\n')
  } finally {
    rl?.close()
  }
}

void main()
