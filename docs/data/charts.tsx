import { createSignal } from 'solid-js'
import { Button } from 'ew-solid-ui'
import { Chart } from 'ew-solid-charts'
import { useDocT } from '../demo-i18n'
import type { DocEntry } from '../types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const VISITS = [820, 932, 901, 1290, 1330, 1450, 1320, 1510, 1400, 1290, 1380, 1560]
const SIGNUPS = [220, 282, 291, 334, 390, 430, 410, 520, 480, 460, 520, 610]

/* ---------------- Line ---------------- */

function LineDemo() {
  return (
    <Chart
      type="line"
      categories={MONTHS}
      series={[
        { name: 'Visits', data: VISITS },
        { name: 'Signups', data: SIGNUPS },
      ]}
      height={280}
      ariaLabel="Monthly visits and signups"
    />
  )
}

/* ---------------- Area ---------------- */

function AreaDemo() {
  return (
    <Chart
      type="area"
      categories={MONTHS}
      series={[
        { name: 'Desktop', stack: 'total', data: [320, 302, 341, 374, 390, 450, 420, 490, 460, 430, 470, 520] },
        { name: 'Mobile', stack: 'total', data: [500, 630, 560, 916, 940, 1000, 900, 1020, 940, 860, 910, 1040] },
      ]}
      height={280}
      ariaLabel="Desktop and mobile traffic"
    />
  )
}

/* ---------------- Bar ---------------- */

function BarDemo() {
  return (
    <Chart
      type="bar"
      categories={['Q1', 'Q2', 'Q3', 'Q4']}
      series={[
        { name: 'Product', data: [320, 420, 380, 520] },
        { name: 'Services', data: [180, 220, 260, 300] },
      ]}
      height={280}
      ariaLabel="Quarterly revenue by segment"
    />
  )
}

/* ---------------- Pie ---------------- */

function PieDemo() {
  return (
    <Chart
      type="pie"
      categories={['Direct', 'Search', 'Social', 'Email']}
      series={[{ name: 'Traffic source', data: [4200, 3600, 2100, 900] }]}
      height={280}
      ariaLabel="Traffic source share"
    />
  )
}

/* ---------------- Donut ---------------- */

function DonutDemo() {
  return (
    <Chart
      type="donut"
      categories={['Free', 'Pro', 'Team', 'Enterprise']}
      series={[{ name: 'Plan mix', data: [5200, 2400, 1100, 360] }]}
      height={280}
      ariaLabel="Plan distribution"
    />
  )
}

/* ---------------- Scatter ---------------- */

function ScatterDemo() {
  return (
    <Chart
      type="scatter"
      categories={MONTHS}
      series={[
        { name: 'Latency (ms)', data: [120, 132, 101, 134, 90, 230, 210, 182, 191, 234, 290, 330] },
      ]}
      height={280}
      ariaLabel="Average latency by month"
    />
  )
}

/* ---------------- 状态 ---------------- */

function StateDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(false)
  const [empty, setEmpty] = createSignal(false)

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" variant={loading() ? 'primary' : 'default'} onClick={() => setLoading(value => !value)}>
          {loading() ? t('Stop loading', '结束加载') : t('Start loading', '模拟加载')}
        </Button>
        <Button size="sm" variant={empty() ? 'primary' : 'default'} onClick={() => setEmpty(value => !value)}>
          {empty() ? t('Back to data', '恢复数据') : t('Show empty', '模拟空数据')}
        </Button>
      </div>
      <Chart
        type="line"
        categories={MONTHS}
        series={[{ name: 'Sessions', data: VISITS }]}
        loading={loading()}
        empty={empty()}
        height={240}
        ariaLabel="Session trend"
      />
    </div>
  )
}

/* ---------------- 自定义 option ---------------- */

