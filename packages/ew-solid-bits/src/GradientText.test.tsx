import { render } from '@solidjs/testing-library'
import { GradientText } from './GradientText'

describe('GradientText', () => {
  it('渲染文字内容与基础类名', () => {
    const { getByText } = render(() => <GradientText>渐变文字</GradientText>)
    const element = getByText('渐变文字')
    expect(element.classList.contains('ew-gradient-text')).toBe(true)
  })

  it('默认渐变使用 135deg 与主题令牌', () => {
    const { getByText } = render(() => <GradientText>默认角度</GradientText>)
    const background = getByText('默认角度').style.getPropertyValue('background')
    expect(background).toContain('linear-gradient(135deg')
    expect(background).toContain('var(--ew-accent)')
    expect(background).toContain('var(--ew-ok)')
  })

  it('angle 覆盖默认方向', () => {
    const { getByText } = render(() => <GradientText angle={45}>四十五度</GradientText>)
    const background = getByText('四十五度').style.getPropertyValue('background')
    expect(background).toContain('linear-gradient(45deg')
  })

  it('gradient 优先于 angle，完全覆盖背景', () => {
    const { getByText } = render(() => (
      <GradientText angle={45} gradient="linear-gradient(90deg, #000, #fff)">
        自定义渐变
      </GradientText>
    ))
    expect(getByText('自定义渐变').style.getPropertyValue('background')).toBe(
      'linear-gradient(90deg, #000, #fff)',
    )
  })

  it('合并外部 class', () => {
    const { getByText } = render(() => <GradientText class="title">带类名</GradientText>)
    expect(getByText('带类名').classList.contains('title')).toBe(true)
  })
})
