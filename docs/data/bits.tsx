import { For, createSignal, type JSX } from 'solid-js'
import { Button } from 'ew-solid-ui'
import {
  AuroraBackground,
  BorderBeam,
  CountUp,
  DotGridBackground,
  GradientText,
  GridBeamsBackground,
  Lottie,
  lottieBubbles,
  lottieEqualizer,
  lottieOrbit,
  lottieWordmark,
  Marquee,
  ParticleField,
  ShinyText,
  SpotlightCard,
  Typewriter,
  type TypewriterInstance,
} from 'ew-solid-bits'
import { useDocT } from '../demo-i18n'
import type { DocEntry } from '../types'

const TAGS = ['button', 'chart', 'carousel', 'color-picker', 'upload', 'chat', 'tour', 'qrcode']

/** 内联 Lottie 示例：一个呼吸缩放的圆点 */
const PULSE_JSON = {
  v: '5.7.4',
  fr: 60,
  ip: 0,
  op: 60,
  w: 200,
  h: 200,
  nm: 'pulse',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'dot',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            {
              t: 0,
              s: [70, 70, 100],
              e: [100, 100, 100],
              i: { x: [0.4], y: [1] },
              o: { x: [0.6], y: [0] },
            },
            {
              t: 30,
              s: [100, 100, 100],
              e: [70, 70, 100],
              i: { x: [0.4], y: [1] },
              o: { x: [0.6], y: [0] },
            },
            { t: 60, s: [70, 70, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'circle',
          it: [
            {
              ty: 'el',
              p: { a: 0, k: [0, 0] },
              s: { a: 0, k: [80, 80] },
              nm: 'ellipse',
            },
            {
              ty: 'fl',
              c: { a: 0, k: [0.604, 0.357, 0.2, 1] },
              o: { a: 0, k: 100 },
              r: 1,
              nm: 'fill',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
              nm: 'transform',
            },
          ],
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
      bm: 0,
    },
  ],
  markers: [],
}

function ShinyTextDemo() {
  return (
    <div class="doc-col">
      <ShinyText class="doc-bits-title">ew-solid-ui</ShinyText>
      <ShinyText speed={6} class="doc-bits-sub">Slow shimmer</ShinyText>
    </div>
  )
}

function GradientTextDemo() {
  return (
    <div class="doc-col">
      <GradientText class="doc-bits-title">Solid + Design tokens</GradientText>
      <GradientText gradient="linear-gradient(90deg, #2e6fb4, #c96286)" class="doc-bits-sub">
        Custom gradient
      </GradientText>
    </div>
  )
}

function MarqueeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Marquee
        content={() => (
          <div class="doc-bits-tags">
            <For each={TAGS}>{tag => <span class="doc-bits-tag">{tag}</span>}</For>
          </div>
        )}
      />
      <Marquee
        reverse
        duration={12}
        content={() => (
          <div class="doc-bits-tags">
            <For each={TAGS}>
              {tag => <span class="doc-bits-tag">{t('reverse', '反向')} · {tag}</span>}
            </For>
          </div>
        )}
      />
    </div>
  )
}

function SpotlightDemo() {
  const t = useDocT()
  return (
    <SpotlightCard radius={200}>
      <b>{t('Hover me', '把光标移上来')}</b>
      <p class="doc-bits-sub">
        {t(
          'The glow follows the pointer through CSS variables.',
          '光斑跟随指针移动，位置通过 CSS 变量写入。',
        )}
      </p>
    </SpotlightCard>
  )
}

function CountUpDemo() {
  const [value, setValue] = createSignal(1280)
  return (
    <div class="doc-col">
      <b class="doc-bits-counter">
        <CountUp value={value()} prefix="$" duration={900} />
      </b>
      <div class="doc-row">
        <Button size="sm" onClick={() => setValue(Math.round(600 + Math.random() * 1600))}>
          Randomize
        </Button>
      </div>
    </div>
  )
}

function TypewriterDemo() {
  return (
    <Typewriter
      words={['solid-js', 'design tokens', 'charts', 'accessibility']}
      class="doc-bits-title"
    />
  )
}