function CustomDemo() {
  return (
    <Chart
      type="line"
      categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
      series={[{ name: 'Orders', data: [120, 200, 150, 80, 70, 110, 130] }]}
      height={260}
      options={{
        yAxis: { name: 'orders', nameTextStyle: { color: 'var(--ew-muted)' } },
        series: [
          {
            type: 'line',
            name: 'Orders',
            data: [120, 200, 150, 80, 70, 110, 130],
            smooth: false,
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { type: 'dashed' },
              data: [{ type: 'average', name: 'Average' }],
            },
          },
        ],
      }}
      ariaLabel="Weekly orders with average line"
    />
  )
}

/* ---------------- 注册表 ---------------- */

export const chartsEntries: DocEntry[] = [
  {
    id: 'chart',
    group: 'charts',
    name: { zh: '图表 Chart', en: 'Chart' },
    desc: {
      zh: '基于 ECharts 的主题化薄封装：折线、面积、柱状、饼图、环形、散点六种常用图，颜色与文字自动跟随 --ew-* 令牌。',
      en: 'A thin, theme-aware wrapper over ECharts for line, area, bar, pie, donut and scatter charts. Colors and typography follow the --ew-* tokens.',
    },
    demo: () => <LineDemo />,
    code: `import { Chart } from 'ew-solid-charts'
import 'ew-solid-charts/styles.css'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

<Chart
  type="line"
  categories={months}
  series={[
    { name: 'Visits', data: [820, 932, 901, 1290, 1330, 1450] },
    { name: 'Signups', data: [220, 282, 291, 334, 390, 430] },
  ]}
  height={280}
  ariaLabel="Monthly visits and signups"
/>`,
    demos: [
      {
        title: { zh: '面积图（堆叠）', en: 'Area chart (stacked)' },
        desc: {
          zh: '相同的 stack 名称会自动堆叠，areaStyle 的半透明填充同样取自主题色。',
          en: 'Series sharing a stack name are stacked automatically; the translucent fill also comes from the theme palette.',
        },
        demo: () => <AreaDemo />,
        code: `<Chart
  type="area"
  categories={months}
  series={[
    { name: 'Desktop', stack: 'total', data: [320, 302, 341, 374, 390, 450] },
    { name: 'Mobile', stack: 'total', data: [500, 630, 560, 916, 940, 1000] },
  ]}
/>`,
      },
      {
        title: { zh: '柱状图', en: 'Bar chart' },
        desc: {
          zh: 'boundaryGap 自动开启，多系列横向分组；需要堆叠时给系列加同一个 stack。',
          en: 'Category gaps are enabled automatically and multi-series bars are grouped; add a shared stack name to stack them.',
        },
        demo: () => <BarDemo />,
        code: `<Chart
  type="bar"
  categories={['Q1', 'Q2', 'Q3', 'Q4']}
  series={[
    { name: 'Product', data: [320, 420, 380, 520] },
    { name: 'Services', data: [180, 220, 260, 300] },
  ]}
/>`,
      },
      {
        title: { zh: '饼图', en: 'Pie chart' },
        desc: {
          zh: '饼图只使用第一条系列，categories 作为扇区名称；切换主题时扇区描边会跟随卡片底色。',
          en: 'Pie charts use the first series only, with categories as slice names; slice borders follow the card background when the theme changes.',
        },
        demo: () => <PieDemo />,
        code: `<Chart
  type="pie"
  categories={['Direct', 'Search', 'Social', 'Email']}
  series={[{ name: 'Traffic source', data: [4200, 3600, 2100, 900] }]}
/>`,
      },
      {
        title: { zh: '环形图', en: 'Donut chart' },
        desc: {
          zh: '环形图在饼图基础上留出内圈，适合把总量或关键指标放在视觉中心。',
          en: 'Donuts share the pie API with an inner radius, leaving the center free for a total or a key metric.',
        },
        demo: () => <DonutDemo />,
        code: `<Chart
  type="donut"
  categories={['Free', 'Pro', 'Team', 'Enterprise']}
  series={[{ name: 'Plan mix', data: [5200, 2400, 1100, 360] }]}
/>`,
      },
      {
        title: { zh: '散点图', en: 'Scatter chart' },
        desc: {
          zh: '散点图沿用类目轴，适合展示单个指标的月度波动。',
          en: 'Scatter plots reuse the category axis, handy for one metric fluctuating over time.',
        },
        demo: () => <ScatterDemo />,
        code: `<Chart
  type="scatter"
  categories={months}
  series={[{ name: 'Latency (ms)', data: [120, 132, 101, 134, 90, 230] }]}
/>`,
      },
      {
        title: { zh: '加载与空态', en: 'Loading and empty states' },
        desc: {
          zh: 'loading 叠加旋转指示，empty 可强制进入空态；没有数据时也会自动进入空态。',
          en: 'loading overlays a spinner and empty forces the empty state; a chart with no data falls back to it automatically.',
        },
        demo: () => <StateDemo />,
        code: `<Chart
  type="line"
  categories={months}
  series={series()}
  loading={loading()}
  empty={empty()}
/>`,
      },
      {
        title: { zh: '自定义 option', en: 'Custom option' },
        desc: {
          zh: 'options 会浅合并到生成的配置上，可以直接使用任意 ECharts 能力，例如均值线。',
          en: 'options is shallow-merged into the generated config, so any ECharts feature works — an average mark line here.',
        },
        demo: () => <CustomDemo />,
        code: `<Chart
  type="line"
  categories={weekdays}
  series={[{ name: 'Orders', data: [120, 200, 150, 80, 70, 110, 130] }]}
  options={{
    series: [
      {
        type: 'line',
        name: 'Orders',
        data: [120, 200, 150, 80, 70, 110, 130],
        markLine: { data: [{ type: 'average', name: 'Average' }] },
      },
    ],
  }}
/>`,
      },
    ],
    props: [
      {
        name: 'type',
        type: "'line' | 'area' | 'bar' | 'pie' | 'donut' | 'scatter'",
        default: "'line'",
        desc: { zh: '图表类型', en: 'Chart type' },
      },
      {
        name: 'categories',
        type: 'string[]',
        default: '[]',
        desc: { zh: '类目轴数据，饼图 / 环形图用作扇区名称', en: 'Category axis data; slice names for pie and donut' },
      },
      {
        name: 'series',
        type: 'ChartSeries[]',
        desc: {
          zh: '数据系列，每项包含 name、data，可选 color 与 stack',
          en: 'Series list; each item has name, data, and optional color / stack',
        },
      },
      {
        name: 'height',
        type: 'number | string',
        default: '280',
        desc: { zh: '容器高度，数字按 px 处理', en: 'Container height; numbers are treated as px' },
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        desc: { zh: '显示加载指示', en: 'Show the loading overlay' },
      },
      {
        name: 'empty',
        type: 'boolean',
        default: '自动判断',
        desc: {
          zh: '强制空态；缺省时在无数据的情况下自动进入空态',
          en: 'Force the empty state; falls back to automatic detection when omitted',
        },
      },
      {
        name: 'options',
        type: 'EChartsCoreOption',
        desc: { zh: '逃生口，浅合并到生成的 ECharts 配置', en: 'Escape hatch, shallow-merged into the generated ECharts option' },
      },
      {
        name: 'onEvents',
        type: 'Record<string, (params) => void>',
        desc: { zh: '绑定 ECharts 事件，例如 click、legendselectchanged', en: 'Bind ECharts events such as click or legendselectchanged' },
      },
      {
        name: 'ariaLabel',
        type: 'string',
        desc: { zh: '容器无障碍名称', en: 'Accessible name for the chart container' },
      },
      {
        name: 'class',
        type: 'string',
        desc: { zh: '附加类名', en: 'Extra class name' },
      },
    ],
  },
]
