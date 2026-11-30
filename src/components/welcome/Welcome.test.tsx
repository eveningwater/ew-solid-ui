import { render } from '@solidjs/testing-library'
import { Welcome } from './Welcome'

describe('Welcome', () => {
  it('未传参时渲染默认标题与描述', () => {
    const { getByText } = render(() => <Welcome />)
    expect(getByText('你好，我是 AI 助手')).toBeTruthy()
    expect(
      getByText('可以帮你写作、总结、翻译和解答问题，试试下面的提示词。'),
    ).toBeTruthy()
  })

  it('自定义标题与描述覆盖默认值', () => {
    const { getByText, queryByText } = render(() => (
      <Welcome title="欢迎回来" description="继续上次的对话" />
    ))

    expect(getByText('欢迎回来')).toBeTruthy()
    expect(getByText('继续上次的对话')).toBeTruthy()
    expect(queryByText('你好，我是 AI 助手')).toBeNull()
  })

  it('渲染自定义图标与扩展区', () => {
    const { getByText } = render(() => (
      <Welcome icon={<span>LOGO</span>} extra={<button type="button">开始</button>} />
    ))

    expect(getByText('LOGO')).toBeTruthy()
    expect(getByText('开始')).toBeTruthy()
  })
})
