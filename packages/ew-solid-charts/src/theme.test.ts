import { mixColor, readChartTheme } from './theme'

describe('mixColor', () => {
  it('ratio 为 0 / 1 时分别返回起点与终点颜色', () => {
    expect(mixColor('#9a5b33', '#26221e', 0)).toBe('#9a5b33')
    expect(mixColor('#9a5b33', '#26221e', 1)).toBe('#26221e')
  })

  it('按比例线性混合两个 6 位十六进制颜色', () => {
    expect(mixColor('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixColor('#ffffff', '#000000', 0.25)).toBe('#bfbfbf')
    expect(mixColor('#ff0000', '#0000ff', 0.5)).toBe('#800080')
  })

  it('支持 3 位简写十六进制', () => {
    expect(mixColor('#fff', '#000', 0.5)).toBe('#808080')
    expect(mixColor('#f00', '#00f', 0.5)).toBe('#800080')
  })

  it('结果始终补齐为 6 位小写十六进制', () => {
    const mixed = mixColor('#0a0a0a', '#101010', 0.5)
    expect(mixed).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('任一颜色不是十六进制时原样返回起点色', () => {
    expect(mixColor('rgb(0, 0, 0)', '#ffffff', 0.5)).toBe('rgb(0, 0, 0)')
    expect(mixColor('#000000', 'var(--ew-ink)', 0.5)).toBe('#000000')
    expect(mixColor('', '', 0.5)).toBe('')
  })
})

describe('readChartTheme', () => {
  it('没有宿主元素时回退到默认纸韵主题', () => {
    const theme = readChartTheme(null)
    expect(theme.palette).toHaveLength(6)
    expect(theme.palette[0]).toBe('#9a5b33')
    expect(theme.palette[1]).toBe('#2f7d5c')
    expect(theme.palette[2]).toBe('#a9761d')
    expect(theme.palette[3]).toBe('#b3382c')
    expect(theme.text).toBe('#26221e')
    expect(theme.textSoft).toBe('#837a70')
    expect(theme.line).toBe('#e7e1d6')
    expect(theme.panel).toBe('#fffdf8')
    expect(theme.fontFamily).toBe('system-ui, -apple-system, sans-serif')
    expect(theme.dark).toBe(false)
  })

  it('后两个调色板颜色使用回退主题自带的混合色', () => {
    const theme = readChartTheme(null)
    expect(theme.palette[4]).toBe('#6b7fd7')
    expect(theme.palette[5]).toBe('#8b6fa8')
  })

  it('宿主元素上读不到令牌时同样回退到默认主题', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const theme = readChartTheme(host)
    host.remove()

    expect(theme.palette).toHaveLength(6)
    expect(theme.text).toBe('#26221e')
    expect(theme.panel).toBe('#fffdf8')
    expect(theme.dark).toBe(false)
  })

  it('从宿主元素读取 --ew-* 令牌生成配色，并派生混合色', () => {
    const host = document.createElement('div')
    host.style.setProperty('--ew-accent', '#336699')
    host.style.setProperty('--ew-ink', '#101010')
    host.style.setProperty('--ew-paper', '#fafafa')
    host.style.setProperty('--ew-ok', '#008800')
    host.style.setProperty('--ew-warn', '#cc8800')
    host.style.setProperty('--ew-danger', '#cc0000')
    host.style.setProperty('--ew-muted', '#888888')
    host.style.setProperty('--ew-line', '#dddddd')
    host.style.setProperty('--ew-card', '#ffffff')
    host.style.setProperty('--ew-font-sans', 'Inter, sans-serif')
    document.body.appendChild(host)

    const theme = readChartTheme(host)
    host.remove()

    expect(theme.palette).toEqual([
      '#336699',
      '#008800',
      '#cc8800',
      '#cc0000',
      mixColor('#336699', '#101010', 0.4),
      mixColor('#336699', '#fafafa', 0.45),
    ])
    expect(theme.text).toBe('#101010')
    expect(theme.textSoft).toBe('#888888')
    expect(theme.line).toBe('#dddddd')
    expect(theme.panel).toBe('#ffffff')
    expect(theme.fontFamily).toBe('Inter, sans-serif')
    expect(theme.dark).toBe(false)
  })

  it('祖先带 data-ew-dark 时 dark 为 true', () => {
    const wrapper = document.createElement('div')
    wrapper.setAttribute('data-ew-dark', '')
    const host = document.createElement('div')
    wrapper.appendChild(host)
    document.body.appendChild(wrapper)

    const theme = readChartTheme(host)
    wrapper.remove()

    expect(theme.dark).toBe(true)
  })
})
