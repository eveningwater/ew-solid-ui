import { fireEvent, render } from '@solidjs/testing-library'
import { Tag } from './Tag'

describe('Tag', () => {
  it('渲染标签内容', () => {
    const { getByText } = render(() => <Tag tone="success">已完成</Tag>)
    expect(getByText('已完成')).toBeTruthy()
  })

  it('closable 时点击关闭移除标签并回调 onClose', () => {
    const onClose = vi.fn()
    const { getByRole, queryByText } = render(() => (
      <Tag closable onClose={onClose}>
        可关闭
      </Tag>
    ))
    fireEvent.click(getByRole('button', { name: '移除标签' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(queryByText('可关闭')).toBeNull()
  })

  it('checkable 时点击切换选中状态并回调 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Tag checkable checked={false} onChange={onChange}>
        可选标签
      </Tag>
    ))
    const tag = getByRole('checkbox')
    expect(tag.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(tag)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('checkable 时支持 Enter / 空格键切换', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Tag checkable checked onChange={onChange}>
        可选标签
      </Tag>
    ))
    const tag = getByRole('checkbox')
    expect(tag.getAttribute('aria-checked')).toBe('true')
    fireEvent.keyDown(tag, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(false)
    fireEvent.keyDown(tag, { key: ' ' })
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('预设色与自定义色写入 --ew-tag-color，并支持三种变体', () => {
    const { container } = render(() => (
      <div>
        <Tag color="blue" variant="solid">
          blue
        </Tag>
        <Tag color="#f50" variant="outlined">
          custom
        </Tag>
      </div>
    ))
    const [preset, custom] = [...container.querySelectorAll('.ew-tag')] as HTMLElement[]
    expect(preset.style.getPropertyValue('--ew-tag-color')).toBe('#1677ff')
    expect(preset.classList.contains('ew-tag--colored')).toBe(true)
    expect(preset.classList.contains('ew-tag--solid')).toBe(true)
    expect(custom.style.getPropertyValue('--ew-tag-color')).toBe('#f50')
    expect(custom.classList.contains('ew-tag--outlined')).toBe(true)
  })

  it('icon 与 href 时渲染为带图标的链接', () => {
    const { container } = render(() => (
      <Tag href="https://example.com" target="_blank" icon={<span data-icon>#</span>}>
        Link
      </Tag>
    ))
    const root = container.querySelector('.ew-tag') as HTMLAnchorElement
    expect(root.tagName).toBe('A')
    expect(root.getAttribute('href')).toBe('https://example.com')
    expect(root.target).toBe('_blank')
    expect(root.querySelector('.ew-tag__icon')?.textContent).toBe('#')
  })

  it('disabled 时移除 href 并标记 aria-disabled', () => {
    const onClick = vi.fn()
    const { container } = render(() => (
      <Tag href="https://example.com" disabled onClick={onClick}>
        Disabled
      </Tag>
    ))
    const root = container.querySelector('.ew-tag') as HTMLElement
    expect(root.getAttribute('href')).toBeNull()
    expect(root.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(root)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('closable 对象可自定义关闭图标与 aria 文案', () => {
    const { getByRole } = render(() => (
      <Tag closable={{ closeIcon: <span>×</span>, 'aria-label': '关闭标记' }}>Tag</Tag>
    ))
    const close = getByRole('button', { name: '关闭标记' })
    expect(close.textContent).toBe('×')
  })

  it('onClose 调用 preventDefault 时阻止关闭', () => {
    const { getByRole, queryByText } = render(() => (
      <Tag closable onClose={event => event.preventDefault()}>
        保留
      </Tag>
    ))
    fireEvent.click(getByRole('button', { name: '移除标签' }))
    expect(queryByText('保留')).toBeTruthy()
  })

  it('closeIcon={false} 时不渲染关闭按钮', () => {
    const { queryByRole } = render(() => (
      <Tag closable closeIcon={false}>
        无关闭
      </Tag>
    ))
    expect(queryByRole('button')).toBeNull()
  })

  it('classNames / styles 作用于语义插槽', () => {
    const { container } = render(() => (
      <Tag
        classNames={{ root: 'root-x', content: 'content-x' }}
        styles={{ content: { color: 'red' } }}
      >
        语义
      </Tag>
    ))
    expect(container.querySelector('.root-x')).toBeTruthy()
    const content = container.querySelector('.content-x') as HTMLElement
    expect(content.style.color).toBe('red')
  })

  it('Tag.CheckableTag 点击切换选中状态', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Tag.CheckableTag checked={false} onChange={onChange}>
        电影
      </Tag.CheckableTag>
    ))
    fireEvent.click(getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('Tag.CheckableTagGroup 单选切换与取消', () => {
    const onChange = vi.fn()
    const { getByText, getByRole } = render(() => (
      <Tag.CheckableTagGroup
        options={['电影', '书籍', '音乐']}
        defaultValue="电影"
        onChange={onChange}
      />
    ))
    expect(getByRole('checkbox', { name: '电影' }).getAttribute('aria-checked')).toBe('true')
    fireEvent.click(getByText('书籍'))
    expect(onChange).toHaveBeenLastCalledWith('书籍')
    expect(getByRole('checkbox', { name: '书籍' }).getAttribute('aria-checked')).toBe('true')
    expect(getByRole('checkbox', { name: '电影' }).getAttribute('aria-checked')).toBe('false')
  })

  it('Tag.CheckableTagGroup 多选累加与移除', () => {
    const onChange = vi.fn()
    const { getByText } = render(() => (
      <Tag.CheckableTagGroup
        multiple
        defaultValue={['movie']}
        options={[
          { value: 'movie', label: '电影' },
          { value: 'book', label: '书籍' },
        ]}
        onChange={onChange}
      />
    ))
    fireEvent.click(getByText('书籍'))
    expect(onChange).toHaveBeenLastCalledWith(['movie', 'book'])
    fireEvent.click(getByText('电影'))
    expect(onChange).toHaveBeenLastCalledWith(['book'])
  })
})
