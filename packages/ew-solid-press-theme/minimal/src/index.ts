// 极简主题不依赖任何组件库，样式随入口一起引入，
// 站点只需配置 theme: 'ew-solid-press-theme-minimal'。
// The theme has no UI-library dependency and ships its styles with the entry, so
// a site only needs theme: 'ew-solid-press-theme-minimal'.
import './styles.css'

export { Layout } from './Layout'
export { DocPage, PageLayout, NotFound } from './DocPage'
export { Home } from './Home'
export { ComponentPage } from './ComponentPage'