# ew-solid-press-theme-skins

`ew-solid-press` 的多配色主题：在内置默认主题的外壳上叠加六套配色皮肤，也可以打开调色板用取色器
自定义背景色与字体色。右上角的调色板同时提供明暗切换。

## 安装

```bash
pnpm add -D ew-solid-press-theme-skins
```

## 使用

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-skins',
})
```

主题入口自带样式，并复用内置主题的文档页、组件页与 404，只替换导航、首页与脚注的配色层。
`@ew-color-picker/*` 与它的样式只在第一次打开调色板时按需加载，不进首屏包。

## 内置皮肤

| id | 名称 | 说明 |
| --- | --- | --- |
| `aurora` | 极光 | 品牌靛蓝，默认配色 |
| `ocean` | 深海 | 冷静的蓝青色系 |
| `forest` | 森野 | 低饱和草木绿 |
| `sunset` | 落日 | 温暖橙棕阅读色 |
| `sakura` | 樱花 | 柔和粉色系 |
| `graphite` | 石墨 | 极简灰阶，专注阅读 |

每套皮肤是一份 CSS，通过 `html[data-skin='<id>']` 覆盖 `--ew-doc-*` 与 `--ew-brand-*` 令牌，
明暗两套配色都写在同一个文件里。

## 取色器

调色板里的自定义面板可以选择页面背景色、正文字体色，也可以叠加渐变背景。选择会实时写入
`--ew-doc-*` 内联变量并持久化，刷新与切换页面后保持：

| localStorage 键 | 内容 |
| --- | --- |
| `ew-doc-skin` | 当前皮肤 id，`custom` 表示自定义配色 |
| `ew-doc-custom` | 自定义配色的 `{ bg, text, gradient }` |
| `ew-doc-custom-vars` | 由自定义配色派生出的令牌，首帧避免闪烁 |
| `ew-solid-press-theme` | 明暗模式（`light` / `dark`） |

## 自定义令牌

预设皮肤之外还想微调，直接覆盖令牌即可，例如把深海皮肤的主色换成青色：

```css
html[data-skin='ocean'] {
  --ew-doc-accent: #0891b2;
  --ew-brand: #0891b2;
  --ew-brand-soft: rgba(8, 145, 178, 0.12);
}
```

常用的还有 `--ew-doc-bg`（页面背景）、`--ew-doc-surface`（卡片）、`--ew-doc-text`、`--ew-doc-muted`、
`--ew-doc-border` 与 `--ew-doc-page-bg`（只作用于页面底层，用于渐变）。

## English

Multi-palette theme for `ew-solid-press`: set `theme: 'ew-solid-press-theme-skins'` and pick one of six
built-in skins (aurora, ocean, forest, sunset, sakura, graphite) from the palette button, or build a
custom palette with the bundled color picker. Choices persist in `localStorage`, the picker is lazily
loaded, and every skin is plain CSS over `--ew-doc-*` / `--ew-brand-*` tokens.

## License

MIT