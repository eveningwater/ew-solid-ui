/**
 * 内置 Lottie 预设：全部手写 JSON，无第三方素材依赖。
 * 颜色与 ew-solid-ui 默认主题一致，可直接用于登录页、空状态或看板装饰。
 *
 * 注意：lottie-web 插值时一定会读取关键帧的 i / o 缓动，缺失会抛错并导致整层空白，
 * 所以除末帧外一律用 kf() 生成关键帧。
 */

type Color = [number, number, number, number]

const TEAL: Color = [0.176, 0.561, 0.451, 1]
const GREEN: Color = [0.42, 0.65, 0.58, 1]
const AMBER: Color = [0.79, 0.54, 0.18, 1]

const TOTAL = 240

/** 标准缓入缓出：cubic-bezier(0.4, 0, 0.6, 1) */
const EASE = { i: { x: 0.6, y: 1 }, o: { x: 0.4, y: 0 } }

const staticKey = (value: unknown) => ({ a: 0, k: value })

/** 补间关键帧（必须带 i / o） */
const kf = (t: number, s: number[]) => ({ t, s, i: EASE.i, o: EASE.o })

/** 末帧只取 s，不参与插值 */
const lastKf = (t: number, s: number[]) => ({ t, s })

const transform = (position: number[], extra: Record<string, unknown> = {}) => ({
  o: staticKey(100),
  r: staticKey(0),
  p: staticKey(position),
  a: staticKey([0, 0, 0]),
  s: staticKey([100, 100, 100]),
  ...extra,
})

const groupTransform = (extra: Record<string, unknown> = {}) => ({
  ty: 'tr',
  p: staticKey([0, 0]),
  a: staticKey([0, 0]),
  s: staticKey([100, 100]),
  r: staticKey(0),
  o: staticKey(100),
  nm: 'transform',
  ...extra,
})

/** 圆形形状组：position 为相对图层原点的偏移 */
const dot = (size: number, position: number[], color: Color, opacity = 100) => ({
  ty: 'gr',
  nm: 'dot',
  it: [
    { ty: 'el', p: staticKey(position), s: staticKey([size, size]), nm: 'ellipse' },
    { ty: 'fl', c: staticKey(color), o: staticKey(opacity), r: 1, nm: 'fill' },
    groupTransform(),
  ],
})

/** 描边圆环 */
const ring = (size: number, color: Color, width = 2) => ({
  ty: 'gr',
  nm: 'ring',
  it: [
    { ty: 'el', p: staticKey([0, 0]), s: staticKey([size, size]), nm: 'ellipse' },
    {
      ty: 'st',
      c: staticKey(color),
      o: staticKey(100),
      w: staticKey(width),
      lc: 2,
      lj: 2,
      nm: 'stroke',
    },
    groupTransform(),
  ],
})

const layer = (
  ind: number,
  name: string,
  shapes: unknown[],
  ks: Record<string, unknown>,
  opacity = 100,
) => ({
  ddd: 0,
  ind,
  ty: 4,
  nm: name,
  sr: 1,
  ks: { ...ks, o: staticKey(opacity) },
  ao: 0,
  shapes,
  ip: 0,
  op: TOTAL,
  st: 0,
  bm: 0,
})

/** 旋转一圈：0 → 360 */
const spin = () => ({
  a: 1,
  k: [kf(0, [0]), kf(TOTAL / 2, [180]), lastKf(TOTAL, [360])],
})

/** 反向旋转：0 → -360 */
const spinReverse = () => ({
  a: 1,
  k: [kf(0, [0]), kf(TOTAL / 2, [-180]), lastKf(TOTAL, [-360])],
})

