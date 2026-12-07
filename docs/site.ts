/**
 * 文档站内置演示的统一地址。
 * GitHub Pages 部署在 /ew-solid-ui/ 下，阿里云 ESA 部署在根路径 /，
 * 因此生产环境一律用相对路径，跟随当前站点所在主机与子路径。
 */
export const ADMIN_DEMO_URL = import.meta.env.PROD ? './admin/' : 'http://localhost:5186'
export const FULL_DEMO_URL = import.meta.env.PROD ? './full/' : 'http://localhost:5187'

/** 官方演示在 GitHub Pages 上的绝对地址前缀 */
const OFFICIAL_GITHUB_BASE = 'https://eveningwater.github.io/ew-solid-ui/'

/**
 * 案例数据里可能带着 GitHub 绝对地址；在 ESA 镜像上访问时应留在当前主机。
 * 只改官方演示地址，第三方项目地址保持原样。
 */
export function resolveDemoUrl(url?: string): string | undefined {
  if (!url || !url.startsWith(OFFICIAL_GITHUB_BASE)) return url
  if (!import.meta.env.PROD) return url
  return `./${url.slice(OFFICIAL_GITHUB_BASE.length)}`
}

/** 是否正运行在国内镜像上（用于隐藏指向自身的导航项） */
export const isDomesticMirror =
  typeof location !== 'undefined' && location.hostname === 'ew-solid-ui.eveningwater.com'