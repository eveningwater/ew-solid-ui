import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { Link, Paragraph, Text, Title, Typography } from './Typography'

describe('Typography', () => {
  it('Text 渲染文本内容并支持装饰属性', () => {
    const { getByText } = render(() => (
      <Text strong italic underline>
        一段正文
      </Text>
    ))
    const node = getByText('一段正文')
    expect(node.tagName).toBe('SPAN')
  })

  it('Title 按 level 渲染对应标题标签', () => {
    const { getByRole } = render(() => <Title level={3}>章节标题</Title>)
    const heading = getByRole('heading', { level: 3 })
    expect(heading.textContent).toBe('章节标题')
  })

  it('Paragraph 渲染为 p 标签', () => {
    const { container } = render(() => <Paragraph>段落内容</Paragraph>)
    const p = container.querySelector('p')
    expect(p?.textContent).toContain('段落内容')
  })

  it('Link 有 href 时渲染为链接并可点击', () => {
    const onClick = vi.fn()
    const { getByText } = render(() => (
      <Link href="/docs" onClick={onClick}>
        查看文档
      </Link>
    ))
    const anchor = getByText('查看文档').closest('a') as HTMLAnchorElement
    expect(anchor).toBeTruthy()
    expect(anchor.getAttribute('href')).toBe('/docs')
    fireEvent.click(anchor)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('copyable 时渲染复制按钮，点击后提示已复制', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const { getByRole } = render(() => <Text copyable>复制这段文字</Text>)
    fireEvent.click(getByRole('button', { name: '复制文本' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('复制这段文字'))
    await waitFor(() => expect(getByRole('button', { name: '已复制' })).toBeTruthy())
  })

  it('命名空间方式导出 Text / Title / Paragraph / Link', () => {
    expect(Typography.Text).toBe(Text)
    expect(Typography.Title).toBe(Title)
    expect(Typography.Paragraph).toBe(Paragraph)
    expect(Typography.Link).toBe(Link)
  })
})
