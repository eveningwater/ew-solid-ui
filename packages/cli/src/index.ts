import { existsSync } from 'node:fs'
import { cp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

import versions from './versions.json'

type TemplateId = 'admin' | 'full' | 'chat' | 'mini'

const TEMPLATE_IDS: TemplateId[] = ['admin', 'full', 'chat', 'mini']

const isTemplateId = (value: string): value is TemplateId =>
  (TEMPLATE_IDS as string[]).includes(value)

/** 模板目录：dist 与 src 同级向上都能找到 */
const templateDir = (template: TemplateId) =>
  fileURLToPath(new URL(`../templates/${template}`, import.meta.url))

const PROJECT_NAME_RE = /^[a-z0-9][a-z0-9._-]*$/

const HELP = `
用法：
  create-ew-solid-ui <项目名> [--template admin|full|chat|mini] [--no-charts]

示例：
  pnpm create ew-solid-ui my-admin
  pnpm create ew-solid-ui my-console --template full
  pnpm create ew-solid-ui my-chat --template chat
  pnpm create ew-solid-ui my-app --template mini
  pnpm create ew-solid-ui my-admin --no-charts

模板：
  admin  后台方案：登录、布局、菜单与页签、CRUD、Schema 表单、图表（默认）
  full   完整后台：RBAC 权限、登录拦截、路由缓存、Mock 服务层、用户/订单/商品业务闭环
  chat   在线 AI 对话：会话管理、流式回答、Markdown 渲染、API Key 设置
  mini   极简起步：一段文案加一个按钮，用来验证依赖与主题

admin 模板的数据与鉴权都是本地模拟，直接改 src 即可接入后端；
full 模板内置可切换真实接口的 service 层，默认演示账号 admin / admin123；
chat 模板没有 Key 时是本地演示模式，在 src/config.ts 填写即可接入真实模型；
mini 模板只保留 src/App.tsx，从零开始写业务即可。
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

const askTemplate = async (rl: ReturnType<typeof createInterface>): Promise<TemplateId> => {
  const answer = (
    await rl.question(
      '选择模板：1) admin 后台  2) full 完整后台  3) chat 对话  4) mini 极简（默认 1）：',
    )
  )
    .trim()
    .toLowerCase()
  if (answer === '2' || answer === 'full') return 'full'
  if (answer === '3' || answer === 'chat') return 'chat'
  if (answer === '4' || answer === 'mini') return 'mini'
  return 'admin'
}

interface GenerateOptions {
  target: string
  name: string
  template: TemplateId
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

  if (!charts && pkg.dependencies) {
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
  const { target, name, template, charts } = options

  await cp(templateDir(template), target, {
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

  // 只有 admin 模板有图表标记注释与可选的图表剥离；full 固定包含图表依赖
  if (template !== 'admin') return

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

  const templateInline = args.find(arg => arg.startsWith('--template='))
  const templateIndex = args.indexOf('--template')
  const templateFlag = templateInline
    ? templateInline.slice('--template='.length)
    : templateIndex >= 0
      ? args[templateIndex + 1]
      : undefined
  // --template chat 的值不是项目名，跳过它（内联写法与未传时 index 为 -1）
  const skipIndex = templateIndex >= 0 ? templateIndex + 1 : -1
  const nameArg = args.find((arg, index) => !arg.startsWith('-') && index !== skipIndex)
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

    if (templateFlag && !isTemplateId(templateFlag)) {
      fail(`未知模板 ${templateFlag}，可选：${TEMPLATE_IDS.join(' / ')}`)
      return
    }

    const template: TemplateId =
      templateFlag && isTemplateId(templateFlag)
        ? templateFlag
        : rl && !templateFlag
          ? await askTemplate(rl)
          : 'admin'

    const target = resolve(process.cwd(), name)
    if (existsSync(target) && (await readdir(target)).length > 0) {
      fail(`目录 ${name} 已存在且不为空`)
      return
    }

    const charts =
      template === 'admin'
        ? (chartsFlag ??
          (rl ? await askYesNo(rl, '需要图表页（echarts + ew-solid-charts）？', true) : true))
        : template === 'full'
          ? true
          : false

    await generate({ target, name, template, charts })

    console.log(`\n已创建 ${name}（${template} 模板）\n`)
    console.log(`  cd ${name}`)
    console.log('  pnpm install')
    console.log('  pnpm dev\n')
    if (template === 'admin') {
      console.log('演示账号：admin / 123456')
      console.log('鉴权与数据都在 src 内，接入后端时替换 createAuth 的 onSignIn 与 src/store/users.ts\n')
    } else if (template === 'full') {
      console.log('演示账号：admin / admin123、operator / operator123、viewer / viewer123')
      console.log('角色权限、路由缓存与业务页面都在 src 内；')
      console.log('接入后端时把 src/services/http.ts 的 USE_MOCK 改为 false 并配置 API_BASE。\n')
    } else if (template === 'chat') {
      console.log('没有 Key 时是本地演示模式：在 src/config.ts 填入 API Key，')
      console.log('或在页面右上角的「设置」里填写（只存 localStorage）。\n')
    } else {
      console.log('极简模板只保留 src/App.tsx，直接在里面写业务即可。\n')
    }
  } finally {
    rl?.close()
  }
}

void main()