/** 轨道动画：两圈描边反向旋转，两个光点绕轨道运行，中心点呼吸 */
export const lottieOrbit = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: TOTAL,
  w: 240,
  h: 240,
  nm: 'ew-lottie-orbit',
  ddd: 0,
  assets: [],
  layers: [
    layer(1, 'outer-ring', [ring(168, TEAL, 1.5)], {
      ...transform([120, 120, 0]),
      r: spin(),
    }),
    layer(2, 'inner-ring', [ring(112, AMBER, 1.5)], {
      ...transform([120, 120, 0]),
      r: spinReverse(),
    }),
    layer(3, 'orbit-dot-a', [dot(12, [84, 0], TEAL)], {
      ...transform([120, 120, 0]),
      r: spin(),
    }),
    layer(4, 'orbit-dot-b', [dot(8, [56, 0], AMBER, 85)], {
      ...transform([120, 120, 0]),
      r: spinReverse(),
    }),
    layer(5, 'core', [dot(26, [0, 0], GREEN, 30)], {
      ...transform([120, 120, 0]),
      s: { a: 1, k: [kf(0, [80, 80, 100]), kf(120, [120, 120, 100]), lastKf(240, [80, 80, 100])] },
    }),
    layer(6, 'core-dot', [dot(9, [0, 0], TEAL)], transform([120, 120, 0])),
  ],
}

/** 气泡动画：多个半透明圆自下而上漂浮，错峰出现 */
const bubble = (
  ind: number,
  x: number,
  size: number,
  color: Color,
  delay: number,
  peak: number,
) => {
  const startY = 258
  const endY = 74

  const position: unknown[] = [kf(0, [x, startY, 0])]
  if (delay > 0) position.push(kf(delay, [x, startY, 0]))
  position.push(
    kf(delay + 150, [x + 10, endY, 0]),
    lastKf(TOTAL, [x + 16, endY - 52, 0]),
  )

  const opacity: unknown[] = [kf(0, [0])]
  if (delay > 0) opacity.push(kf(delay, [0]))
  opacity.push(kf(delay + 26, [peak]), kf(198, [peak]), lastKf(TOTAL, [0]))

  return layer(
    ind,
    `bubble-${ind}`,
    [dot(size, [0, 0], color)],
    {
      ...transform([x, startY, 0]),
      p: { a: 1, k: position },
      o: { a: 1, k: opacity },
    },
  )
}

export const lottieBubbles = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: TOTAL,
  w: 240,
  h: 240,
  nm: 'ew-lottie-bubbles',
  ddd: 0,
  assets: [],
  layers: [
    bubble(1, 46, 34, TEAL, 0, 34),
    bubble(2, 112, 20, GREEN, 36, 52),
    bubble(3, 178, 46, AMBER, 72, 26),
    bubble(4, 80, 14, AMBER, 108, 62),
    bubble(5, 148, 26, TEAL, 150, 44),
  ],
}

/** 均衡器动画：五根圆角柱以底部为轴心伸缩 */
const bar = (
  ind: number,
  x: number,
  color: Color,
  low: number,
  high: number,
  offset: number,
) => {
  const scale = {
    a: 1,
    k: [
      kf(0, [100, low, 100]),
      kf(28 + offset, [100, high, 100]),
      kf(66 + offset, [100, low, 100]),
      kf(104 + offset, [100, high, 100]),
      kf(142 + offset, [100, low, 100]),
      kf(186, [100, high, 100]),
      lastKf(TOTAL, [100, low, 100]),
    ],
  }

  return layer(
    ind,
    `bar-${ind}`,
    [
      {
        ty: 'gr',
        nm: 'bar',
        it: [
          {
            ty: 'rc',
            p: staticKey([0, 0]),
            s: staticKey([18, 96]),
            r: staticKey(9),
            nm: 'rect',
          },
          { ty: 'fl', c: staticKey(color), o: staticKey(100), r: 1, nm: 'fill' },
          groupTransform(),
        ],
      },
    ],
    {
      ...transform([x, 128, 0]),
      // 轴心落在柱子底边，缩放时向上生长
      a: staticKey([0, 48, 0]),
      s: scale,
    },
  )
}

