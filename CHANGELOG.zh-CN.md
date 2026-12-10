# 更新日志

本项目的所有重要变更都记录在这里，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)，
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

## [0.0.12] - 2026-12-10

### 新增

- 新增 8 个组件：`Canvas`（WebGL / 2D 画布，带 DPR 上限、`fps` / `maxPixels` / `quality` 限制、`onStats`、上下文丢失恢复、`paused`、`overlay` 与 `onResize`）、`LoadingOverlay`（`overlay | inline | bar` 三种形态、确定/不确定进度，以及带重试的 `error` 状态）、`ControlPanel`（schema 行、`inline | stacked` 布局、popover / drawer 模式、快捷键与 `storageKey` 持久化）、`RichTextEditor` 与 `CodeEditor`（适配器形态，提供 WangEditor / Monaco 工厂和内置 ew-code-editor iframe 桥）、`Kbd`、`Scrollbar`（可拖动滑块、点击轨道、`always` 与 `native` 模式）、`ThemeSwitcher`（`dots | tabs | select`）
- 新增 `glass` 琉璃主题：卡片、浮层、输入框、按钮、Tabs、布局外壳与表头获得背景模糊、内描边、外边框和高光；随 `styles.css` 内置，也可单独引入 `ew-solid-ui/styles/glass.css`，在不支持 `backdrop-filter` 或系统开启“降低透明度”时回退为不透明表面
- `ThemeProvider` / `useTheme`：通过 `mode` / `setMode` 提供 `light` / `dark` / `system` / `custom` 四种模式，持久化、跨标签页同步与系统偏好交给 `@ew-color-picker/theme`；`vars`、`isDark` 暴露当前变量与暗色标记，`custom` / `setCustom` 接收 vendor 语义入参（`baseColor` 以及 `textColor` / `background` / `scheme` / `gradient`），由 `deriveTokens` 推导完整 `--ew-*`
- 新增 `ew-solid-ui/theme/vendor` 子路径：再导出 `createThemeManager`、`createThemeSwitcher`、`createThemePanel` / `createThemeTabs` / `createThemeSelect`、`resolveTheme`、`deriveTokens` 与相关类型，用 vendor 形态的切换器不必另装依赖，同时把面板 / Tabs / Select 的 UI 依赖隔离出主入口；`useThemeSwitcher` 是对应的 Solid 适配器
- 样式按需引入：新增 `dist/styles/core.css`（reset + 令牌 + 主题），`dist/components/*.css` 改为自包含并在顶部 `@import` 它依赖的组件（如 `tabs.css` 带上 `button.css` / `icon.css`），`dist/styles/vendor/*.css` 可单独引入，应用可以只带令牌和实际用到的组件
- 新增 10 个 headless 能力：`createElementSize`、`createAnimationLoop`、`createFullscreen`、`createDeviceOrientation`、`useHotkey`、`createWebGLSupport`、`createReducedMotion`、`createPerformanceMonitor`、`createIdle`、`createPageVisible`
- Canvas 与 three 相关能力：`captureCanvas`、`createAssetProgress`（含 `setExpected`）、`createPointer`、`createDisposeScope`、`bindLoadingManager`，以及可选 Draco / KTX2 / meshopt、统一释放的 `createGLTFLoader`；`three` 与 `highlight.js` 保持可选 peer
- `Button`：新增 `shape="circle"`、`iconOnly`、`classList`、`contentClass`，`ref` 在 plain 下指向原生 `button` / `a`、其它形态指向内层按钮，并声明 pointer / wheel 事件，自定义拖拽控件不再需要整文件 `@ts-nocheck`
- `Switch`：新增 `label`、`aria-label`、`id` 与 `size="lg"`，`name` / `value` / `required` 会渲染隐藏 checkbox，原生表单与 `Form` 能提交与开关一致的状态
- `Dropdown`：新增 `virtualRef` 与受控 `open` / `onOpenChange`，任何提供 `getBoundingClientRect` 的锚点（例如右键指针位置）都能打开菜单且不绑定默认触发事件；`children` 变为可选
- `Statistic`：新增 `as="output"`、`for`、`live`，实时读数可用原生 `<output>` 语义，静态统计仍为 `div`；`Slider` 新增 `ariaLabel`、读数的 `for` 与外部 `id`
- `Icon`：新增 `paths` 内联自定义图形、`registerIcon` / `unregisterIcon` 运行时注册、`IconShapeStyle` 的 `fillRule` / `clipRule`、5 个工具类图标与 `bullet` 标记
- 字段与布局出口：`InputField` / `TextareaField` 新增 `variant="plain"`，`Typography.Link` 新增 `bare`，`Empty` 新增 `align`，`List` 支持 `grid.column="auto-fit"`，`Card` 新增 `bare` / `bodyStyle`，`Layout` 新增 `bare` 且各区域支持 `ref`，`Tooltip` / `Popover` 新增 `hostClass` / `hostStyle` / `kbd`，`Affix` / `Anchor` / `BackTop` / `Tour` / `ThemeProvider` 的 `target` 接受选择器字符串

### 变更

- `Switch` 与 `Tabs` 改为基于 `@ew-color-picker/switch` 与 `@ew-color-picker/tabs/core`：开关控件、原生 checkbox、`role=switch`、禁用态与尺寸来自 vendor，加载动画、`checkedText` / `uncheckedText` 和富文本标签由本库渲染进 vendor 插槽；对外 props 不变（`size` 仍为 `sm | md`，新增 `lg`，`--ew-switch-*` 变量全部保留），但内部类名迁到 `.ewcp-switch*`，消费者对 `.ew-switch__track` / `__thumb` / `--checked` / `--disabled` / `--sm` 的覆盖不再生效；Tab 状态、roving tabindex 与 `aria-*` 由无 DOM 的内核提供，id 会对 key 做规范化，`activeKey` 缺失或禁用时回退到第一个可用项，重复点击已激活项不再触发 `onChange`
- 主题定制改为语义化：`ThemeSwitcher` 的自定义面板提供四种模式加强调色 / 文字色 / 底色三个取色器，不再暴露四个原始 `--ew-*` 变量；使用渐变背景时 `ThemeProvider` 会从 vendor 基线预设推导阴影、玻璃层与语义令牌
- 升级 `@ew-color-picker/*` 至 `2.0.30` 并重新生成 vendor 样式（取色器新增对比行与对比度徽标）；`useStorage` / `ThemeProvider` 改用 `@ew-color-picker/utils/solid`，`ew-responsive-store` 不再是直接依赖
- `CodeBlock` 内置轻量同步高亮器（`id: 'ew'`），覆盖 ts / tsx / js / jsx / css / html / json / bash / md 与自动识别，主入口不再依赖 highlight.js；`highlighter` prop 与 `CodeHighlighter` 契约不变，`highlightJsHighlighter` / `registerCodeLanguages` 迁到 `ew-solid-ui/components/code-block/hljs`
- `Canvas`、`LoadingOverlay`、`ControlPanel` 与取色器面板的默认文案改为来自 `useLocale`，仍可被 props 覆盖；`Masonry`、`Mentions`、`BubbleList` 复用 headless 的尺寸 / 帧调度能力，`canUseDOM` 复用 `@ew-color-picker/utils` 的调用时判断
- 文档：新增「AI 最佳实践」页、包含 18 条 antd 与 22 条 Element Plus 映射的《从 Ant Design / Element Plus 迁移》章节、`ThemeSwitcher` / `Kbd` / `Scrollbar` / `Canvas` / `LoadingOverlay` / `ControlPanel` / `RichTextEditor` / `CodeEditor` 文档页、琉璃主题与按需 CSS 指南、Shadow DOM 挂载章节，并说明 `ew-solid-bits` 属可选包（`ew-solid-ui/bits` 只是再导出，仍需自行安装）
- 随本次一起发布：`ew-viewer@0.0.4`（极简预览模式）与 `ew-auto-image@0.0.3`（模板工具改用 `@ew-color-picker/utils`），主包因此依赖它们的稳定版本；`ew-solid-bits`、`ew-solid-press`、文档主题包与 `create-ew-solid-ui` 继续停留在各自的预发布版本线上，待单独验证后再提升为稳定版

### 修复

- `Popover`：`padding: 0` 的重置被同权重的 tooltip 规则压过，卡片被内缩、箭头浮在上方；现在重置规则胜出，箭头改用 `--ew-card` / `--ew-line`（带琉璃层覆盖）而不是继承 tooltip 的透明填充；`Button` 的 `plain` 现在会转发 `style`
- 选择器、区间与下拉面板（`DatePicker` / `TimePicker`、`AutoComplete` / `Mentions` / `Cascader` / `TreeSelect`）在打开时测量下方空间、不够就翻到触发器上方，不再被视口底部截断；`Tour` 使用同一套几何逻辑并做交叉轴收敛，不再依赖 `translate(-50%)` 居中
- `Tooltip`：去掉为旧版 vendor 保留的 `requestHide` 覆盖，点击触发的浮层重新支持外部点击、Esc 与 `autoClose` 关闭
- `Scrollbar` 的样式未进入 `styles.css` 与 `components/scrollbar.css`；构建脚本改为从源码自动发现组件样式并按引用关系排序，不再依赖手工清单，新增组件不会再被漏掉
- `NumberInput` 通过 `aria-label` / `placeholder` / 内置文案为输入框提供可访问名称，步进与清空按钮在挂载后补上 `aria-label`，`ControlPanel` 数字行使用行标签作为名称，消除了 axe 的 `label` / `button-name` 报错
- `FormItem` 通过 `for` / `id` 关联内部字段与标签，`Upload` 的隐藏文件输入框具备可访问名称
- `EWImage` 的 plain 模式支持 `class`，`ProLayout` 侧栏折叠时隐藏品牌标题并居中 logo，`DataTable` 表头全选框与数据行对齐，`PasswordField` 不再在眼睛按钮前出现多余分隔线
- `Canvas`：只有在上下文可用且未暂停时才运行渲染循环，`overlay` 插槽不再吞掉指针事件，`ref` 暴露根容器
- `--ewcp-*` 桥接覆盖 `.ewcp-select`、`.ewcp-select__dropdown` 与 `.ew-control-panel`，作用域化的 vendor 主题切换器样式随 `styles.css` 与 `styles/vendor/ew-color-picker-theme.css` 一并发布

## [0.0.12-beta.24] - 2026-12-10

### 变更

- 按需 CSS：`ew-solid-ui/components/*.css` 顶部会自动 `@import` 它依赖的组件样式（如 `tabs.css` 带上 `button.css` / `icon.css`），按需方案只需要引用实际用到的组件，不必再手工补基础组件

## [0.0.12-beta.23] - 2026-12-10

### 新增

