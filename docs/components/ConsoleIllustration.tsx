/**
 * 官网首页虚线描边插画：控制台窗口 + 组件卡片 + 折线图。
 * 纯 SVG + CSS 动画，描边颜色走 --ew-* 令牌，跟随 5 套主题切换。
 */
export function ConsoleIllustration() {
  return (
    <svg class="doc-illu" viewBox="0 0 960 260" aria-hidden="true">
      <g class="doc-illu__accent">
        <rect x="346" y="26" width="268" height="168" rx="14" />
        <line x1="346" y1="64" x2="614" y2="64" />
        <circle cx="366" cy="45" r="3.5" />
        <circle cx="380" cy="45" r="3.5" />
        <circle cx="394" cy="45" r="3.5" />

        <rect x="372" y="138" width="22" height="40" rx="6" />
        <rect x="404" y="120" width="22" height="58" rx="6" />
        <rect x="436" y="144" width="22" height="34" rx="6" />
        <rect x="468" y="106" width="22" height="72" rx="6" />

        <line x1="512" y1="112" x2="592" y2="112" />
        <line x1="512" y1="130" x2="564" y2="130" />
        <line x1="512" y1="148" x2="578" y2="148" />
        <rect x="512" y="162" width="76" height="20" rx="6" />
      </g>

      <g class="doc-illu__ok">
        <rect x="56" y="50" width="140" height="46" rx="12" />
        <line x1="76" y1="73" x2="148" y2="73" />
        <rect x="36" y="116" width="176" height="46" rx="12" />
        <line x1="56" y1="139" x2="176" y2="139" />
        <rect x="76" y="182" width="120" height="46" rx="12" />
        <line x1="96" y1="205" x2="166" y2="205" />
      </g>

      <g class="doc-illu__warn">
        <polyline points="692,186 728,146 764,164 800,108 836,136 878,82" />
        <circle cx="728" cy="146" r="3" />
        <circle cx="800" cy="108" r="3" />
        <circle cx="878" cy="82" r="3" />
      </g>

      <g class="doc-illu__muted">
        <line x1="676" y1="204" x2="676" y2="74" />
        <line x1="676" y1="204" x2="904" y2="204" />
        <circle cx="872" cy="44" r="20" />
        <line x1="292" y1="26" x2="304" y2="26" />
        <line x1="298" y1="20" x2="298" y2="32" />
        <circle cx="322" cy="208" r="3" />
        <circle cx="640" cy="214" r="3" />
        <line x1="56" y1="240" x2="904" y2="240" />
      </g>
    </svg>
  )
}