export const lottieEqualizer = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: TOTAL,
  w: 240,
  h: 160,
  nm: 'ew-lottie-equalizer',
  ddd: 0,
  assets: [],
  layers: [
    bar(1, 48, TEAL, 26, 100, 0),
    bar(2, 84, GREEN, 62, 100, 18),
    bar(3, 120, TEAL, 18, 88, 36),
    bar(4, 156, AMBER, 54, 100, 8),
    bar(5, 192, TEAL, 32, 96, 26),
  ],
}

/* ---------------- 文字描边插画 ---------------- */

const WORD_OP = 180

/** 描边进度：delay 帧后开始，duration 帧画完并保持 */
const drawEnd = (delay: number, duration: number) => {
  const keys: unknown[] = [kf(0, [0])]
  if (delay > 0) keys.push(kf(delay, [0]))
  keys.push(kf(delay + duration, [100]), lastKf(WORD_OP, [100]))
  return { a: 1, k: keys }
}

/** 描边路径：points 为折线顶点，按 trim 进度逐步画出 */
const strokePath = (
  points: number[][],
  color: Color,
  end: ReturnType<typeof drawEnd>,
  width = 3,
) => ({
  ty: 'gr',
  nm: 'path',
  it: [
    {
      ty: 'sh',
      // 路径必须包成 { a, k: { i, o, v, c } }，lottie-web 的 checkShapes 会直接读 ks.k.i
      ks: {
        a: 0,
        k: {
          i: points.map(() => [0, 0]),
          o: points.map(() => [0, 0]),
          v: points,
          c: false,
        },
      },
      nm: 'path',
    },
    { ty: 'tm', s: staticKey(0), e: end, o: staticKey(0), m: 1, nm: 'trim' },
    {
      ty: 'st',
      c: staticKey(color),
      o: staticKey(100),
      w: staticKey(width),
      lc: 2,
      lj: 2,
      d: [
        { n: 'd', nm: 'dash', v: staticKey(7) },
        { n: 'g', nm: 'gap', v: staticKey(5) },
        { n: 'o', nm: 'offset', v: staticKey(0) },
      ],
      nm: 'stroke',
    },
    groupTransform(),
  ],
})

/** 整层淡入淡出：画完后停留，结尾淡出后重新描边 */
const wordFade = {
  a: 1,
  k: [kf(0, [0]), kf(10, [100]), kf(140, [100]), kf(168, [0]), lastKf(WORD_OP, [0])],
}

const wordLayer = (ind: number, name: string, shapes: unknown[]) => ({
  ddd: 0,
  ind,
  ty: 4,
  nm: name,
  sr: 1,
  ks: {
    o: wordFade,
    r: staticKey(0),
    p: staticKey([0, 0, 0]),
    a: staticKey([0, 0, 0]),
    s: staticKey([100, 100, 100]),
  },
  ao: 0,
  shapes,
  ip: 0,
  op: WORD_OP,
  st: 0,
  bm: 0,
})

/** 品牌文字描边插画：E / W 两枚字母按虚线逐段画出，下方横线收尾 */
export const lottieWordmark = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: WORD_OP,
  w: 240,
  h: 160,
  nm: 'ew-lottie-wordmark',
  ddd: 0,
  assets: [],
  layers: [
    wordLayer(1, 'letter-e', [
      strokePath(
        [
          [78, 112],
          [22, 112],
          [22, 26],
          [78, 26],
        ],
        TEAL,
        drawEnd(0, 50),
      ),
      strokePath(
        [
          [22, 70],
          [64, 70],
        ],
        TEAL,
        drawEnd(14, 26),
        2.5,
      ),
    ]),
    wordLayer(2, 'letter-w', [
      strokePath(
        [
          [106, 26],
          [128, 112],
          [152, 62],
          [176, 112],
          [198, 26],
        ],
        AMBER,
        drawEnd(16, 66),
      ),
    ]),
    wordLayer(3, 'underline', [
      strokePath(
        [
          [22, 138],
          [198, 138],
        ],
        GREEN,
        drawEnd(68, 46),
        2,
      ),
    ]),
  ],
}
