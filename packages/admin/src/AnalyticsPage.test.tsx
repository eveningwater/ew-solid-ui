import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { AnalyticsPage } from './AnalyticsPage'

describe('AnalyticsPage', () => {
  it('渲染标题与图表卡片', () => {
    const { getByText } = render(() => (
      <AnalyticsPage
        title="数据分析"
        charts={[
          {
            key: 'trend',
            title: '访问趋势',
            subtitle: '最近 7 天',
            categories: ['周一', '周二'],
            series: [{ name: '访问量', data: [1, 2] }],
          },
        ]}
      />
    ))

    expect(getByText('数据分析')).toBeTruthy()
    expect(getByText('访问趋势')).toBeTruthy()
    expect(getByText('最近 7 天')).toBeTruthy()
  })
})
