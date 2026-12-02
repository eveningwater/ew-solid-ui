#!/usr/bin/env node
/**
 * 发布后冒烟：临时目录安装 npm 上的真实产物，跑 tsc + vite build。
 * Post-publish smoke: install the published packages in a temp dir, then run tsc + vite build.
 *
 * 用法 / Usage:
 *   node scripts/smoke-published.mjs          # 校验 npm 上的当前版本
 *   node scripts/smoke-published.mjs --local  # 打包工作区 dist 后校验（发布前自检，需先 pnpm build）
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readPkg = path => JSON.parse(readFileSync(join(rootDir, path), 'utf8'))
const uiPkg = readPkg('package.json')
const proPkg = readPkg('packages/pro-components/package.json')
const local = process.argv.includes('--local')
const workDir = mkdtempSync(join(tmpdir(), 'ew-ui-smoke-'))

const run = (command, args, cwd = workDir) =>
  execFileSync(command, args, { cwd, stdio: 'inherit' })

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** npm 发布后短时间可能查不到，轮询等待 / the registry may lag right after publish */
const waitForRegistry = (name, version) => {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      execFileSync('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' })
      return
    } catch {
      if (attempt === 30) throw new Error(`${name}@${version} 在 npm 上不存在 / not found on npm`)
      sleep(2000)
    }
  }
}

/** 打包工作区产物，返回 tarball 绝对路径 / pack a workspace package (pnpm rewrites workspace:*) */
const pack = (dir, pkg) => {
  run('pnpm', ['pack', '--pack-destination', workDir], dir)
  return join(workDir, `${pkg.name.replace('@', '').replace('/', '-')}-${pkg.version}.tgz`)
}

const fail = message => {
  throw new Error(message)
}

const readInstalled = file => readFileSync(join(workDir, 'node_modules', file), 'utf8')

let uiSpec
let proSpec

try {
  if (local) {
    for (const dir of ['dist', 'packages/pro-components/dist']) {
      if (!existsSync(join(rootDir, dir))) {
        fail(`缺少 ${dir}，请先运行 pnpm build / run pnpm build first`)
      }
    }
    uiSpec = pack(rootDir, uiPkg)
    proSpec = pack(join(rootDir, 'packages/pro-components'), proPkg)
  } else {
    waitForRegistry(uiPkg.name, uiPkg.version)
    waitForRegistry(proPkg.name, proPkg.version)
    uiSpec = `${uiPkg.name}@${uiPkg.version}`
    proSpec = `${proPkg.name}@${proPkg.version}`
  }

  console.log(`smoke: ${uiSpec} + ${proSpec}`)

  writeFileSync(
    join(workDir, 'package.json'),
    JSON.stringify({ name: 'ew-solid-ui-smoke', private: true, type: 'module' }, null, 2),
  )
  writeFileSync(
    join(workDir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'preserve',
          jsxImportSource: 'solid-js',
          lib: ['ES2020', 'DOM'],
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ['src'],
      },
      null,
      2,
    ),
  )
  writeFileSync(
    join(workDir, 'index.html'),
    '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  )
  writeFileSync(
    join(workDir, 'vite.config.ts'),
    "import { defineConfig } from 'vite'\nimport solid from 'vite-plugin-solid'\n\nexport default defineConfig({ plugins: [solid()] })\n",
  )
  mkdirSync(join(workDir, 'src'), { recursive: true })
  writeFileSync(
    join(workDir, 'src/main.tsx'),
    `import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { Button, ReadAloud } from 'ew-solid-ui'
import { useReadAloud, useImageCompress } from 'ew-solid-ui/headless'
import { ProDutyRoster } from 'ew-solid-pro'
import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'

const [text] = createSignal('发布冒烟 / release smoke')
const speech = useReadAloud({ text })
const compressor = useImageCompress()

function App() {
  return (
    <main>
      <Button onClick={() => speech.toggle()}>朗读</Button>
      <ReadAloud text={text} />
    </main>
  )
}

// 只验证导出存在，不构造具体 props
void ProDutyRoster
void compressor
render(() => <App />, document.getElementById('root')!)
`,
  )

  run('npm', [
    'install',
    '--no-audit',
    '--no-fund',
    '--loglevel=error',
    // 用独立缓存，避免 CI / 本地共用缓存导致权限或并发问题
    '--cache',
    join(workDir, '.npm-cache'),
    'solid-js@^1.9.5',
    'typescript@~5.7.2',
    'vite@^6.3.1',
    'vite-plugin-solid@^2.11.6',
    uiSpec,
    proSpec,
  ])

  // 入口与样式文件必须存在 / every public entry must ship
  const required = [
    'ew-solid-ui/dist/index.mjs',
    'ew-solid-ui/dist/index.d.ts',
    'ew-solid-ui/dist/headless.mjs',
    'ew-solid-ui/dist/headless.d.ts',
    'ew-solid-ui/dist/locale.mjs',
    'ew-solid-ui/dist/styles.css',
    'ew-solid-pro/dist/index.mjs',
    'ew-solid-pro/dist/pro.css',
  ]
  for (const file of required) {
    if (!existsSync(join(workDir, 'node_modules', file))) fail(`产物缺少 ${file}`)
  }

  // 文案必须真的进包：0.0.7 就是漏了 pro.dutyRoster* / locale keys must be bundled
  const localeModule = await import(
    pathToFileURL(join(workDir, 'node_modules/ew-solid-ui/dist/locale.mjs')).href
  )
  for (const lang of ['zhCN', 'enUS']) {
    const messages = localeModule[lang]
    if (!messages?.readAloud) fail(`${lang} 缺少 readAloud 文案 / missing readAloud copy`)
    for (const key of ['dutyRosterSearch', 'dutyRosterPublishSuccess', 'dutyRosterShiftMorning']) {
      if (!messages?.pro?.[key]) fail(`${lang} 缺少 pro.${key} 文案 / missing pro.${key}`)
    }
  }
  if (!readInstalled('ew-solid-ui/dist/index.d.ts').includes('ReadAloud')) {
    fail('index.d.ts 缺少 ReadAloud')
  }
  const headlessTypes = readInstalled('ew-solid-ui/dist/headless.d.ts')
  for (const key of ['useReadAloud', 'useImageCompress']) {
    if (!headlessTypes.includes(key)) fail(`headless.d.ts 缺少 ${key}`)
  }

  run('npx', ['tsc', '--noEmit'])
  run('npx', ['vite', 'build'])
  console.log('smoke passed: 安装、类型、构建均通过 / install, types and build all passed')
} finally {
  rmSync(workDir, { recursive: true, force: true })
}