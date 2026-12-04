import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, createServer, preview as vitePreview } from 'vite'
import solid from 'vite-plugin-solid'
import { scanContent } from '../content'
import type { ResolvedDocsConfig, RouteRecord, SearchDoc } from '../types'
import { createDocsPlugin } from './index'
import { absolutePageUrl, createPageHtml, pageAssetsFromManifest, stripHtml, type PageAssets } from './html'
import {
  applyConfigResolved,
  applyExtendRoutes,
  applyTransformHtml,
  runBuildEnd,
  runBuildStart,
} from './plugins'

/** 运行时以源码发布，由站点构建按 client / ssr 模式分别编译 */
const packageRoot = fileURLToPath(new URL('..', import.meta.url))

const clientEntry = (): string => join(packageRoot, 'src/runtime/entry-client.tsx')
const serverEntry = (): string => join(packageRoot, 'src/runtime/entry-server.tsx')

const outputFile = (outDir: string, path: string): string =>
  path === '/' ? join(outDir, 'index.html') : join(outDir, path.replace(/^\/+/, ''), 'index.html')

const readTitle = (head: string, fallback: string): string => {
  const match = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return match ? match[1].trim() : fallback
}

const extractMainHtml = (app: string): string => {
  const match = app.match(/<main[\s\S]*?<\/main>/i)
  return match ? match[0] : app
}

const writeSearchIndex = async (outDir: string, docs: SearchDoc[]): Promise<void> => {
  await writeFile(join(outDir, 'search-index.json'), JSON.stringify(docs), 'utf-8')
}

const writeSitemap = async (config: ResolvedDocsConfig, routes: RouteRecord[]): Promise<void> => {
  if (!config.siteUrl) return
  const urls = routes
    .map(route => `  <url><loc>${absolutePageUrl(config.siteUrl, config.base, route.path)}</loc></url>`)
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  await writeFile(join(config.outDir, 'sitemap.xml'), xml, 'utf-8')
}

export interface BuildResult {
  routes: number
  outDir: string
  duration: number
}

/** 两阶段构建：客户端产物 + SSR 入口，再逐页预渲染成独立 HTML */
export const buildSite = async (config: ResolvedDocsConfig): Promise<BuildResult> => {
  const startedAt = Date.now()
  applyConfigResolved(config)
  await runBuildStart(config)
  const { routes: scanned } = scanContent(config)
  const routes = applyExtendRoutes(config, scanned)
  if (!routes.length) throw new Error('[ew-solid-press] 没有扫描到任何内容，请检查 srcDir 与 locales.dir')

  const ssrOut = join(config.root, '.ew-solid-press', 'server')

  await build({
    configFile: false,
    root: config.root,
    base: config.base,
    logLevel: 'info',
    plugins: [createDocsPlugin(config), solid({ ssr: true })],
    build: {
      outDir: config.outDir,
      emptyOutDir: true,
      manifest: true,
      target: 'es2020',
      rollupOptions: { input: { app: clientEntry() } },
    },
  })

  await build({
    configFile: false,
    root: config.root,
    base: config.base,
    logLevel: 'warn',
    plugins: [createDocsPlugin(config), solid({ ssr: true })],
    build: {
      ssr: serverEntry(),
      outDir: ssrOut,
      emptyOutDir: true,
      target: 'es2020',
      rollupOptions: {
        output: { format: 'esm', entryFileNames: 'server.mjs', chunkFileNames: 'chunks/[name]-[hash].mjs' },
      },
    },
  })

  const manifestFile = join(config.outDir, '.vite', 'manifest.json')
  const manifest = JSON.parse(await readFile(manifestFile, 'utf-8')) as Record<
    string,
    { file: string; css?: string[]; isEntry?: boolean; imports?: string[] }
  >
  const assets: PageAssets = pageAssetsFromManifest(config.base, manifest)

  const server = (await import(`${pathToFileURL(join(ssrOut, 'server.mjs')).href}?t=${Date.now()}`)) as {
    render: (path: string) => Promise<{ app: string; head: string; hydration: string }>
  }

  const searchDocs: SearchDoc[] = []

  for (const route of routes) {
    const { app, head, hydration } = await server.render(route.path)
    const title = readTitle(head, route.title ? `${route.title} · ${config.title}` : config.title)
    const description =
      (route.meta?.description as string | undefined) || config.description || config.title
    const html = applyTransformHtml(
      config,
      createPageHtml({
        config,
        title,
        description,
        head,
        app,
        assets,
        path: route.path,
        lang: config.locales.find(locale => locale.key === route.locale)?.lang,
        hydration,
      }),
      route.path,
    )
    const file = outputFile(config.outDir, route.path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html, 'utf-8')

    const content = stripHtml(extractMainHtml(app))
    if (content) {
      searchDocs.push({
        id: `${route.locale}:${route.path}`,
        path: route.path,
        locale: route.locale,
        title: route.title ?? title,
        text: content.slice(0, 2000),
      })
    }
  }

  const notFound = applyTransformHtml(
    config,
    createPageHtml({
      config,
      title: `404 · ${config.title}`,
      description: config.description,
      head: '',
      app: '',
      assets,
      path: '/404',
      empty: true,
    }),
    '/404',
  )
  await writeFile(join(config.outDir, '404.html'), notFound, 'utf-8')

  await writeSearchIndex(config.outDir, searchDocs)
  await writeSitemap(config, routes)
  await runBuildEnd(config, { outDir: config.outDir, routes: routes.length })

  return { routes: routes.length, outDir: config.outDir, duration: Date.now() - startedAt }
}

export const devSite = async (config: ResolvedDocsConfig, port?: number): Promise<void> => {
  applyConfigResolved(config)
  const server = await createServer({
    configFile: false,
    root: config.root,
    base: config.base,
    // 站点没有 index.html，由 docs 插件在导航请求时补 HTML 外壳
    // No index.html exists; the docs plugin serves the shell for navigation requests.
    appType: 'custom',
    logLevel: 'info',
    plugins: [createDocsPlugin(config), solid()],
    // 没有 index.html 可扫描，显式告诉 Vite 依赖预构建的入口
    optimizeDeps: { entries: [clientEntry()] },
    server: { port: port ?? 5173 },
  })
  await server.listen()
  server.printUrls()
}

export const previewSite = async (config: ResolvedDocsConfig, port?: number): Promise<void> => {
  const server = await vitePreview({
    configFile: false,
    root: config.root,
    base: config.base,
    build: { outDir: config.outDir },
    preview: { port: port ?? 4173 },
  })
  server.printUrls()
}