function TypewriterControlledDemo() {
  const t = useDocT()
  const [status, setStatus] = createSignal<'idle' | 'typing' | 'done'>('idle')
  let instance: TypewriterInstance | undefined
  const sentence = t('Build interfaces with signals.', '用 signal 构建界面。')

  return (
    <div class="doc-col">
      <Typewriter
        text={sentence}
        interval={45}
        onChar={() => setStatus('typing')}
        onComplete={() => setStatus('done')}
        ref={value => {
          instance = value
        }}
        class="doc-bits-title"
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => instance?.pause()}>
          {t('Pause', '暂停')}
        </Button>
        <Button size="sm" onClick={() => void instance?.resume()}>
          {t('Resume', '继续')}
        </Button>
        <Button size="sm" onClick={() => instance?.skip()}>
          {t('Skip', '跳过')}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            instance?.reset()
            void instance?.type(sentence)
          }}
        >
          {t('Replay', '重播')}
        </Button>
      </div>
      <span class="doc-note">
        {status() === 'done'
          ? t('Completed', '已完成')
          : status() === 'typing'
            ? t('Typing…', '输入中…')
            : t('Idle', '待命')}
      </span>
    </div>
  )
}

function TypewriterAppendDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('solid')

  return (
    <div class="doc-col">
      <Typewriter text={value()} interval={40} class="doc-bits-title" />
      <div class="doc-row">
        <Button size="sm" onClick={() => setValue(`${value()} + signals`)}>
          {t('Append', '追加')}
        </Button>
        <Button size="sm" onClick={() => setValue(t('A brand new sentence.', '一段全新的文本。'))}>
          {t('Replace', '替换')}
        </Button>
      </div>
    </div>
  )
}

function BorderBeamDemo() {
  return (
    <div class="doc-border-beam">
      <BorderBeam size={110} duration={5}>
        <div class="doc-border-beam__inner">BorderBeam</div>
      </BorderBeam>
      <BorderBeam color="#2e6fb4" width={2} radius={16} duration={8} size={90}>
        <div class="doc-border-beam__inner">Custom color</div>
      </BorderBeam>
      <BorderBeam active={false}>
        <div class="doc-border-beam__inner">Active off</div>
      </BorderBeam>
    </div>
  )
}

function LottieDemo() {
  const t = useDocT()
  const samples = [
    { key: 'orbit', label: t('轨道', 'Orbit'), data: lottieOrbit },
    { key: 'bubbles', label: t('气泡', 'Bubbles'), data: lottieBubbles },
    { key: 'equalizer', label: t('均衡器', 'Equalizer'), data: lottieEqualizer },
    { key: 'wordmark', label: t('文字描边', 'Wordmark'), data: lottieWordmark },
    { key: 'pulse', label: t('脉冲', 'Pulse'), data: PULSE_JSON },
  ]

  return (
    <div class="doc-lottie-grid">
      <For each={samples}>
        {item => (
          <div class="doc-lottie-item">
            <Lottie data={item.data} loop ariaLabel={`${item.label} animation`} />
            <span class="doc-lottie-label">{item.label}</span>
          </div>
        )}
      </For>
    </div>
  )
}

function BackgroundPreview(props: { label: string; children: JSX.Element }) {
  return (
    <div class="doc-bg-preview">
      {props.children}
      <span class="doc-bg-label">{props.label}</span>
    </div>
  )
}

