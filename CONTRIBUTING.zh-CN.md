# 贡献说明

**[English](./CONTRIBUTING.md) | 中文**

感谢你愿意为 ew-solid-ui 做出贡献。无论是修复缺陷、补充组件、改进文档，还是提交一个可复现的问题，都很有价值。

## 可以贡献什么

- **缺陷修复**：交互、样式、可访问性、SSR、类型定义等问题
- **新组件或能力增强**：先开 issue 讨论 API 与交互，避免大改方向不一致
- **文档与示例**：组件示例、指南、Playground、更新日志的完善
- **生态包**：`packages/` 下的 ProComponents、charts、bits、admin、CLI、文档框架等
- **问题反馈**：带最小复现的问题单同样重要

## 开发环境

- Node.js 18+（CI 使用 Node 22）
- pnpm 10（本仓库使用 pnpm workspace，请勿混用 npm / yarn 生成锁文件）
- Solid.js `^1.9`

```bash
git clone https://github.com/eveningwater/ew-solid-ui.git
cd ew-solid-ui
pnpm install

pnpm dev        # 组件示例站 http://localhost:5180
pnpm docs:dev   # 文档站 http://localhost:5181
```

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动组件示例站 |
| `pnpm docs:dev` | 启动文档站（含组件文档数据生成） |
| `pnpm test` | 运行全部单元测试 |
| `pnpm test:watch` | 监听模式运行测试 |
| `pnpm test:ssr` | 运行 SSR 相关测试 |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm docs:build` | 构建文档站，改文档或示例后必跑 |
| `pnpm build` | 构建所有包与产物 |
| `pnpm check:peers` | 检查各包 peer 依赖范围是否一致 |
| `pnpm check:use-examples` | 校验使用案例数据 |

## 目录结构

```text
src/
├─ components/        # 基础组件，每个组件一个目录：组件、样式、index、测试
├─ hooks/             # headless 逻辑（useSelect、useModal、useStorage…）
├─ utils/             # 纯工具函数
├─ styles/            # tokens.css / themes.css / reset.css 与汇总入口
└─ index.ts           # 主入口与按需导出
docs/                 # 文档站（hash 路由），data/ 下是组件文档与示例
packages/             # 独立包：pro、charts、bits、admin、cli、ew-solid-press 等
scripts/              # 构建、变量生成、发版与站点组装脚本
examples/             # 独立示例应用
```

## 组件开发约定

1. **组合优于重写**：新组件优先复用基础组件（`Button`、`InputField`、`Checkbox`、`Icon`、`Modal` 等），不要重新实现原生控件与样式。
2. **样式只用令牌**：组件样式写在组件目录的 CSS 文件里，颜色、间距、圆角、阴影统一引用 `var(--ew-*)`，不引入 CSS-in-JS，不写死品牌色。
3. **复用已有工具**：类型判断、DOM 操作、颜色换算、防抖节流等先查 `src/utils`、`@ew-color-picker/utils` 与播放器包是否已导出，避免手写重复实现。
4. **类型与导出**：补全 props 类型与 JSDoc 注释，在组件目录 `index.ts` 与根入口同步导出，保持按需入口 `ew-solid-ui/components/<name>` 可用。
5. **可访问性**：键盘操作、焦点管理、Esc / 点击外部关闭、ARIA 属性是默认要求。
6. **双语文案**：组件内置文案走 `zh-CN` / `en-US` 词典，不要在组件里写死中文或英文。
7. **测试**：组件逻辑、交互与边界条件补 `*.test.tsx`，与源码同目录存放。

## packages/ 包维护

`packages/*` 是与根包分开管理版本、产物与发布节奏的工作区包（pro、charts、bits、admin、cli、viewer、播放器、`ew-solid-press` 等）。`pnpm-workspace.yaml` 已声明 `packages/*`，新建目录无需再注册。

### 包的结构

```text
packages/ew-solid-bits/
├─ src/                 # 源码与按需入口
├─ scripts/             # 包内构建脚本，例如 CSS 复制
├─ package.json         # 版本、exports、peerDependencies、files
├─ tsconfig.json        # 编辑器与类型检查
├─ tsconfig.build.json  # 构建用，继承仓库基础配置
├─ tsup.config.ts       # ESM + CJS + d.ts，solid-js 外置
└─ dist/                # 构建产物，不提交
```

### 修改现有包

1. 在包目录内改 `src` 与测试，测试文件放在 `src` 下，根目录 `pnpm test` 会自动包含 `packages/*/src/**/*.{test,spec}.{ts,tsx}`。
2. 构建与类型检查按包执行：`pnpm --filter <包名> build`、`pnpm --filter <包名> typecheck`。
3. `solid-js` 与组件库等宿主依赖一律放 `peerDependencies`；可选能力放进 `peerDependenciesMeta.optional`；`devDependencies` 只放构建工具。
4. 包与包之间互相依赖也使用 peer 范围，不要写 `workspace:*` 作为运行时依赖；改完运行 `pnpm check:peers`。
5. 需要产出样式时在包内 `build` 脚本里复制 CSS，`package.json` 的 `sideEffects` 保留 `**/*.css`，`exports` 同时提供 `types` / `import` / `require` 与样式子路径。
6. 不要把 `dist`、缓存或本地调试文件提交进仓库。
7. 对外 API 或用法变化时，同步更新根 README 的 Packages 表、文档站对应页面与中英文 CHANGELOG。

### 新增一个包

- 复制现有包的最小结构：`src/index.ts`、`tsup.config.ts`（`solid-js` 外置、`target: 'es2020'`）、两份 tsconfig
- `package.json` 补齐 `name`、`version`（从 `0.0.1` 开始）、`type: "module"`、`files: ["dist"]`、`exports`、`peerDependencies` 与 `build` / `typecheck` 脚本
- 需要随根仓库一起构建时，在根 `package.json` 增加 `build:<name>` 并挂到 `build` 链路
- 补充测试、文档或 README，并在 `CHANGELOG.md` 与 `CHANGELOG.zh-CN.md` 记录首个版本
- 运行 `pnpm build`、`pnpm check:peers` 与 `pnpm test` 验证

### 发布

- 根包走 `pnpm release:beta --version x.y.z-beta.n` 或 `pnpm release:stable`，脚本会先执行 `pnpm build`
- `packages/*` 的包不由根发布脚本发布：进入对应包目录确认版本与 CHANGELOG 后，单独构建并 `npm publish --access public`
- 发布前确认 `package.json` 的 `files` 只包含需要发布的产物，并检查 peer 范围与当前工作区版本一致

## 文档与示例

- 组件文档数据在 `docs/data/*.tsx`，按分组注册 `DocEntry`
- 新增示例时同时提供 `title`、`desc` 的中英文，并加 `since` 版本角标
- 新增指南或修改配置说明时，中英文内容要同步
- 文档站页面改动后运行 `pnpm docs:build` 确认可构建
- 修改 `ew-solid-press` 框架或主题时，同步更新 `packages/ew-solid-press/fixtures/basic/content/{en,zh}` 下的指南

## 版本与更新日志

版本线（`0.0.x` 稳定版 / `0.0.x-beta.N` 小功能 / `0.1.x` 适配 solid-js 2.x）的划分与发布方式见
[VERSIONING.zh-CN.md](./VERSIONING.zh-CN.md)。

本仓库遵循语义化版本与 Keep a Changelog，**功能改动必须同时完成版本与日志**：

1. 修改哪个包就提升哪个包的 `package.json` 补丁版本（如 `0.0.10 → 0.0.11`）；该版本尚未发布时，新改动继续累积进同一个版本段，不重复提升。
2. 同时更新 `CHANGELOG.md` 与 `CHANGELOG.zh-CN.md`，版本段与条目一一对应：
   - 英文分类：`Added` / `Changed` / `Fixed` / `Docs`
   - 中文分类：`新增` / `变更` / `修复` / `文档`
3. 条目写「改了什么 + 影响」，不要写文件路径。
4. 新增文档示例补 `since: 'x.y.z'`；Headless 表格更新 `Since` 列。
5. 改动 peer 依赖范围时同步更新依赖方，并运行 `pnpm check:peers`。

## 提交与 Pull Request

- 从 `main` 切出分支：`feat/xxx`、`fix/xxx`、`docs/xxx`
- 提交信息使用 `feat:`、`fix:`、`docs:`、`style:`、`test:`、`chore:` 等前缀，说明改了什么
- PR 标题同样按上面的前缀校验，只有自动化 PR 才加 `skip-title-check` 标签跳过
- 一个 PR 只做一件事，避免顺带重构、格式化无关文件
- 不要提交构建产物、缓存、`.env` 或本地调试文件
- 涉及 UI 的改动请附前后对比截图或录屏

提交前自检：

```bash
pnpm typecheck
pnpm test
pnpm docs:build     # 改了文档或示例时
pnpm check:peers    # 改了包依赖或版本时
```

PR 描述建议包含：变更动机、实现要点、影响范围、验证方式（命令与截图）、关联 issue。

PR 还会收到 CodeRabbit 的自动审查，配置见 [.coderabbit.yaml](./.coderabbit.yaml)，结论仅供参考；在 PR 描述里加 `@coderabbitai ignore` 可跳过单个 PR。

## 报告问题

请尽量提供：

- 最小可复现示例（代码片段或在线 Playground 链接）
- `ew-solid-ui`、`solid-js`、Node 与浏览器版本
- 期望行为与实际行为
- 控制台报错、截图或录屏

## 行为准则

保持友善与尊重，就事论事。维护者会尽快回复 issue 与 PR，但请理解这是业余时间维护的项目。

## 许可

提交贡献即表示同意以本仓库的 [MIT License](./LICENSE) 授权。