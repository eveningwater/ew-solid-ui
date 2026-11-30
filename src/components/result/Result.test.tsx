import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Result } from './Result'

describe('Result', () => {
  it('渲染标题与副标题', () => {
    const { getByText } = render(() => (
      <Result status="success" title="提交成功" subTitle="工单已创建，我们会尽快处理。" />
    ))

    getByText('提交成功')
    getByText('工单已创建，我们会尽快处理。')
  })

  it('状态码类状态直接显示状态码', () => {
    const { getByText } = render(() => <Result status="404" title="页面不存在" />)

    getByText('404')
    getByText('页面不存在')
  })

  it('渲染操作区与额外内容', () => {
    const { getByText } = render(() => (
      <Result status="info" title="草稿已生成" extra={<button>查看草稿</button>}>
        <p>icon 优先于 status</p>
      </Result>
    ))

    getByText('查看草稿')
    getByText('icon 优先于 status')
  })

  it('自定义 icon 优先于 status 图标', () => {
    const { getByText, container } = render(() => (
      <Result status="success" icon={<span>custom-icon</span>} title="自定义图标" />
    ))

    getByText('custom-icon')
    expect(container.querySelectorAll('svg')).toHaveLength(0)
  })
})
