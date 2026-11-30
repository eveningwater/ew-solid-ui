import { fireEvent, render } from '@solidjs/testing-library'
import { ChipGroup } from './ChipGroup'

const options = [
  { value: 'poem', label: '诗词', count: 12 },
  { value: 'lyric', label: '歌词' },
  { value: 'quote', label: '语录', disabled: true },
]

describe('ChipGroup', () => {
  it('渲染全部选项、计数与禁用态', () => {
    const { getAllByRole, getByText } = render(() => (
      <ChipGroup options={options} value="poem" onChange={() => {}} />
    ))
    expect(getByText('诗词')).toBeTruthy()
    expect(getByText('12')).toBeTruthy()
    const tabs = getAllByRole('tab')
    expect(tabs).toHaveLength(3)
    expect((tabs[2] as HTMLButtonElement).disabled).toBe(true)
  })

  it('选中的选项 aria-selected 为 true', () => {
    const { getAllByRole } = render(() => (
      <ChipGroup options={options} value="lyric" onChange={() => {}} />
    ))
    const tabs = getAllByRole('tab')
    expect(tabs[0].getAttribute('aria-selected')).toBe('false')
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
  })

  it('点击未选中项触发 onChange，点击禁用项不触发', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(() => (
      <ChipGroup options={options} value="poem" onChange={onChange} />
    ))
    const tabs = getAllByRole('tab')
    fireEvent.click(tabs[1])
    expect(onChange).toHaveBeenCalledWith('lyric')

    fireEvent.click(tabs[2])
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('allowEmpty 时点击已选中项回调空值', () => {
    const onChange = vi.fn()
    const { getAllByRole } = render(() => (
      <ChipGroup options={options} value="poem" onChange={onChange} allowEmpty />
    ))
    fireEvent.click(getAllByRole('tab')[0])
    expect(onChange).toHaveBeenCalledWith('')
  })
})