- `Typewriter`（ew-solid-bits）：新增 `render`，整个替换 `.ew-typewriter__text` 元素（例如换成代码高亮组件），回调收到 `value` / `typing` / `progress` 与 `cursor` 光标节点，光标位置由 render 自行摆放、不再自动补兄弟节点；本条以 `ew-solid-bits@0.0.6-beta.3` 单独发布 beta

### 修复

- `Scrollbar` 的样式未进入 `styles.css` 与 `components/scrollbar.css`：构建脚本的组件样式清单漏登记，补齐后按需 CSS 与全量 CSS 都能拿到滚动条样式

## [0.0.12-beta.22] - 2026-12-10

### 新增

- `Typewriter`（ew-solid-bits）：新增受控模式与命令式实例，`text` 变化时从当前进度续打，`ref` 暴露 `type` / `pause` / `resume` / `skip` / `reset`，`type` 完成返回 `true`、被打断返回 `false`，并补 `interval` / `autoStart` / `onChar` / `onComplete`；减弱动效时一次写入全文；`skip` 支持直接传全文，新增 `setValue` 用于外部回写（同步 `target` / `cursor`，不触发 `onChar` / `onComplete`）与只读 `value`（供无法使用渲染形态的消费方读取，也覆盖减弱动效下 `onChar` 不触发的情况）；本条以 `ew-solid-bits@0.0.6-beta.1` 单独发布 beta
- `Scrollbar`：新增自定义滚动条组件，隐藏原生滚动条并按内容比例绘制滑块，支持拖动、点击轨道跳转、`always` 常显、`native` 原生模式与实例方法（`setScrollTop` / `setScrollLeft` / `update`）
- `ThemeSwitcher`：自定义面板的取色器改为按需加载，`custom={false}` 或未展开面板时不再把取色器打进首屏包
- `Spin`：`dots` 变体支持 `size`（含数字，按 1/4 换算成单点直径）与 `paused`（保留三点但暂停动画），三个点开放 `--ew-spin-dot-color-1/2/3` 与 `--ew-spin-dot-size`
- `ThemeProvider` / `useTheme`：新增 `vars` 与 `isDark` 访问器，宿主可直接用当前主题的变量铺页面底色并跟随深浅
- `ThemeProvider` / `useTheme`：新增 `light` / `dark` / `system` / `custom` 四种模式与 `mode` / `setMode`；模式状态、持久化、跨标签同步与系统偏好跟随都交给 `@ew-color-picker/theme`
- `useTheme`：`custom` / `setCustom` 接收 `@ew-color-picker/theme` 的语义输入（`baseColor` 必填，另有 `textColor` / `background` / `scheme` / `gradient` / `backgroundGradient`），全套 `--ew-*` 由 vendor 的 `deriveTokens` 推导
- `Layout` / `LayoutHeader` / `LayoutSider` / `LayoutContent` / `LayoutFooter`：补 `ref`，可直接拿到根节点做测量与浮层定位
- 新增子路径 `ew-solid-ui/theme/vendor`：原样转出 `@ew-color-picker/theme` 的 API（`createThemeSwitcher`、`createThemePanel` / `createThemeTabs` / `createThemeSelect`、`createThemeManager`、`resolveTheme`、`deriveTokens` 与全部类型），想直接用 vendor 的三种主题切换形态时不必再单独装依赖；独立子路径是为了不把 panel / tabs / select 的 UI 依赖塞进根入口

### 变更

- `ThemeSwitcher`：自定义面板改为四种模式 + 三个语义取色项（主色 / 文字 / 底色），不再直接暴露 4 个 `--ew-*` 变量
- `useTheme`：`customVars` / `setCustomTheme` / `resetCustomTheme` 换成 `custom` / `setCustom` / `resetTheme`，对 `0.0.12-beta.19` 的自定义主题 API 属于破坏性变更
- `Switch`：底层换成 `@ew-color-picker/switch`，原生 checkbox + `role=switch`、尺寸与禁用态都交给 vendor，`loading` 的转圈、`checkedText` / `uncheckedText` 与富文本 `label` 由本库渲染进 vendor 的 thumb 与 label 槽位；公开 API 不变，`size` 映射成 `--small` / `--default` / `--large` 类名，`--ew-switch-*` 变量全部保留；受控模式下父级没接受变更时会把原生状态拉回受控值
- `Tabs`：激活项、方向键与 Home / End 移动、`role` / `id` / `aria-*` 与 roving tabindex 交给 `@ew-color-picker/tabs/core`（无 DOM 内核），渲染仍是 Solid + `Button`，`TabItem.children` / `position` / `type` / `closable` 不变；`aria-controls` 只在该标签有面板时输出
- `ControlPanel`：toggle 行不再嵌套 `<label>`（开关自身已是 label），改成整行可点并跳过源自开关内部的点击，避免重复切换
- 文档：Spin 三点动画示例补尺寸、`paused` 与三点配色 token；主题指南补充四种模式、语义自定义输入与 `vars` / `isDark`
- 文档：Overview 新增「从 Ant Design / Element Plus 迁移」，拆成 antd 18 组、Element Plus 22 组两张对照表（含 v-model、el-* 子组件、scoped slot、createForm 校验、ElMessageBox 等专有写法），并补充受控约定、CSS 变量与响应式模型三条迁移说明
- 文档：明确 `ew-solid-bits` 是按需安装的扩展包 —— `ew-solid-ui/bits` 只是转发同一套 API，仍需先 `pnpm add ew-solid-bits` 并单独引入 `ew-solid-bits/styles.css`，README 与 Bits 文档页均已补安装步骤

### 修复

- `ThemeProvider`：自定义主题使用渐变底色时保留渐变本身作为 `--ew-paper`，并按首个色标推导明暗；shadow、glass 与语义色回落到对应的基底预设，不再静默判成浅色

## [0.0.12-beta.21] - 2026-12-09

### 新增

- `Statistic`：新增 `as="output"`、`for` 与 `live`，实时读数可用原生 `<output>` 的 status 语义并关联表单控件，`live` 默认关闭（`aria-live="off"`）避免高频读数刷屏，静态统计仍默认 `div`；`Slider` 的数值输出补 `for`，并支持外部 `id` 关联内部 range
- `Icon`：`IconShapeStyle` 补 `fillRule` / `clipRule`（`nonzero | evenodd`），配合 `paths` 自定义图形可以直接做镂空
- `Button`：`ButtonProps` 补 `ref` 与 `onPointerDown` / `onPointerUp` / `onPointerCancel` / `onWheel`；plain 的 `ref` 指向直出的原生 `button` / `a`，其余形态指向内部按钮，自绘拖拽控件（旋钮、画笔尺寸）不用再整文件 `@ts-nocheck`
- 文档：Button 补非 plain 形态 `.ew-btn-host` 包裹导致子代选择器失效的说明，Guide 新增「Shadow DOM 挂载」一节（`?inline` 注入顺序与浮层位置）

### 变更

- `ew-solid-press@0.0.6-beta.7` 与 `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.5`：把 `@ew-color-picker/utils` 对齐到 `^2.0.29`，文档构建不再解析到旧的嵌套副本，与 `ew-viewer` 使用同一份工具函数

### 修复