export const bitsEntries: DocEntry[] = [
  {
    id: 'bits',
    group: 'bits',
    name: { zh: 'Bits 动效小品', en: 'Bits' },
    desc: {
      zh: '令牌驱动的动效与背景组件：扫光文字、渐变文字、跑马灯、聚光灯卡片、数字滚动、打字机、Lottie 动画，以及极光、点阵、网格光束、粒子星网四种动态背景。注意这是按需扩展包：先 `pnpm add ew-solid-bits`，组件从 `ew-solid-bits`（或用 `ew-solid-ui/bits` 转发同一套 API）引入，样式单独引 `ew-solid-bits/styles.css`。',
      en: 'Token-driven effects and backgrounds: shiny text, gradient text, marquee, spotlight card, count up, typewriter, Lottie playback, plus aurora, dot grid, grid beams and particle field. This is an opt-in package: run `pnpm add ew-solid-bits` first, import from `ew-solid-bits` (or `ew-solid-ui/bits`, which re-exports the same API) and pull in `ew-solid-bits/styles.css` separately.',
    },
    demo: () => <ShinyTextDemo />,
    code: `// 按需扩展包，先安装 / Opt-in package, install it first
// pnpm add ew-solid-bits
import { ShinyText } from 'ew-solid-bits'
import 'ew-solid-bits/styles.css'

<ShinyText speed={3}>ew-solid-ui</ShinyText>`,
    demos: [
      {
        title: { zh: '渐变文字', en: 'GradientText' },
        desc: {
          zh: '默认使用强调色到成功色的渐变，也可以传入任意 CSS 渐变。',
          en: 'Uses an accent-to-success gradient by default; pass any CSS gradient to override.',
        },
        demo: () => <GradientTextDemo />,
        code: `<GradientText>Solid + Design tokens</GradientText>
<GradientText gradient="linear-gradient(90deg, #2e6fb4, #c96286)">Custom</GradientText>`,
      },
      {
        title: { zh: '跑马灯', en: 'Marquee' },
        desc: {
          zh: 'content 是内容工厂，组件会渲染两份并位移 50%，首尾真正无缝。',
          en: 'content is a factory rendered twice and shifted by 50%, so the ends join seamlessly.',
        },
        demo: () => <MarqueeDemo />,
        code: `<Marquee
  duration={16}
  content={() => (
    <div class="tags">
      <For each={tags}>{tag => <span>{tag}</span>}</For>
    </div>
  )}
/>`,
      },
      {
        title: { zh: '聚光灯卡片', en: 'SpotlightCard' },
        desc: {
          zh: '光斑位置直接写进 CSS 变量，不触发 Solid 重渲染。',
          en: 'The spotlight position goes straight into CSS variables — no Solid re-render.',
        },
        demo: () => <SpotlightDemo />,
        code: `<SpotlightCard radius={200}>
  <b>Hover me</b>
  <p>The glow follows the pointer.</p>
</SpotlightCard>`,
      },
      {
        title: { zh: '数字滚动', en: 'Count up' },
        desc: {
          zh: '进入视口后开始播放，目标值变化会重新过渡；支持千分位、小数位、前后缀。',
          en: 'Starts when scrolled into view and re-runs when the value changes; supports grouping, decimals, prefix and suffix.',
        },
        demo: () => <CountUpDemo />,
        code: `<CountUp value={1280} prefix="$" duration={900} />`,
      },
      {
        title: { zh: '打字机', en: 'Typewriter' },
        desc: {
          zh: '逐字打出、停留、删除，再切换下一个词；减弱动效时直接显示首个词。',
          en: 'Types, pauses, deletes and moves to the next word; with reduced motion it shows the first word only.',
        },
        demo: () => <TypewriterDemo />,
        code: `<Typewriter words={['solid-js', 'design tokens', 'charts']} />`,
      },
      {
        title: { zh: '受控与命令式', en: 'Controlled & imperative' },
        desc: {
          zh: 'text 变化时接着当前进度续打；ref 暴露 type / pause / resume / skip / setValue / reset 与只读的 typing / progress / value。type 完成后 resolve(true)，被打断或暂停时 resolve(false)。skip(text) 可直接跳到指定全文；setValue 用于外部回写（例如用户在样式编辑器里手改），同步 target 与 cursor 且不触发 onChar / onComplete；value 给无法使用渲染形态的消费方读取当前文本，减弱动效下 onChar 不触发时也能拿到全文。传 render 会整个替换 .ew-typewriter__text 元素（例如换成代码高亮组件），回调收到 value / typing / progress 三个 accessor 与 cursor 光标节点，光标位置由 render 自己决定、不再自动补一个兄弟节点。',
          en: 'Text changes continue from the current progress; ref exposes type / pause / resume / skip / setValue / reset plus the readonly typing / progress / value. type resolves true on completion or false when interrupted or paused. skip(text) jumps straight to a given string; setValue writes external edits back (e.g. a user editing in a style editor), syncing target and cursor without firing onChar / onComplete; value lets consumers that cannot use the render form read the current text, including the full text when reduced motion suppresses onChar. render replaces the whole .ew-typewriter__text element (e.g. with a syntax highlighter) and receives the value / typing / progress accessors plus a cursor node, so the renderer decides where the cursor goes instead of getting an extra sibling.',
        },
        since: '0.0.5',
        demo: () => <TypewriterControlledDemo />,
        code: `let instance: TypewriterInstance | undefined

<Typewriter text={sentence()} interval={45} ref={value => (instance = value)} />

<Button onClick={() => instance?.pause()}>Pause</Button>
<Button onClick={() => instance?.skip()}>Skip</Button>

// 直接跳到指定全文 / jump straight to a given string
instance?.skip('Ready.')

// 外部回写：样式编辑器里手改后同步回实例 / write external edits back
instance?.setValue(edited)

// 读当前文本，不依赖渲染形态 / read the current text without rendering
const shown = instance?.value ?? ''

// 换成代码高亮组件：整个 .ew-typewriter__text 被替换，光标交给 render 摆放
// Swap in a syntax highlighter: the whole .ew-typewriter__text element is replaced and
// render positions the cursor itself
<Typewriter
  autoStart={false}
  render={({ value, cursor }) => (
    <CodeBlock code={value()} language="css">
      {cursor}
    </CodeBlock>
  )}
  ref={tw => (styleTw = tw)}
/>`,
      },
      {
        title: { zh: '追加与替换', en: 'Append & replace' },
        desc: {
          zh: '新目标以当前文本开头时从已显示位置继续，否则从头重打，适合流式追加的场景。',
          en: 'A new target that starts with the shown text continues from there; otherwise typing restarts, which suits streaming appends.',
        },
        since: '0.0.5',
        demo: () => <TypewriterAppendDemo />,
        code: `const [value, setValue] = createSignal('solid')

<Typewriter text={value()} interval={40} />

<Button onClick={() => setValue(\`\${value()} + signals\`)}>Append</Button>
<Button onClick={() => setValue('A brand new sentence.')}>Replace</Button>`,
      },
      {
        title: { zh: 'Lottie 动画', en: 'Lottie' },
        desc: {
          zh: '直接播放 Lottie / Bodymovin JSON。内置轨道、气泡、均衡器、文字描边四个手写预设，也可传入任意动画数据或 URL；lottie-web 运行时动态加载，未安装时静默降级。',
          en: 'Plays Lottie / Bodymovin JSON. Four handcrafted presets ship with the package, and any animation data or URL works too; lottie-web loads at runtime and degrades quietly when absent.',
        },
        demo: () => <LottieDemo />,
        code: `// pnpm add lottie-web
import { Lottie, lottieOrbit, lottieBubbles, lottieEqualizer, lottieWordmark } from 'ew-solid-bits'

<Lottie data={lottieOrbit} loop ariaLabel="Orbit animation" />
<Lottie data={lottieBubbles} loop />
<Lottie data={lottieWordmark} loop />
<Lottie src="/animations/empty.json" width={240} height={240} />`,
      },
      {
        title: { zh: '极光背景', en: 'Aurora background' },
        desc: {
          zh: '三层模糊光斑缓慢漂移，纯 CSS 动画，最适合铺在 hero 下面；fixed 可固定到视口。',
          en: 'Three blurred blobs drift slowly with pure CSS — ideal behind a hero; use fixed to pin it to the viewport.',
        },
        demo: () => (
          <BackgroundPreview label="AuroraBackground">
            <AuroraBackground speed={16} />
          </BackgroundPreview>
        ),
        code: `<AuroraBackground speed={20} blur={70} />

// Pin to the viewport
<AuroraBackground fixed opacity={0.6} />`,
      },
      {
        title: { zh: '点阵光晕', en: 'Dot grid' },
        desc: {
          zh: '底层点阵常驻，高亮层通过 mask 跟随指针，位置写入 CSS 变量，不触发组件重渲染。',
          en: 'A static dot grid plus a highlighted layer masked around the pointer, driven by CSS variables.',
        },
        demo: () => (
          <BackgroundPreview label="DotGridBackground">
            <DotGridBackground />
          </BackgroundPreview>
        ),
        code: `<DotGridBackground size={26} radius={240} />`,
      },
      {
        title: { zh: '网格光束', en: 'Grid beams' },
        desc: {
          zh: '细网格叠加两条斜向扫光，纯 CSS；适合数据产品、工程感页面。',
          en: 'A fine grid with two diagonal light beams, all CSS — good for engineering and data products.',
        },
        demo: () => (
          <BackgroundPreview label="GridBeamsBackground">
            <GridBeamsBackground />
          </BackgroundPreview>
        ),
        code: `<GridBeamsBackground cell={48} speed={14} />`,
      },
      {
        title: { zh: '粒子星网', en: 'Particle field' },
        desc: {
          zh: 'canvas 粒子漂移 + 近距连线；离屏或页面隐藏时暂停，减弱动效时只画静态一帧。',
          en: 'Canvas particles with proximity links; pauses off-screen or when hidden, and draws one static frame with reduced motion.',
        },
        demo: () => (
          <BackgroundPreview label="ParticleField">
            <ParticleField />
          </BackgroundPreview>
        ),
        code: `<ParticleField count={60} linkDistance={120} speed={0.32} />`,
      },
    ],
    props: [
      {
        name: 'ShinyText.speed',
        type: 'number',
        default: '3',
        desc: { zh: '扫光周期（秒）', en: 'Shimmer cycle in seconds' },
      },
      {
        name: 'ShinyText.animated',
        type: 'boolean',
        default: 'true',
        desc: { zh: '关闭动画，只保留静态文字', en: 'Disable animation and keep static text' },
      },
      {
        name: 'GradientText.gradient',
        type: 'string',
        desc: { zh: '自定义 CSS 渐变', en: 'Custom CSS gradient' },
      },
      {
        name: 'Marquee.content',
        type: '() => JSX.Element',
        desc: { zh: '内容工厂，会被渲染两份', en: 'Content factory rendered twice' },
      },
      {
        name: 'Marquee.duration',
        type: 'number',
        default: '18',
        desc: { zh: '滚动一圈的时长（秒）', en: 'Seconds per loop' },
      },
      {
        name: 'Marquee.reverse',
        type: 'boolean',
        default: 'false',
        desc: { zh: '反向滚动', en: 'Reverse the direction' },
      },
      {
        name: 'SpotlightCard.radius',
        type: 'number',
        default: '220',
        desc: { zh: '光斑半径（px）', en: 'Spotlight radius in px' },
      },
      {
        name: 'CountUp.value',
        type: 'number',
        desc: { zh: '目标数值', en: 'Target value' },
      },
      {
        name: 'CountUp.duration',
        type: 'number',
        default: '1200',
        desc: { zh: '动画时长（毫秒）', en: 'Animation duration in ms' },
      },
      {
        name: 'CountUp.decimals',
        type: 'number',
        default: '0',
        desc: { zh: '小数位', en: 'Fraction digits' },
      },
      {
        name: 'CountUp.inView',
        type: 'boolean',
        default: 'true',
        desc: { zh: '进入视口后再播放', en: 'Play only when scrolled into view' },
      },
      {
        name: 'Typewriter.words',
        type: 'string[]',
        desc: { zh: '轮播的词组', en: 'Words to cycle through' },
      },
      {
        name: 'Typewriter.pause',
        type: 'number',
        default: '1400',
        desc: { zh: '打完一个词的停留时间（毫秒）', en: 'Pause after a word is complete' },
      },
      {
        name: 'Background.fixed',
        type: 'boolean',
        default: 'false',
        desc: { zh: '固定到视口，缺省铺满定位父元素', en: 'Pin to the viewport instead of the positioned parent' },
      },
      {
        name: 'Background.opacity',
        type: 'number',
        default: '1',
        desc: { zh: '整体不透明度', en: 'Overall opacity' },
      },
      {
        name: 'AuroraBackground.speed',
        type: 'number',
        default: '20',
        desc: { zh: '光斑漂移周期（秒）', en: 'Blob drift duration in seconds' },
      },
      {
        name: 'AuroraBackground.blur',
        type: 'number',
        default: '70',
        desc: { zh: '光斑模糊半径（px）', en: 'Blob blur radius in px' },
      },
      {
        name: 'DotGridBackground.radius',
        type: 'number',
        default: '240',
        desc: { zh: '光晕半径（px）', en: 'Highlight radius in px' },
      },
      {
        name: 'GridBeamsBackground.cell',
        type: 'number',
        default: '48',
        desc: { zh: '网格步长（px）', en: 'Grid cell size in px' },
      },
      {
        name: 'ParticleField.count',
        type: 'number',
        default: '自适应',
        desc: { zh: '粒子数量', en: 'Particle count' },
      },
      {
        name: 'ParticleField.linkDistance',
        type: 'number',
        default: '120',
        desc: { zh: '连线距离（px）', en: 'Link distance in px' },
      },
      {
        name: 'Lottie.data',
        type: 'object',
        desc: { zh: 'Lottie JSON 对象（与 src 二选一）', en: 'Lottie JSON object (or use src)' },
      },
      {
        name: 'Lottie.src',
        type: 'string',
        desc: { zh: '动画 JSON 的 URL', en: 'URL of the animation JSON' },
      },
      {
        name: 'Lottie.loop',
        type: 'boolean | number',
        default: 'true',
        desc: { zh: '循环播放或循环次数', en: 'Loop forever or a fixed number of times' },
      },
      {
        name: 'Lottie.speed',
        type: 'number',
        default: '1',
        desc: { zh: '播放速度', en: 'Playback speed' },
      },
      {
        name: 'Lottie.respectReducedMotion',
        type: 'boolean',
        default: 'true',
        desc: { zh: '减弱动效时停在首帧', en: 'Stop on the first frame with reduced motion' },
      },
    ],
  },
  {
    id: 'border-beam',
    group: 'bits',
    name: { zh: '边框流光', en: 'BorderBeam' },
    desc: {
      zh: '一条流光沿圆角边框循环旋转，适合强调卡片、按钮或 hero 区块；颜色、跨度、时长与边框厚度均可调，减弱动效时静止。',
      en: 'A light beam rotates along the rounded border — great for highlighting cards, buttons or hero blocks. Color, span, duration and border width are configurable; static with reduced motion.',
    },
    demo: () => <BorderBeamDemo />,
    code: `import { BorderBeam } from 'ew-solid-bits'

<BorderBeam size={120} duration={6} color="var(--ew-accent)">
  <div class="panel">BorderBeam</div>
</BorderBeam>`,
    props: [
      {
        name: 'color',
        type: 'string',
        default: 'var(--ew-accent)',
        desc: { zh: '流光颜色，可传任意 CSS 颜色', en: 'Beam color, any CSS color' },
      },
      {
        name: 'size',
        type: 'number',
        default: '120',
        desc: { zh: '光束跨度（角度）', en: 'Beam span in degrees' },
      },
      {
        name: 'duration',
        type: 'number',
        default: '6',
        desc: { zh: '旋转一圈的时长（秒）', en: 'Seconds per revolution' },
      },
      {
        name: 'width',
        type: 'number',
        default: '1',
        desc: { zh: '边框厚度（px）', en: 'Border width in px' },
      },
      {
        name: 'radius',
        type: 'number',
        default: '12',
        desc: { zh: '圆角（px）', en: 'Corner radius in px' },
      },
      {
        name: 'active',
        type: 'boolean',
        default: 'true',
        desc: { zh: '关闭流光，只保留内容', en: 'Turn the beam off and keep the content' },
      },
      {
        name: 'class',
        type: 'string',
        desc: { zh: '附加类名', en: 'Extra class name' },
      },
    ],
  },
]
