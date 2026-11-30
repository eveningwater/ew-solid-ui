import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Timeline, type TimelineItem } from './Timeline'

const items: TimelineItem[] = [
  { key: '1', time: '09:20', title: '提交审核', content: '等待评审', color: 'primary' },
  { key: '2', time: '11:05', title: '审核通过', content: '进入发布队列', color: 'success' },
  { key: '3', time: '18:00', title: '发布上线' },
]

describe('Timeline', () => {
  it('按顺序渲染每条记录的时间、标题与内容', () => {
    const { container, getByText } = render(() => <Timeline items={items} />)

    expect(container.querySelectorAll('li')).toHaveLength(3)
    getByText('09:20')
    getByText('提交审核')
    getByText('等待评审')
    getByText('发布上线')
  })

  it('缺少 time / content 时只渲染已有字段', () => {
    const { container } = render(() => <Timeline items={[{ title: '只有标题' }]} />)

    const li = container.querySelector('li')
    expect(li?.textContent).toBe('只有标题')
  })

  it('支持自定义图标', () => {
    const { getByText } = render(() => (
      <Timeline
        items={[{ time: '09:00', title: '站会', icon: <span>dot-icon</span> }]}
      />
    ))

    getByText('dot-icon')
    getByText('站会')
  })
})