- `NumberInput`：输入框补可访问名称（显式 `aria-label` > placeholder > 内置文案），步进与清除按钮挂载后自动补 `aria-label`，新增 `numberInput` 本地化文案（`label` / `increase` / `decrease` / `clear`）；`ControlPanel` 的数字行改用行标签作为名称，修复 `/control-panel` 页面 axe 报的 `label` / `button-name` 违规
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7`：修复主题包 typecheck 引用主包源码时报 `classifyCss` 参数未使用的错误；`0.0.8-beta.6` 的文档包发布在 typecheck 阶段中止，未发到 npm

## [0.0.12-beta.20] - 2026-12-09

### 修复

- `Popover`：popper 上的 `padding: 0` 被 `tooltip.css` 中同权重的 `.ew-tooltip-popper.ewcp-tooltip` 覆盖，卡片内缩 6 / 10px、箭头浮在卡片上方 6px；重置改用三连类名压过 tooltip，箭头改用自己的 `--ew-card` / `--ew-line` 配色（glass 主题单独覆盖），不再继承 tooltip 的透明底与浅色描边
- `Button`：`plain` 补上 `style` 透传，自定义配色不用再塞到内层 `span`；其余形态落在宿主 span 上
- `DatePicker` / `TimePicker`、日期 / 时间范围面板、`AutoComplete` / `Mentions` / `Cascader` / `TreeSelect` 的下拉面板：原先固定向下展开，靠近视口底部会跑出屏幕；现在打开时测量下方空间（复用 `@ew-color-picker/utils` 的浮层几何计算），不足时自动上翻，间距与各自 CSS 对齐（4px / 6px）
- `Tour`：面板定位改用同一套几何计算，首选 `placement` 放不下时翻到对侧，交叉轴夹回视口（含 5px 留白），不再依赖 `translate(-50%)` 居中

## [0.0.12-beta.19] - 2026-12-09

### 新增

- `ThemeSwitcher`：6 套预设之后追加「自定义」入口，点击展开浮层面板，可调 `--ew-accent`、`--ew-paper`、`--ew-card`、`--ew-ink` 四个变量，主题立即切到自定义并按 `${storageKey}-custom` 持久化；面板底部的重置按钮会清空自定义值并回到经典主题；新增 `custom` 属性（默认 `true`）可关闭该入口
- `ThemeProvider` / `useTheme`：新增 `customVars`、`setCustomTheme`、`resetCustomTheme`；自定义主题以 classic 预设为底，只把 4 个变量写成内联样式，深浅标记由 `--ew-paper` 的亮度推导，存储中的非法数据会被忽略

## [0.0.12-beta.18] - 2026-12-09

### 新增

- `Affix`、`Anchor`、`BackTop`、`Tour`、`ThemeProvider` 的 `target` 与 `createFullscreen` 首参支持选择器字符串，统一经 `resolveElement` 解析元素 / 选择器 / 访问器，未命中时仍返回 `undefined`

## [0.0.12-beta.17] - 2026-12-09

### 变更

- 升级 `@ew-color-picker/*` 到 `2.0.30` 并重新生成 vendor 样式（颜色选择器新增对比行与对比度徽标）；`useStorage` / `ThemeProvider` 改为从 `@ew-color-picker/utils/solid` 引入，`ew-responsive-store` 不再作为直接依赖；`ew-viewer@0.0.4-beta.2`、`ew-auto-image@0.0.3-beta.2`、`ew-solid-press@0.0.6-beta.8`、`ew-solid-press-theme-ew-solid-ui@0.0.8-beta.6` 与 `ew-solid-press-theme-skins@0.0.2-beta.2` 同步对齐到 `^2.0.30`

## [0.0.12-beta.16] - 2026-12-08

### 修复

- `Dropdown`：箭头贴边时与菜单卡片圆角脱节、露出完整菱形，按圆角加大箭头安全距离，箭头根部重新贴合卡片直边

## [0.0.12-beta.15] - 2026-12-08

### 新增

- `Dropdown`：新增虚拟触发 `virtualRef` 与受控 `open` / `onOpenChange`，`children` 变为可选；传入任意 `getBoundingClientRect` 锚点即可在触发器之外（例如鼠标右键位置）弹出菜单，虚拟模式下不再绑定默认触发事件

### 变更

- `Dropdown`：浮层重新显示箭头，箭头补齐卡片底色与外向描边，与 Tooltip / Popover 的浮层观感一致

## [0.0.12-beta.14] - 2026-12-08

### 修复

- 补齐主题切换器的 vendor 样式产物：`useThemeSwitcher` 的 UI 样式现在会进入 `styles.css`，按需方案可通过 `styles/vendor/ew-color-picker-theme.css` 单独引入

## [0.0.12-beta.13] - 2026-12-08

### 新增

- 新增 `glass`（琉璃）主题：浅色玻璃视觉，页面底色为柔和渐变，卡片、弹层、输入框、按钮、分段控制器、标签页、布局与表格表头通过 `styles/glass.css` 获得背景模糊、内圈高光、外圈描边与斜向镜面；全量 `styles.css` 已内置，`core.css + 按组件 CSS` 方案可单独引入 `ew-solid-ui/styles/glass.css`，不支持 `backdrop-filter` 或开启降低透明度时回退为实色表面
- `ew-solid-press@0.0.6-beta.6`：内置主题为 Markdown 代码块补上卡片外观与复制按钮，示例源码的复制按钮挂在示例工具条右侧并在构建期预高亮；组件页源码默认纯文本，通过 `themeConfig.codeBlock.highlight` 与 `setCodeHighlighter` 注册站点自己的高亮器后才着色，运行时包不内置任何高亮依赖；新增 `themeConfig.codeBlock`（`true | false | 选项对象`）控制开关、文案、恢复延迟与容器类名，运行时导出 `CodeCopyButton`、`CodeSource` / `HighlightedCode` 与 `resolveCodeBlockOptions`
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.4` 与 `ew-solid-press-theme-minimal@0.0.1-beta.2`：补充代码块卡片与复制按钮样式，统一使用 `.ew-code-copy` / `.ew-code-copy--copied`
- `ew-solid-pro`：`ProLayout` 新增 `contentBare`、`contentClass`、`contentStyle`，内容区可以去掉默认内边距或交给业务类名与内联样式，后台布局不再需要覆盖 `.ew-pro-layout__content`
- `ThemeSwitcher`：读取 `ThemeProvider` 的 6 套主题，提供 `variant="dots" | "tabs" | "select"` 三种形态，支持 `labels` 覆盖显示名、`aria-label` 指定整组名称、`onChange` 切换回调；内部复用 Button、Tabs、Select，不再单独造控件
- `ew-viewer@0.0.4-beta.1`：新增 `mode: 'minimal'` 极简预览，只保留遮罩与图片，遮罩带背景模糊、点击遮罩即可关闭，不渲染工具条、缩略图、标题与关闭按钮
- `EWImage`：新增 `previewMode="minimal"`，点击图片即可打开极简预览层，不再渲染工具条、缩略图、标题与关闭按钮
- `Kbd`：基于原生 `kbd` 的按键芯片，等宽字体加键帽阴影；`keys` + `separator` 渲染组合键，`size` 支持 `sm | md`，`aria-label` 用于 ⌘/Ctrl 这类读屏不直观的按键；Tooltip 的 `kbd` 插槽改为复用它
- `useThemeSwitcher`：`@ew-color-picker/theme` 的 Solid 适配层，对齐官方 react / vue hooks；通过 ref 挂载 vendor 的 tabs / select / panel 形态，暴露 `state`、`mode`、`resolved`、`setMode`、`setPalette`、`setCustom`、`reset`，明暗模式、系统偏好与持久化交给 vendor manager，作用于 `--ewcp-*` 令牌

### 变更

- `Tabs`：标签与面板 id 会对 key 做归一化，空格或特殊字符不再破坏 `aria-controls` / `aria-labelledby`；`activeKey` 失效或命中禁用项时回退到首个可用标签，不再出现无面板
- `Switch`：新增 `name` / `value` / `required`，按需输出隐藏 checkbox，原生 form 与 `Form` 提交到的值与开关状态一致；`size` 增加 `lg`
- 升级 `@ew-color-picker/*` 到 `2.0.29` 并新增 `@ew-color-picker/theme`；`ew-viewer@0.0.4-beta.1` 与 `ew-auto-image@0.0.3-beta.1` 的 `createElement` / `escapeAttribute` / `toCssUrl` / `handleTemplate` 改为使用 `@ew-color-picker/utils`，peer 区间同步升到 `^2.0.29`；同步重新生成 tooltip 的 vendor 样式以适配箭头描边变化，主题切换器 UI 以 `.ewcp-theme-scope` 作用域输出 `ew-color-picker-theme.css`，避免 `ew-*` 类名与本库组件冲突
- `CodeBlock`：默认高亮器改为内置轻量同步高亮器（`id: 'ew'`），主入口不再依赖 highlight.js，仍内置 ts / tsx / js / jsx / css / html / json / bash / md 与自动检测；`CodeHighlighter` 契约与 `highlighter` prop 保持不变
- `highlight.js` 从 `dependencies` 移到可选 `peerDependencies`（`devDependencies` 保留给测试与文档）；`highlightJsHighlighter`、`registerCodeLanguages` 迁移到 `ew-solid-ui/components/code-block/hljs`，需要显式注册后使用

### 修复

- `Tooltip`：去掉只为旧版 `@ew-color-picker/tooltip` 兜底的 `requestHide` 覆写；2.0.29 只在 hover 触发时才绑定浮层指针事件，click 打开的浮层重新支持外部点击、Esc 与 `autoClose` 关闭
- `Tabs`：没有 `children` 的标签不再渲染空的 `role="tabpanel"` 面板，也不再输出指向空面板的 `aria-controls`；后台纯标签栏不用再额外写 `display: none`
- 主题演示站未开启 `markdown.math` 且缺少 KaTeX 样式，编写指南里的公式显示为原始 LaTeX；四个主题配置统一继承 `math: true` 并引入 KaTeX 样式

### 文档

- press 配置参考补充 `themeConfig.codeBlock` 与代码块样式钩子
- 新增「AI 最佳实践」页面，按包覆盖 ew-solid-ui、pro、bits、charts、press 与主题、admin、CLI 及媒体工具，并附提示词模板与提交前自查清单
- `llms.txt` 更新到 0.0.12，补齐全部包说明、宿主与 bare 用法、`core.css` 接入方式与最佳实践入口
- 文档站侧栏导航恢复左对齐：图标与文字不再被 Button 内容层居中，外链项悬停不再出现下划线
- CodeBlock 文档更新默认引擎、highlight.js 子入口的接入方式与 `highlighter` 默认值
- Tabs 文档补充纯标签栏语义与 `closable` / `onClose`，ProLayout 文档补充内容区三个新属性
- 主题文档更新为 6 套主题，补充琉璃主题的玻璃层、`styles/glass.css` 接入方式与降级说明；首页、README、`llms.txt` 与颜色选择器说明同步更新
- 新增 `ThemeSwitcher` 组件页，包含圆点 / 标签页 / 下拉三种形态、自定义主题名与完整属性表；文档站顶栏、首页与 README 主题示例改用该组件，不再各自维护主题圆点
- Switch 文档补充 `lg` 尺寸、`name` / `value` / `required` 表单提交示例与隐藏 checkbox 说明
- 新增 `Kbd` 组件页，包含单键 / 组合键、帮助弹窗快捷键、尺寸示例与完整属性表
- ThemeSwitcher 页新增 `useThemeSwitcher` 的 vendor 适配示例，覆盖 light / dark / system 模式

## [0.0.12-beta.12] - 2026-12-07

### 新增

- `Popover`：新增 `hostClass` 与 `hostStyle`，透传给 Tooltip 宿主，与 Tooltip 的宿主出口对齐，触发器需要自定义盒子时不用再写业务选择器
- `Button`：非 plain 形态新增 `contentClass` 内容层类名，内容层默认居中；`id` 与 `data-*` 补齐类型并透传
- `Card`：新增 `bare`、`style`、`bodyStyle`，裸容器不再裁掉溢出的浮层
- `Layout`：`Header`、`Content`、`Footer`、`Sider` 支持 `bare`，去掉默认高度、内边距、边框、背景与 overflow
- `EWImage`：plain 形态不再忽略 `class`；`id` 与 `data-*` 在普通形态落到根容器，plain 形态落到原生 img
- Typography（`Text` / `Title` / `Paragraph` / `Link`）补齐 `id` 与 `data-*` 类型并透传
- 样式：新增 `dist/styles/core.css`，按需 `components/*.css` 自带 vendor 样式，便于用「core + 按需」替代全量包

### 修复

- `EWImage`：plain 形态此前会静默忽略 `class`，现在与 `imgClass` 一起落到原生 img

### 文档

- Canvas 与 LoadingOverlay 文档补充 overlay 插槽示例，并说明遮罩作为兄弟节点时默认 `z-index: 1`；Modal 文档补充通过 `--ew-modal-*` 做局部浅色主题的用法

## [0.0.12-beta.11] - 2026-12-07

### 新增

- `Tooltip`：新增宿主 `hostClass` 与 `hostStyle`，放进 flex 行、标题或弹窗时不用再写业务侧选择器
- `Button`：新增 `classList`，与 `class` 并存，适配层会随状态响应式增删类名
- `Icon`：新增 `bullet`、`shot`、`sledge`、`tape`、`glass-pane` 五个工具图形，沿用 24×24 描边风格，内置描边图标增至 130 个

### 文档

- Tooltip 文档补充宿主 `class` / `hostClass` / `hostStyle` 出口与 `appendTo` / `teleported` / `popperStyle` 层级用法，Progress 补充 CSS 变量示例，headless 指南补充 `useVanillaStorage` 适用场景
- Canvas 帧率监测示例改为按 500ms 窗口汇总读数并启用等宽数字，帧率与间隔数字不再逐帧闪烁

## [0.0.12-beta.10] - 2026-12-07

### 新增

- `ControlPanel`：行支持 `layout`（`inline | stacked`）与 `labelWidth` / `controlWidth`，segmented 行支持 `minItemWidth`，窄面板里的中文选项不再被省略号截断，也不用再写 CSS hack
- `Segmented`：新增 `minItemWidth`，固定每个选项宽度，容器过窄时横向滚动而不是压缩成省略号
- `Switch`：新增 `label`、`aria-label` 与 `id`；传 `label` 时整行渲染为 `<label>`，点文字即可切换，字符串 label 同时作为可访问名称
- `Typography.Link`：`bare` 不再套 Typography 基础字号与颜色，font / color 跟随父级，传 `type` 仍可指定语义色

### 修复

- `--ewcp-*` 变量桥接补充 `.ewcp-select`、`.ewcp-select__dropdown` 与 `.ew-control-panel`，作用域主题（如墨夜）下的 Select 及其挂到 body 的下拉不再回退到 vendor 默认色，而是跟随 `--ew-card` / `--ew-ink` / `--ew-line`

### 文档

- 组件文档补充 ControlPanel 的 `layout` / `labelWidth` / `controlWidth` / `minItemWidth`、Segmented 的 `minItemWidth`、Switch 的 label 与 `Link bare` 的继承语义，并新增窄面板示例

## [0.0.12-beta.9] - 2026-12-07

### 新增

- `Typography.Link`：新增 `bare`，直出原生 `<a>` 且不带 Button 的 display / padding / color，整张卡片或列表行可以直接包成链接，样式交给使用方的类
- `Empty`：新增 `align`（`start | center`）用于卡片占位，间距改为可通过 `--ew-empty-gap` 覆盖
- `Layout`：`Layout` / `Header` / `Sider` / `Content` / `Footer` 把 `role` 等原生属性透传到对应的地标元素
- `List`：`grid.column` 支持 `'auto-fit'`，配合 `grid.minColumnWidth` 按容器宽度自动换列，不再需要手写媒体查询

### 文档

- 组件文档补充 `Typography.Link` 的 `bare`、`Empty` 的 `align`、`Layout` 的 `role` 透传与 `List` 的 `auto-fit` 栅格，并新增整卡链接与 role 透传示例，全部带版本角标

## [0.0.12-beta.8] - 2026-12-07

### 新增

- `Icon`：新增 `paths` 直接渲染自定义图形，以及 `registerIcon` / `unregisterIcon` 运行期注册名字，业务图标不再只能用内置图形近似；`name` 也接受运行期注册的名字
- `Canvas`：新增 `contextAttributes`（透传给 `getContext`）、`onContextLost` / `onContextRestored`（用于重建 GPU 资源）、`fps` 限帧（跳帧但 `delta` 仍覆盖真实时间）、`maxPixels` 像素预算（按面积压低有效 DPR），以及可单独启动渲染循环的 `onStats({ fps, frameMs, pixels })`
- `createPerformanceMonitor`：新增可配的 `dropBelow`（数字为每窗口降一级，数组为 [1 档, 2 档]）、`raiseAbove`、`hysteresis`、`degradeOnly` 与 `onSample(fps)` 回调
- `createFullscreen`：新增 `onChange` 选项，Esc、系统手势退出与 iPhone 视频全屏都能与 `isFullscreen` 保持同一状态
- `LoadingOverlay`：新增 `variant`（`overlay | inline | bar`）、`backdrop` 与 `indeterminate`，纸面内容可以用轻量加载行或纯进度条，不再被深色遮罩压暗
- `Tooltip`：新增 `kbd` 快捷键徽标，显示在内容右侧；非 enterable 的浮层不再拦截指针事件
- `Button`：新增 `shape="circle"` 与 `iconOnly`（含 plain 变体），仅图标按钮在开发期缺少 `aria-label` 会给出提示
- `ControlPanel`：新增 `segmented`、`color`、`number` 行类型，`range.format` 与 `marks` 刻度，标题分组可折叠，并新增 `onReset` 回调

### 文档

- 组件文档补充 `Icon`、`Canvas`、`LoadingOverlay`、`Tooltip`、`Button` 与 `ControlPanel` 的新属性，并在新示例上标注版本；headless 指南补充 `createPerformanceMonitor` 与 `createFullscreen` 的新选项

## [0.0.12-beta.7] - 2026-12-07

### 修复

- `ew-viewer@0.0.3`：图片地址进入模板前统一转义，`bg` 模式改由 CSSOM 设置 `background-image`，标题改用 `textContent` 渲染，构造过的图片地址或文件名无法注入属性或节点
- `ew-viewer@0.0.3`：点击图片周围的空白可以关闭查看器，不再被铺满内容区的图片框吞掉；图片本身仍可点击
- `Canvas`：渲染循环只在上下文可用且未失败、未丢失、未暂停时运行。WebGL 创建失败或上下文丢失后不再每帧调用 `onFrame`，丢失后切换 `paused` 也无法重新拉起循环
- `ProLayout`：折叠侧栏时隐藏品牌标题并让 logo 居中，admin 与 full 模板不再出现标题换行溢出
- `DataTable`：表头的全选复选框与行复选框左对齐；此前表头单元格默认居中、内容单元格靠左导致错位
- `PasswordField`：密码可见性按钮不再继承后缀的底色与分隔线，眼睛按钮前不会多出一条竖线

### 新增

- `create-ew-solid-ui@0.0.8-beta.1`：新增 `full` 模板，一个接近真实业务的完整后台：RBAC 角色与权限、登录拦截、keep-alive 路由缓存、SWR 风格查询缓存、可切换真实接口的 Mock 服务层，以及用户 / 订单 / 商品 / 消息 / 设置完整闭环
- `ColorPicker`：新增 `colorMode` / `defaultColorMode` / `copyable` / `eyedropper` / `onChangeComplete`，`presets` 支持带文案色块与分组色板，对齐 ew-color-picker 2.0.27

### 变更

- 升级 `@ew-color-picker/*` 到 `2.0.27`，同步上游修复与新功能，并重新生成 `src/styles/vendor/ew-color-picker*.css`

### 文档

- 演示站案例页新增 `ew-viewer / ew-auto-image` 文档站收录与首页封面图
- CLI 指南与 README 补充 `full` 模板与 `--template full` 参数说明
- `full` 模板新增在线演示 `https://eveningwater.github.io/ew-solid-ui/full/`，随文档站部署直接从模板源码构建
- 文档站侧栏新增完整后台演示入口，并把 admin / full 演示统一改成部署相对地址：GitHub Pages 与阿里云 ESA 镜像各自留在当前主机；官方 admin 案例链接也跟随当前站点

## [0.0.12-beta.5] - 2026-12-06

### 修复

- `Canvas`：`overlay` 槽不再吞掉指针事件。`.ew-canvas__slot` 改为 `pointer-events: none`，可见态的 `LoadingOverlay` 自行让回，挂载加载遮罩时 OrbitControls 与 `createPointer` 仍可用
- `Canvas` 新增 `ref` 暴露根容器，`createPointer`、`createFullscreen` 等配方能拿到真实元素；three 配方里的 `stageEl` 不再是空值

### 新增

- `LoadingOverlay` 新增 `error` 失败态与 `errorLabel`、`retryLabel`、`onRetry`：加载指示与进度条让位给错误文案和可选的重试按钮，根节点切换为 `role="alert"`；默认文案取自 `locale.loadingOverlay.error` / `retry`
- `Canvas` 新增 `role`（`'img' | 'application'`）与 `tabindex`，供交互型画布声明应用语义；新增 `touchAction` 覆盖画布默认的 `touch-action: none`
- 新增 headless `captureCanvas`，把画布导出为图片 Blob（`type` / `quality`），传 `filename` 时顺带触发下载
- `ew-solid-press@0.0.6-beta.5` 与 `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.3` 新增 `themeConfig.imagePreview`（`true | false | 选项对象`），正文图片点击用 `ew-viewer` 打开；Markdown 块新增 `ew-doc-block--html` / `ew-doc-block--demo` 类名

### 文档

- three 配方改为把 GLTF 字节进度接到 `assets.track`，并渲染遮罩的失败态与重试入口；单个大模型不再从 0 直接跳到 100，加载失败也不会让遮罩永久卡住
- three 配方在 `onResize` 中给出 `composer.setPixelRatio` / `setSize` 的同步示例，headless 指南补充 `captureCanvas` 的分享图用法
- press 演示站更新日志补齐 0.0.5 与 0.0.6-beta.1 至 beta.4

## [0.0.12-beta.4] - 2026-12-06

### 修复

- `ew-solid-press@0.0.6-beta.4`：容器标题渲染为真实 DOM（`.custom-block-title`），`::: details` 直接输出原生 `<details>/<summary>`，使用方不再需要自己覆写 renderer
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.2` 与默认主题同步适配 `.custom-block-title`，同时覆盖 `<p>` 与 `<summary>`

### 新增

- `ew-solid-press@0.0.6-beta.4`：新增 `markdown.math` 开关，支持 `$...$` / `$$...$$`；katex 作为可选 peer，仅在开关打开时动态导入
- `ControlPanel` 新增 `mode="popover" | "drawer"` 与 `trigger` 插槽，支持 Esc / 点击外部关闭，并在窄于 `mobileBreakpoint` 时自动切抽屉
- 新增 headless `bindLoadingManager`，按资源条数接入 three 的 LoadingManager，并保留原有回调
- `createAssetProgress` 新增 `setExpected`，支持运行时才拿到资源总数
- `Canvas` 新增 `quality`，按档位限制像素比；默认 `aria-label` 改由 locale 提供
- `createWebGLSupport` 新增 `maxTextureSize`、`maxRenderbufferSize`、`maxSamples`、`maxAnisotropy` 与 `floatRenderTarget`，且不会丢失调用方传入的上下文
- 新增 headless `createGLTFLoader`，可选 Draco / KTX2 / meshopt，统一 dispose；`three` 作为可选 peer，仅在调用时动态导入

### 文档

- Headless 指南新增沉浸模式与 three 集成两份 recipe

## [0.0.12-beta.3] - 2026-12-06

### 新增

- `Canvas` 新增 `onResize`、`paused` 与 `overlay`，分别用于同步相机/渲染器尺寸、暂停渲染循环、常驻叠加载入态
- `Canvas` 新增 `bufferMode`；`external` 模式只测量容器，把绘制缓冲区交给 three 等渲染器
- 新增 headless `createAssetProgress`，聚合多资源加载进度并输出 `progress` / `done` / `failed`
- `ControlPanel` 的 action 行新增 `hotkey`，通过 `useHotkey` 绑定；`kbd` 仍只负责展示
- 新增 headless `createPointer`（相对坐标与 NDC）与 `createDisposeScope`（逆序释放 GPU 资源）

### 变更

- `Canvas`、`LoadingOverlay`、`ControlPanel` 的默认兜底文案改为读取 `useLocale`（`canvas.fallback`、`loadingOverlay.label`、`controlPanel.reset`），仍可用 props 覆盖

### 文档

- `CodeEditor` 文档示例改用默认的 ew-code-editor iframe 适配器，不再使用本地 textarea 适配器，并移除已废弃的 textarea 样式

## [0.0.12-beta.2] - 2026-12-06

### 新增

- 新增 `Canvas` 组件：WebGL / 2D 容器，支持 DPR 上限、尺寸自适应、后台暂停、`webglcontextlost` / `restored` 恢复、SSR 占位与加载插槽
- 新增 `LoadingOverlay` 组件：画布加载遮罩，支持确定 / 不确定进度、百分比与淡出
- 新增 `ControlPanel` 组件：schema 驱动的调参面板，支持 heading / toggle / range / select / action 行、`kbd` 徽标、重置与 `storageKey` 持久化
- 新增 `RichTextEditor` 组件：adapter 模式富文本容器，内置 contenteditable 兜底与 `createWangEditorAdapter` 工厂，支持受控值、只读 / 禁用、loading 与错误插槽
- 新增 `CodeEditor` 组件：adapter 模式代码编辑器，默认通过 iframe 嵌入 ew-code-editor 并双向同步，另提供 `createMonacoAdapter` 工厂，支持语言 / 主题切换与自动布局
- ew-code-editor 新增 `ready` / `change` / `get` / `value` / `readonly` 的 postMessage 协议；`CodeEditor` 不再内置原生 textarea 实现
- 新增 10 个 headless 能力：`createElementSize`、`createAnimationLoop`、`createFullscreen`、`createDeviceOrientation`、`useHotkey`、`createWebGLSupport`、`createReducedMotion`、`createPerformanceMonitor`、`createIdle`、`createPageVisible`
- 新增 `fullscreen`、`fullscreen-exit`、`gyroscope`、`camera-reset` 四个图标
- `Slider` 新增 `ariaLabel` 属性，为无可见文字标签的滑块提供可访问名称
- `createFullscreen` 增加 iOS video 兜底：无 Fullscreen API 时回退 `webkitEnterFullscreen` /
  `webkitExitFullscreen`，并静默处理浏览器拒绝，不影响调用方
- 文档新增三个组件示例与 HeadlessGuide「3D 与沉浸式能力」章节

### 变更

- `Masonry` 的容器尺寸监听迁移到 `createElementSize`；`Mentions`、`BubbleList` 的单帧调度统一走 `createFrameScheduler`
- 组件总数更新为 90，图标总数更新为 127
- `canUseDOM` 改为复用 `@ew-color-picker/utils` 的调用期判断（函数形式），`Anchor`、`Confirm`、
  `Toasts`、`Tour`、`Watermark`、`SharePoster`、`SliderCaptcha` 与主题 Provider 的调用点同步调整：
  SSR / 测试环境移除 `window` 或 `document` 后判断仍然准确
- 依赖升级：`@ew-color-picker/*`（`button`、`checkbox`、`core`、`ew-color-picker`、`input`、
  `input-number`、`select`、`style`、`tooltip`、`utils`）从 2.0.25 升到 2.0.26；
  `ew-auto-image`、`ew-viewer` 的 dev / peer 依赖与主题皮肤包同步升级到 2.0.26

## [0.0.12-beta.1] - 2026-12-06

### 新增

- `InputField` / `TextareaField` 新增 `variant="plain"` 完全无边框外观，适合聊天输入框等由外层容器
  承载描边与背景的场景

### 变更

- `TextareaField` 的容器最小高度、容器内边距与输入区最小高度改为
  `--ew-field-textarea-control-min-height`、`--ew-field-textarea-padding`、
  `--ew-field-textarea-min-height` 三个变量；文本域容器的规则改用 `:where()` 降低优先级，
  使用方单个类名即可覆盖

### 修复

- `FormItem` 的标签与内部 `InputField` / `TextareaField` 建立 `for`/`id` 关联：未显式传 `name` 时
  自动复用 `FormItem` 生成的 id，读屏可以正确朗读字段名称，点击标签也能聚焦到输入框
- `Upload` 隐藏的 `input[type=file]` 补充可访问名称，默认取上传文案，也可由子节点文案覆盖，
  读屏不再读出一个没有标签的文件控件

## [ew-solid-press@0.0.6-beta.3] - 2026-12-06

### 变更

- `ew-solid-press` 最低 Node.js 版本进一步放宽到 20.0：覆盖 Node 20.x 全系（使用 Vite 6 时）；
  Vite 7/8 仍要求 `^20.19.0 || >=22.12.0`，CLI 会按 Node 20.19 / 22.12 两个阈值给出明确提示
- 脚手架生成的 `engines` 同步调整为 `^20.0.0 || >=22.0.0`

## [ew-solid-press@0.0.6-beta.2] - 2026-12-06

### 变更

- `ew-solid-press` 最低 Node.js 版本从 20.19 降到 20.10：使用 Vite 6 时可直接在 Node 20.10 下
  构建与预览；CLI 会检测项目实际安装的 Vite 主版本，Vite 7/8 仍要求 `^20.19.0 || >=22.12.0`
  并给出明确提示
- 脚手架生成的 `engines` 同步调整为 `^20.10.0 || >=22.12.0`

## [ew-solid-press@0.0.6-beta.1] - 2026-12-06

> 同批发布主题包：`ew-solid-press-theme-ew-solid-ui@0.0.8-beta.1`、
> `ew-solid-press-theme-minimal@0.0.1-beta.1`、`ew-solid-press-theme-skins@0.0.2-beta.1`

### 新增

- 新增 `ew-solid-press-theme-minimal@0.0.1-beta.1`：不依赖组件库的极简主题，使用原生元素与一份样式表，
  自带明暗令牌，同时作为自建主题包的参考实现
- 内容扫描把章节 `index.md` 映射到所在目录（`guide/index.md` → `/guide`），不再全部挤到站点根；
  语言根目录的 index 仍然作为首页，搜索索引同步修正
- 新增 `createContentPlugin`：把 Markdown / HTML 中的站内链接改写成带 `base` 的绝对路径，
  自动去掉 `.md`、把 `/index` 归一成目录地址，并可按配置把旧文档站的自定义组件
  （如 `<PlaygroundEntry />`）替换成静态链接

- 新增 `ew-solid-press-theme-skins` 主题包：在内置主题外壳上叠加六套配色皮肤（aurora / ocean /
  forest / sunset / sakura / graphite），也可用取色器自定义背景色与字体色，选择存在 `localStorage`
- `ew-solid-press-theme-skins` 的取色器与样式按需加载，不进首屏包
- `ew-solid-press` 默认主题新增移动端导航抽屉 `MobileMenu`：≤820px 点击汉堡展开顶部导航分组与
  当前章节侧栏，点击遮罩、按 Esc 或切换路由后自动关闭，并可从 `ew-solid-press/theme-default`
  单独导出，自定义主题只需覆盖样式；顶部导航同时补回二级分组下拉与公共 `NavItem` 类型

### 修复

- `ew-solid-press` 不再因 `siteUrl` 不是绝对地址而构建失败：缺少协议时按 `https://` 补全，只有路径或
  非法值则跳过 canonical 与 `sitemap.xml`；部署环境把挂载路径误填进 `EW_SOLID_PRESS_SITE_URL` 时
  不会再抛 `Invalid URL`
- 极简主题补上 shiki 语法高亮配色：shiki 只输出 `--shiki-*` 变量，主题未映射时代码块只有底色
- 演示站的 Button 示例自行引入 `ew-solid-ui/styles.css`，换用极简或内置主题时按钮不再退化成
  浏览器原生样式
- 运行时不再拦截指向站内静态目录或文件的链接，改为交给浏览器整页跳转，修复主题预览等静态页面
  被当成站内路由后渲染 404 的问题
- 404 页面改用 page 布局，不再为侧栏与大纲保留列宽，内容水平居中
- 404 等没有匹配路由的页面，语言切换回退到目标语言首页，而不是停留在原页面
- 演示站的正文链接按站点 `base` 补前缀，部署在 `/ew-solid-press/` 子路径下时「快速开始」等
  Markdown 链接不再跳出站点
- `ew-solid-press preview` 的深链直达不再回退到首页，按目录下的 `index.html` 返回预渲染页面
- 搜索结果的分节锚点改为即时定位（页面挂载后重试），SPA 切换正文时不会再被平滑滚动打断
- 重复标题生成唯一锚点（`fixes` / `fixes-1`），搜索条目 id 同步去重，避免 MiniSearch 因重复 id
  初始化失败导致搜索不可用；点击分节结果会带上 `#锚点` 并滚动到对应小节
- 返回顶部按钮不再遮挡页脚的友情链接：两套主题都给页脚链接区预留右侧空间
- `ew-solid-press dev` 预构建主题的运行时依赖，修复主题以源码形式装在 `node_modules` 时
  `highlight.js` 等 CJS 包在浏览器报 `does not provide an export named 'default'`、页面空白
- `ew-solid-press dev` 现在能在浏览器正常打开：站点根目录没有 `index.html`，开发服务器改为在
  导航请求时返回 HTML 外壳，并显式指向客户端入口做依赖预构建，不再返回 404
- `ew-solid-press` 发布声明文件并在 `exports` 标注 `types`，脚手架生成的 `ew-solid-press.config.ts`
  在 `strict` 下不再报 TS7016（隐式 `any`）
- `ew-solid-press` 的 CLI 遇到原生绑定缺失（通常是 pnpm dlx 缓存损坏）时给出清理缓存的命令，
  不再直接抛出 rolldown 堆栈
- `ew-solid-press` 默认主题与 `ew-solid-ui` 主题把 `socialLinks` 从页脚移到顶部导航右侧（与
  VitePress 一致），不再被「回到顶部」按钮遮挡；页脚只保留文案与友情链接
- `ew-solid-press` 0.0.2 声明 Node.js `^20.19.0 || >=22.12.0`，CLI 在加载 Vite 前先校验运行时版本，
  `pnpm dlx ew-solid-press init` 在低版本 Node 上会给出明确的升级提示，而不是 `node:util`
  `styleText` 的堆栈错误
- 默认主题顶栏在窄屏下不再把站点标题挤成两行：标题单行省略，语言入口在 480px 以下显示「中 / EN」，
  抽屉打开时锁住页面滚动，固定侧栏与抽屉不会叠在一起
- 默认主题移除了旧的 `is-menu-open` 固定侧栏样式；复制过旧 `Layout` 的自定义主题需要同步移除
  `is-menu-open` 并改用 `MobileMenu`
- `ew-solid-press-theme-skins` 同步默认主题的移动端导航：改用 `MobileMenu` 抽屉、移除 `is-menu-open`
  固定侧栏，并补上菜单按钮的 `aria-expanded` / `aria-controls` 与窄屏语言文案
- `ew-solid-press-theme-ew-solid-ui` 同步默认主题的移动端导航：改用 `MobileMenu` 抽屉，补齐遮罩、
  Esc、路由切换关闭、滚动锁、`aria-expanded` / `aria-controls` 与窄屏「中 / EN」，移除
  `is-menu-open` 固定侧栏

### 变更

- 随本次发布：`ew-solid-press@0.0.6`（默认主题移动端导航抽屉与窄屏顶栏修复）、
  `ew-solid-press-theme-ew-solid-ui@0.0.8` 与 `ew-solid-press-theme-skins@0.0.2`（同步抽屉），
  两个主题的 peer 依赖改为 `ew-solid-press >=0.0.6 <0.1.0`
- 主题包统一迁入 `packages/ew-solid-press-theme/`，`ew-solid-press-theme-ew-solid-ui` 移到该目录下，
  后续新增主题与之平级，便于用户替换或自建主题包
- 独立发版 tag 支持 `ew-solid-press-theme-<名称>-v*`，旧的 `ew-solid-press-theme-v*` 继续指向
  ew-solid-ui 主题
- 搜索索引按二级到四级标题分节建立，结果带 `#锚点` 并显示「页面 > 小节」面包屑，点击后自动滚动到
  对应小节，与 VitePress 本地搜索的粒度一致
- 搜索改为按正文命中并展示命中片段，分词走 `Intl.Segmenter`，中文按词切分后可以搜到具体内容，
  不再只匹配标题；两套主题共用 `ew-solid-press/runtime/search` 的
  `createSearchEngine` / `createSnippet`
- 脚手架生成 `tsconfig.json`（bundler 解析 + `skipLibCheck`），`@types/markdown-it` 改为随包依赖，
  编辑器打开 `ew-solid-press.config.ts` 不再出现声明缺失或第三方声明报错
- `ew-solid-press init --theme ew-solid-ui` 生成的项目改为安装
  `ew-solid-press-theme-ew-solid-ui@^0.0.2`
- `ew-solid-press-theme-ew-solid-ui` 升到 `0.0.7`，把导航静态链接整页跳转、404 居中与语言切换
  回退的修复随包发布（此前只在仓库内，npm 上的 0.0.6 不含这些改动）
- `create-ew-solid-ui` 升到 `0.0.7`，生成项目改为安装 `ew-solid-ui@^0.0.11`

### 文档

- ew-solid-press 演示站新增案例页（`/guide/showcase`）：收录用框架构建的文档站，并提供基于
  `use-case-press.yml` issue 模板的提交入口；首页补充框架定位说明与官方 ew-solid-ui 主题的描述
- 主题指南补充多配色主题的安装、皮肤列表与自定义配色说明，实时预览增加 skins 卡片
- 主题指南新增「实时预览」：内置 default、`ew-solid-press-theme-minimal` 与 ew-solid-ui 三套主题
  各构建一份挂在 `/themes/<名称>/` 下，整宽卡片里用 iframe 对比 Button 组件页，卡片可在新窗口打开
- 主题指南补充官方主题对照表与极简主题的接入方式
- ew-solid-press 演示站新增更新日志页（`/guide/changelog`）：说明 `0.0.x` 阶段的版本策略、
  `beta` 标签用法与 0.0.1 到 0.0.4 的发布要点
- 框架指南与 ew-solid-press 页面标注脚手架和构建所需的 Node.js 版本，生成的站点也会写入
  `engines.node` 字段
- 配置参考补充 `themeConfig.socialLinks` 在顶部导航渲染社交图标的说明

## [0.0.11] - 2026-12-05

### 新增

- 字段组件新增 `controlClass`（`InputField` / `PasswordField` / `TextareaField`）：直接定制描边与背景所在的
  容器，不必再依赖 `.ew-field__control` 这类内部类名
- `TextareaField` 新增 `ref`，交回原生 `textarea` 元素，便于聚焦、测量或接入第三方库，不必再用
  `querySelector('textarea')` 兜底
- `Sender` 新增 `status` 与 `footer` 插槽：`status` 位于输入区下方、工具条上方（附件列表、字数统计、
  模型提示），`footer` 位于工具条之后，真实聊天输入区的状态行与扩展区有了固定位置
- headless 新增 `useFileView`：把 `File` 或业务标识（如 IndexedDB 主键）解析成可直接用于 `img.src` /
  `a.href` 的 object URL，按扩展名判断图片与 PDF，默认给出新标签打开或下载链接；object URL 在来源切换
  与卸载时自动回收，SVG 走 `data:` 地址与页面隔离。原件读取交给 `resolver` 适配器，类型判断与链接策略
  可用 `resolveType` / `openInTab` / `toLink` 覆盖
- headless 新增 `useVoiceInput`：一次性语音输入的状态机（idle / recording / transcribing），默认用
  `MediaRecorder` 录音并计时，转写交给 `transcribe` 适配器；权限被拒、无设备、非安全上下文、未录到声音
  （`no-audio`）、空结果与转写失败按 `reason` 统一回调，到达 `maxDuration` 自动结束，`recorder` 可替换为
  自定义编码（如 16kHz WAV），`getAnalyser` 供波形绘制使用
- headless 新增 `useThrottleMarkdownRender`：流式过程中按上次渲染耗时自适应节流 Markdown 内容，
  突发增量合并为最新值；关闭节流时直接返回最新内容，重新开启后立即同步到最新文本，不会闪回旧文本
- 新增 `readServerSentEvents` / `ServerSentEventDecoder`（从 `ew-solid-ui` 引入）：按 WHATWG 规范增量解析
  `text/event-stream`，处理多行 `data`、注释行、CRLF 跨分片与多字节字符，中止时取消读取以释放连接
- headless 新增 `useFileDrop`：页面级拖拽上传，默认监听 document，用深度计数判断是否真正离开，
  只接受带 `Files` 的拖拽，松手回调文件列表；`enabled` 可关闭、`target` 可换成容器、`setHandler`
  可替换回调，卸载时自动移除监听

### 修复

- `--ewcp-*` 主题变量桥接从 `:root` 下沉到 vendor 挂载点（`.ew-btn-host` / `.ew-checkbox-host` /
  `.ew-field` / `.ewcp-scope`）：自定义属性在声明它的元素上求值，写在 `:root` 会快照根值，
  业务方在局部容器覆盖 `--ew-accent` 等令牌时底层按钮、复选框不再保持默认棕色

### 变更

- `ew-message` 升级到 `0.1.13`：toast 的类型图标改为 CSS mask 渲染，颜色跟随文案，消息结构与
  选项保持不变；同步重新生成 `src/styles/vendor/ew-message.css`
- `@ew-color-picker/*` 升级到 `2.0.25`（Button / Checkbox / Field / ColorPicker / Select / Tooltip
  等底层组件），`useCopy` 的剪贴板实现改为复用 `@ew-color-picker/utils` 的 `copyText`，
  删除库内重复实现，降级行为与上游保持一致
- 随本次发布：`ew-solid-press-theme-ew-solid-ui@0.0.7`（导航静态链接、404 居中与语言回退修复）、
  `ew-solid-press-theme-minimal@0.0.1` 与 `ew-solid-press-theme-skins@0.0.1`（首发），以及
  `create-ew-solid-ui@0.0.7`（脚手架安装 `ew-solid-ui@^0.0.11`）

## [0.0.10] - 2026-12-03

### 新增

- `CodeBlock` 支持可插拔高亮引擎：新增 `CodeHighlighter` 契约，可通过 `highlighter` 属性或
  `setDefaultCodeHighlighter` 切换；默认仍为 highlight.js，省略 `language` 时自动检测；
  `registerCodeLanguages` / `registerCodeLanguageAlias` 可扩充语法，`createPrismHighlighter(Prism)`
  无需新增依赖即可接入 Prism
- 发布产物新增 SSR 构建（`dist/ssr`）与 `"ssr"` 导出条件：Solid JSX 的输出与渲染模式相关，
  `ew-solid-press` 等 SSG 场景可以直接打包服务端产物
- `ew-solid-press` 新增 `plugins` 配置与 `DocsPlugin` 契约：可挂载 `configResolved`、`markdownIt`、
  `transformHtml`、`extendRoutes`、`buildStart`、`buildEnd`，按 `enforce` 排序执行
  （`pre` → 默认 → `post`，同级保持声明顺序）
- 新增 `themeConfig.footer.links`：在文档页脚追加友情链接，两个主题都会把它渲染在版权与社交图标之间

### 变更

- 文档排版更宽松：页面标题与正文、小节标题与正文之间的间距加大，正文行高提升到 1.85；
  Markdown 各块保留自身外边距，段落之间不再贴在一起

### 修复

- `Spin` 在无 `children` 的独立指示器模式下把 `class` 合并到根 `.ew-spin`，`variant="dots"` 可以通过
  自身类名调整尺寸与颜色，不再需要全局覆盖
- 支持语言级主题配置：`locales.<key>.themeConfig` 可覆盖导航、侧栏与页脚；`nav`、`sidebar` 与首页
  按钮里的站内链接会按当前语言补全前缀，中文页面保持中文文案、链接留在 `/zh/` 下，侧栏选中态与
  自动分组也会跟随语言前缀
- 修复双向语言切换丢失当前页面：从根语言切换时不再清空路径，`/zh/guide/x` 切回英文会得到
  `/guide/x`，而不是被拼成 `//guide/x` 后回退到首页
- 文档页的上一页/下一页改为按侧栏顺序计算，不再按路由路径字母序：快速开始没有上一页，下一页是
  配置参考，与侧栏展示顺序一致
- 修复 canonical 与 `sitemap.xml` 丢失 `base` 的问题：站点挂在子路径时不再生成域名根下的地址；
  `ew-solid-press` 演示站支持 `EW_SOLID_PRESS_BASE` / `EW_SOLID_PRESS_SITE_URL` 覆盖挂载路径

### 文档

- `CodeBlock` 文档新增自动检测、`highlighter` 属性、Prism 接入与语言注册说明，并提供默认与自定义
  高亮器的并排示例
- `ew-solid-press` 与 `ew-solid-press-theme-ew-solid-ui` 作为独立包发布：稳定版在主包之后发布，
  文档流水线把框架演示站部署到 `/ew-solid-ui/ew-solid-press/`
- 修复无侧栏/大纲页面的布局：正文网格按实际列数收缩，首页与移动端正文不再被挤在 264px 的窄列里
- 文档框架由 `ew-solid-docs` 更名为 `ew-solid-press`（CLI 命令 `ew-solid-press`、配置文件
  `ew-solid-press.config.ts`、包目录 `packages/ew-solid-press`），主题包同步更名为
  `ew-solid-press-theme-ew-solid-ui`
- 修复预渲染页面的语言切换：SPA 导航后运行时上下文恢复响应式，语言切换链接统一处理 locale base
  （`/zh` 与 `/zh/`），`<html lang>` 跟随当前语言更新
- 演示站改为介绍框架自身（快速开始、配置、内容编写、组件文档页、主题），中英文各 5 篇指南，
  不再复用 ew-solid-ui 的内容
- 新增插件指南：逐个说明钩子用途，并提供自定义 markdown-it 语法与 `extendRoutes` 示例，
  同时说明文档插件与 Vite 插件的分工
- 配置参考补充语言级 `themeConfig` 与站内链接按语言解析的说明
- 配置参考补充 `themeConfig.footer.links` 用法；框架演示站页脚增加 ew-solid-ui 与相关生态库的
  友情链接，ew-solid-ui 文档站页脚增加 ew-solid-press 入口
- 组件文档站新增 ew-solid-press 介绍页与侧栏入口，包含快速创建、配置示例、能力表以及官方文档入口

## [0.0.9] - 2026-12-03

### 新增

- `Icon` 支持多色插画：`IconPart` 的 `path` / `rect` / `line` / `circle` / `polyline` / `g` 节点均可选声明
  `fill` / `stroke` / `strokeWidth` / `transform` / `opacity` / `strokeLinecap` / `strokeLinejoin`
  （`IconShapeStyle`，全部可选，现有图标零改动）
- 新增 `picturePaths` 注册表与 `PictureEntry`（`viewBox` / `defaultSize` / `parts`），首个条目
  `upload-picture`：115×84 拖拽上传插画，默认高 84px、宽度按视口比例输出 115px，包含三张旋转卡片、
  白色箭头与波浪线；`PictureName` 并入 `IconName`。`upload` 线性图标保留，避免同名冲突
- `Icon` 渲染 picture 时取注册表的 `viewBox` 与 `defaultSize`，根节点不再强制 `stroke` /
  `stroke-width`，配色完全由节点自己声明，换主题不会被 `currentColor` 污染
- `Markdown` 新增 `mathInline` / `mathBlock` / `citation` 渲染钩子，其余属性透传到根节点
- headless 新增 `createMemoryStore`：跨模块共享的内存状态，`state` 只读代理按顶层字段追踪，
  `setState` 浅合并且空更新不通知，`replaceState` 整体替换，`subscribe` 默认立即回调并随 owner 自动清理；
  `getState()` 返回普通对象快照，可直接交给 IndexedDB / `JSON.stringify`
- CLI（`0.0.6`）新增 `mini` 极简模板：一个 `Hello, World` 加一个按钮，开箱即可运行

### 变更

- `Markdown` 的类型判断改用 `@ew-color-picker/utils` 的 `isString` / `isNumber`
- `CodeBlock` 的 `bash` 语法补一条行首命令规则：`pnpm` / `npm` 等第三方命令、`$ cmd` 终端提示符与
  目录树首行也会按内置命令着色，不再只有注释和 `cd` 有颜色
- `create-ew-solid-ui@0.0.6` 的版本注入同步到 `ew-solid-ui@0.0.9`，生成项目不会再锁在旧版本

### 文档

- 组件示例与指南章节新增版本角标（`DocDemo.since`）：新增能力在标题旁标注所属版本，
  并回填 0.0.1 ～ 0.0.9 的历史新增项；Headless 的 hooks 表新增「新增版本」列，同时补上
  `createVirtualizer`（0.0.6）
- Icon 文档补「多色插画」示例（标题带 0.0.9 角标），并在 API 中说明 `picturePaths` 与多色插画的
  `defaultSize` / `viewBox` 取值规则；README 图标表补「多色插画」分组
- CLI 指南补 `mini` 模板说明（章节带 CLI 0.0.6 角标）
- Headless 指南补 `createMemoryStore` 示例与返回值表（带 0.0.9 角标），README 的 headless 章节同步

## [0.0.8] - 2026-12-02

### 新增

- `ReadAloud` 组件与 headless `useReadAloud`：默认使用 Web Speech API，传入 adapter 即可播放
  后端 TTS 音频（URL / Blob / ArrayBuffer），支持暂停、继续、停止、字符或播放进度、长文本分句，
  并可通过 `children` 完全替换 UI
- headless 新增 `useImageCompress` / `compressImage`：长边限制、WebP 编码（不支持时回落 JPEG）、
  体积回落、EXIF 方向，并维护 `compressing` / `error` / `result` 状态

### 修复

- 根包补齐 `pro.dutyRoster*` 语言包键。`0.0.7` 的发布产物缺少这组文案，与
  `ew-solid-pro@0.0.5` 组合时 `ProDutyRoster` 的按钮、搜索占位与提示会渲染为 `undefined`

### 变更

- `ew-solid-pro` 的 `ew-solid-ui` peer 下限由 `>=0.0.4` 提升到 `>=0.0.8`，随
  `ew-solid-pro@0.0.6` 发布，避免安装出缺少文案的组合；admin 的 peer 区间同步对齐

## [0.0.7] - 2026-12-02

### 新增

- `Masonry` 对齐 antd：`items` / `itemRender`、响应式 `columns` 与 `gutter`（含 `[水平, 垂直]`）、
  `fresh` 持续测量子项尺寸、`onLayoutChange` 回写列号、`classNames` / `styles` 语义插槽
- `Tag` 对齐 antd v6：预设色 / 状态色 / 自定义色的 `color`、`variant`（filled / solid / outlined）、
  `icon`、`href`、`disabled`、对象式 `closable`，以及 `Tag.CheckableTagGroup`
- `Button` 新增 `plain` 变体：直出原生 `button` / `a`，不引入 vendor 实例与包裹层，
  外观完全交给业务类，适合日历格、标签、触发器
- `Anchor` 新增 `linkAs="button"`：复用 `Button` 的 link 变体，跳转逻辑不变
- `Icon` 支持多图形节点（`rect` / `line` / `circle` / `polyline` / `g`）与 `viewBox`，
  并注册 `console-illustration` 插画
- `EWImage` 新增 `plain` 极简形态与 `onError` 回调；`Avatar` 的图片改用极简模式 + 失败兜底
- `ColorPicker` 新增 `options`，透传 `ew-color-picker` 的其余构造选项（`panelMode` / `panelPlacement` /
  `hueDirection` / `appendTo` / `boundary` 等），底层支持的选项都可直接用
- `Select` 新增 `vendorOptions`，`NumberInput` 与 `InputField` 新增 `options`，把
  `@ew-color-picker/select` / `input-number` / `input` 的其余构造选项原样透传
  （`clearable` / `tooltip` / `appendTo` / `name` / `formatter` / `parser` / `stringMode` /
  `onEnter` 等）；受控项与回调仍由组件接管
- `toast.success / error / info / warning` 与 `pushToast` 新增 `options` 参数，透传 `ew-message`
  选项（`duration` / `position` / `offset` / `gap` / `maxCount` / `zIndex` / `showClose` /
  `showTypeIcon` / `html` 等）；`<Toasts options>` 可设置全局默认值，第三参数仍兼容旧的
  `duration` 数字写法
- `VideoPlayer` 补 `blobVideoType`（`fetchAsBlob` 时的 MIME 类型），
  `ew-video-player-pro` 的构造选项至此全部暴露；`AudioPlayer` 的底层选项本来已全覆盖
- `Tooltip` 新增 `options`，透传 `@ew-color-picker/tooltip` 的其余选项（`popperStyle` / `appendTo` /
  `teleported` / `triggerKeys` / `arrowOffset` / `autoClose` / `fallbackPlacements` / `ariaLabel` /
  `onShow` / `onHide` 等），变化时同步到实例
- headless 新增 `useStorage`（基于 `ew-responsive-store`），从 `ew-solid-ui/headless` 直接引入
- 新增设计令牌：`--ew-font-size-2xs` / `-md`、`--ew-radius-2xs` / `-xs`、
  `--ew-duration-fast/base/slow`、`--ew-ease`、`--ew-hover-bg` / `-active-bg` / `-selected-bg` /
  `-disabled-bg` / `-disabled-color`、语义别名 `--ew-text-color*` / `--ew-surface` /
  `--ew-border-color`，以及深色媒体面 `--ew-on-dark`
- 83 个组件的 CSS 在根选择器声明 `--ew-<组件>-<属性>` 局部变量（共 454 个），
  支持单组件级别的主题覆写
- `CodeBlock` 新增受控 `open` / `onOpenChange`，可以用一个按钮批量展开或收起多个代码块
- `ew-solid-pro` 新增 `ProDutyRoster` 值班表（随 `ew-solid-pro@0.0.5` 发布，主包版本不变）：按日期列
  展开的排班网格，支持搜索过滤、单元格编辑（班次预设 + 自动时段）、变更角标与计数、
  按日期聚合的发布与恢复基线；默认三班名称走语言包

### 变更

- 组件 CSS 的字号 / 圆角 / 颜色字面量全部改为引用令牌，视觉结果保持不变；第三方变量
  （`--btn-*`、`--select-*`、`--checkbox-*` 等）保留原名，仅把值指回令牌
- `Bubble` 的加载态改用 `Spin variant="dots"`，删除自定义点动画
- `Tag` 彩色 solid 文案色改为 `--ew-tag-on-color`；`Drawer` / `Tour` 遮罩统一到 `--ew-mask`
- 组件注释全部补齐英文并保持中英并存（85 个 CSS + 89 个 TSX）
- `CodeBlock` 折叠改为 `max-height` 过渡 + 渐变遮罩淡出，展开 / 收起不再瞬间跳变，
  并遵循 `prefers-reduced-motion`
- `Collapse` 面板改用 `grid-template-rows` 0fr → 1fr 过渡并配合透明度渐显，箭头旋转同步走时长令牌；
  面板改为常驻 DOM 以播放收起动画，收起时加 `inert` + `aria-hidden`

### 修复

- `ColorPicker` 拖拽点投影、`Progress` 条纹、`Spin` 遮罩等硬编码颜色改为令牌，
  深色主题下不再出现割裂的高亮
- `Icon` 传自定义 `viewBox` 时按原始宽高比输出尺寸，宽幅插画不再被当成正方形，
  首页插画高度恢复到改造前
- `ColorPicker` 输入区样式误作用在 `.ewcp-select` 外层容器（多出一圈描边背景），
  改为作用在 `.ewcp-select__trigger`；插值下拉补不透明纸面并在展开时抬高层级，
  选项悬浮 / 选中态改用状态令牌
- `Bubble` / `BubbleList` 的 JSX 内容（`content={<Text>…</Text>}`）被当成空字符串丢弃，
  只渲染出一个空描边气泡，修正为非字符串内容原样渲染
- `Tooltip` 的 `trigger="focus"` 失效：厂商把 focus / blur 绑在宿主 `span` 上而焦点事件不冒泡，
  子元素（输入框、按钮）获得焦点时收不到通知；改为用 `focusin` / `focusout` 代理成宿主上的
  focus / blur，示例也改成输入框演示

### 文档

- `Tooltip` 受控示例拆成「展开提示 / 收起提示」两个独立动作：点击浮层外部时厂商会先回调
  `onVisibleChange(false)`，原先用取反会让两次写入互相抵消，看起来像按钮点不动
- `Field` / `Select` / `NumberInput` / `Tooltip` / `Toast` 各补一个「透传底层选项」示例与 `options`
  （`Select` 为 `vendorOptions`）API 行，并在标题右侧加上「更多 API」跳转到
  ew-color-picker / ew-message 文档站
- `Headless` 指南的 `useStorage` 与 `AudioPlayer` / `VideoPlayer` 补「更多 API」跳转
  （ew-responsive-store / ew-audio-player / ew-video-player-pro）；`useStorage` 的 options
  已完整转发，无需额外透传
- 新增「设计变量」页：自动从 CSS 注释块提取 77 个全局令牌与 83 个组件的变量表（454 个），
  支持按变量名、组件、选择器与说明搜索
- 组件页标题右侧新增两个按钮：「隐藏 / 显示代码」整体卸载示例代码；「全部展开 / 全部收起」
  一次控制当前组件所有代码块的展开状态
- `CodeBlock` 新增「批量展开与收起」示例：每个代码块按 index 独立控制，批量按钮一次性写入所有
- `CodeBlock` 新增「隐藏 / 显示代码」示例，演示用 `Show` 整体卸载代码块、不留空白占位
- 新增 `docs/public/llms.txt`：面向 AI 编码助手的索引，包含安装、Solid 写法约定、
  三层主题覆写、headless、SSR 与全部组件 id 及文档链接
- 新增 `scripts/build-variables.mjs`，`docs:dev` / `docs:build` 前置生成
  `docs/data/variables.generated.ts`，避免文档与 CSS 漂移
- 主题页补充「设计令牌与组件变量」三层覆写示例（全局 / 单组件 / 作用域）
- `EWImage` 补 `plain` / `onError` 的用法与 API；`Icon` 补 `viewBox` / `strokeWidth` / `spin`
  与插画用法
- `Masonry`、`Tag`、`Anchor`、`Button`、`SliderPro` 的示例与 props 同步更新
- 新增「ProDutyRoster 值班表」文档页：示例、API 表与行 / 班次数据结构说明
- `Tag` 补齐 antd 对应示例：动态添加和删除（数组 + 输入框回车）、不可移除标签（`onClose`
  里 `preventDefault`）、添加与删除动画（Web Animations API，零依赖，尊重减少动效）

### 验证提示

- 需要人工验证（有可见或行为变化）：
  - 组件变量化：抽查 `Card` / `Field` / `Tag` / `Table` / `Modal` / `DatePicker` 的间距、字号、
    圆角与改造前是否一致（设计上应像素级不变）
  - `Masonry`：响应式列数、`gutter` 双值写法、动态增删与 `onLayoutChange` 回写
  - `Tag`：filled / solid / outlined × 预设色 / 状态色 / 自定义色，以及 `disabled`、`href`、`closable`
  - `Button` `plain`、`Anchor` `linkAs`、`SliderPro` 的交互与键盘行为
  - `Icon` 插画 `viewBox`、`EWImage` `plain` / `onError`、`Avatar` 加载失败兜底
  - 文档站「设计变量」页的搜索与表格，以及 `docs:dev` / `docs:build` 的生成流程
- 无需验证（无行为变化）：
  - 组件注释补齐英文（仅注释改动）
  - `docs/data/variables.generated.ts`（构建产物，由脚本重新生成）
  - 本更新日志文件

## [0.0.6] - 2026-12-02

### 新增

- `List` 虚拟滚动：`virtual={{ height, itemHeight, overscan }}` 只渲染可视窗口，`ul` 用 `padding`
  撑起总高度；与 `children`、`grid`、`pagination` 冲突时只在开发环境告警一次并忽略
- 新增 headless `createVirtualizer`（`ew-solid-ui/headless`）：`count` / `itemHeight` / `container` /
  `overscan` → `range()`、`offset()`、`totalSize()`、`scrollToIndex()`。固定行高走 O(1)，
  `itemHeight` 传函数时切换为前缀和 + 二分，支持变高
- `DataTable` 排序：`columns[].sorter`（传 `true` 按 `field` 比较，或传比较函数）+ 受控的
  `sortKey` / `sortOrder` / `onSortChange`，点击表头循环「升序 → 降序 → 取消」，`ProTable` 自动继承
- `DataTable` 树形展示：`childrenField` 渲染缩进与展开列，支持 `defaultExpandedKeys` /
  `expandedKeys` / `onExpand`，排序只重排同层节点
- `DataTable` 行编辑：`editable` + `columns[].renderEditor(draft, { setValue, setDraft, save, cancel })`，
  `onSave` 回传合并后的整行
- `DataTable` 虚拟滚动：`virtual={{ height, rowHeight }}`，与 `List` 共用同一内核
- `Select` 搜索与状态文案：`filterable`、`remote`、`onSearch`、`searchDelay`、`searchPosition`、
  `emptyText`、`noMatchText`、`loading`、`loadingText`；新增 locale `select.empty` /
  `select.noMatch` / `select.loading`
- `Button`、`Checkbox`、`Select`、`InputField`、`NumberInput` 支持服务端渲染：调用上游
  `renderStatic` 并传 `prefix: 'ewcp-'`，首屏 HTML 里就有按钮文字、选项与输入框；
  `DatePicker`、`Sender`、`Conversations`、`Pagination` 通过组合这些控件自动受益
- 新增 `src/utils/prefix.ts`：`UI_PREFIX`（`'ewcp-'`）与 `withStaticPrefix(options)`，
  保证运行时与静态标记使用同一套 class 前缀
- 新增 SSR 冒烟测试：`vitest.ssr.config.ts` + `src/ssr/smoke.spec.tsx`（`pnpm test:ssr`），
  并接入发布工作流
- 新增 `scripts/check-peers.mjs`（`pnpm check:peers`）：扩展包仍写 `workspace:` 或 peer 区间
  不包含当前核心版本时，发布直接失败

### 变更

- `cn`、`clamp` 与内部日志改为复用 `@ew-color-picker/utils`（`classnames`、`clamp`、
  `createConsoleLogger`），删除本地实现；`devWarn` 依赖上游 `isDev()` 判断，生产构建自动静默
- 扩展包的 `ew-solid-ui` / `ew-solid-pro` peer 由 `workspace:*` 改为 `>=0.0.4 <0.1.0`
- 文档站首页头部不再折行：导航项 `nowrap`，搜索框吸收剩余空间，CTA / 版本号 / 搜索分别在
  1100px / 960px 断点收起

### 修复

- 客户端挂载前先清空宿主节点里的 SSR 静态标记，静态按钮、复选框、下拉与输入框不会在
  水合后重复出现

### 依赖升级

- `ew-color-picker` 与 `@ew-color-picker/*` 全量升级到 `2.0.24`：`renderStatic` 支持服务端渲染、
  `createConsoleLogger` 的 `dev` 参数生效、`classnames` 与 `clamp` 正常导出

### 文档

- 新增 `List` 与 `DataTable` 的虚拟滚动示例
- `DataTable` 页补充排序、树形、行编辑三节及对应 props
- `Select` 页补充搜索、空态与加载态示例
- 重写 SSR 章节：哪些组件已支持服务端降级、为什么 `ColorPicker` / `SliderCaptcha` / 播放器
  不做适配、以及水合时如何避免重复渲染

## [0.0.5] - 2026-12-01

### 新增

- 新增 43 个内置图标，图标总数达到 123（120 个 24×24 描边图标 + 3 个品牌图标）：
  - 数据报表：`dashboard`、`chart-pie`、`trending-up`、`trending-down`、`activity`、`table`
  - 组织账号：`users`、`user-plus`、`building`、`briefcase`、`log-in`、`log-out`、`key`
  - 交易电商：`credit-card`、`wallet`、`money`、`shopping-cart`、`package`、`truck`、`receipt`、`gift`
  - 设备网络：`phone`、`mobile`、`printer`、`wifi`、`server`
  - 文件编辑：`save`、`share`、`undo`、`redo`、`history`、`archive`、`inbox`、`clipboard`、`qr-code`
  - 媒体与其它：`play`、`pause`、`volume-x`、`help`、`dots-vertical`
  - 品牌图标（实心）：`github`、`gitee`、`gitcode`
- 文档站图标墙为 0.0.5 新增图标加 `0.0.5` 版本角标
- 新增 `Markdown` 渲染组件：`marked` 只做词法解析、节点交给 Solid 渲染，`components` 可替换任意节点渲染
  （图片换成 `EWImage` 接入大图预览、代码块换成 `CodeBlock` 做高亮）
- 新增更新日志：`CHANGELOG.md`、`CHANGELOG.zh-CN.md` 与文档站「更新日志」页

### 变更

- `Collapse`、`Menu`、`Dropdown`、`Tabs`、`Tree`、`Carousel` 的整行条目与图标按钮统一复用 `Button`，
  不再手写原生 `<button>`；原有 hover / focus-visible / disabled 表现保持不变
- `Button` 新增 `id`、`tabindex`、`aria-controls`、`onKeyDown` 透传，支持标签页的 roving tabindex 与方向键导航

### 修复

- 升级 `ew-auto-image`、`ew-viewer` 到 `0.0.2`：`AutoImage` 悬停时不再有暗色遮罩挡住原图，改为在裁剪框内
  平移查看，底部进度条保留；组件随上游去掉临时的 `direction` / `zoom` 参数

### 依赖升级

- `ew-auto-image`、`ew-viewer` 升级到 `0.0.2`
- `ew-color-picker` 与 `@ew-color-picker/*` 全量升级到 `2.0.23`

### 文档

- 组件数量统一为唯一口径：84 个核心组件（= `src/components` 目录数 = 中英文 README 组件表行数）；
  组件总览页单独标注 97 个组件页面，因为它还包含 pro / bits / charts 扩展包与日期区间等变体页面
- 中英文 README 重构：新增目录、扩展包表、环境要求，图标章节按用途分组并标注新增版本
- 中文 README 补齐 ProComponents / JSON Schema Form / 图标章节，修正过期信息
- 补齐 MIT `LICENSE`

## [0.0.4] - 2026-11-30

### 新增

- `SliderCaptcha` 滑块验证码组件
- `SharePoster` 分享海报组件

### 文档

- 组件总览页按分类重新整理（数量口径已在 0.0.5 统一为 84 个核心组件）
- 文档站新增 admin 在线演示入口

## [0.0.3] - 2026-11-30

### 新增

- 新增 `ew-solid-ui-admin` 一站式后台方案包：`AdminLayout`、登录态 `createAuth`、CRUD / 表单 / 详情 / 异常页、路由适配
- 文档站 Playground 内嵌在线编辑器（`ew-iframe-editor`），切换示例时注入对应的 Solid TypeScript 代码

### 文档

- 线上示例页发布地址更新
- 文档站新增后台方案与 CLI 指南入口

## [0.0.2] - 2026-11-30

### 变更

- `@ew-color-picker/*` 依赖统一到 `2.0.18`
- 在线编辑器资源改为从 npm 加载，默认 CDN 指向 GitHub Pages

## [0.0.1] - 2026-11-30

### 新增

- 首个版本：完整 Solid.js 组件库，包含组件、5 套主题、中英文案、headless hooks 与纯函数工具

[0.0.5]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/eveningwater/ew-solid-ui/releases
