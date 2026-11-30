import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { JsonSchemaForm, type JsonSchema } from './JsonSchemaForm'

const scalarSchema: JsonSchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', title: 'Name' },
    age: { type: 'integer', title: 'Age' },
    subscribe: { type: 'boolean', title: 'Subscribe', default: true },
  },
}

describe('JsonSchemaForm', () => {
  it('按 schema 渲染控件并应用默认值', () => {
    const { container, getByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} defaultFormData={{ name: 'Ada' }} />
    ))
    expect(getByText('Name *')).toBeTruthy()
    expect(getByText('Age')).toBeTruthy()
    expect(container.querySelector('input')?.value).toBe('Ada')
    expect(container.querySelector('.ew-checkbox-host')).toBeTruthy()
  })

  it('输入同步数据并回调 onChange', async () => {
    const onChange = vi.fn()
    const { container } = render(() => (
      <JsonSchemaForm schema={scalarSchema} onChange={onChange} />
    ))
    const input = container.querySelector('input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Bob' } })
    await waitFor(() => expect(onChange).toHaveBeenCalled())
    expect(onChange.mock.calls.at(-1)?.[0]).toMatchObject({ name: 'Bob' })
  })

  it('提交时校验必填并回调 onError', async () => {
    const onSubmit = vi.fn()
    const onError = vi.fn()
    const { container, getAllByText, getByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} onSubmit={onSubmit} onError={onError} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(onError).toHaveBeenCalled())
    expect(getByText('发现 1 个问题')).toBeTruthy()
    expect(getAllByText('Name为必填项').length).toBeGreaterThan(0)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('校验通过时提交完整数据', async () => {
    const onSubmit = vi.fn()
    const { container } = render(() => (
      <JsonSchemaForm
        schema={scalarSchema}
        defaultFormData={{ name: 'Ada' }}
        onSubmit={onSubmit}
      />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ name: 'Ada', subscribe: true })
  })

  it('email 格式错误提示', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: { email: { type: 'string', title: 'Email', format: 'email' } },
    }
    const { container, getAllByText } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ email: 'bad' }} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Email必须是合法邮箱地址').length).toBeGreaterThan(0))
  })

  it('对象字段渲染 fieldset 并递归校验', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        address: {
          type: 'object',
          title: 'Address',
          required: ['city'],
          properties: { city: { type: 'string', title: 'City' } },
        },
      },
    }
    const { container, getAllByText } = render(() => <JsonSchemaForm schema={schema} />)
    expect(container.querySelector('legend')?.textContent).toBe('Address')
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('City为必填项').length).toBeGreaterThan(0))
  })

  it('数组支持新增、删除与排序', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        tags: { type: 'array', title: 'Tags', items: { type: 'string' } },
      },
    }
    const { container, getByText } = render(() => <JsonSchemaForm schema={schema} />)
    expect(getByText('暂无数据')).toBeTruthy()

    const add = getByText('新增一项')
    fireEvent.click(add)
    fireEvent.click(getByText('新增一项'))
    await waitFor(() => expect(container.querySelectorAll('.ew-json-form__array-item')).toHaveLength(2))

    const inputs = container.querySelectorAll<HTMLInputElement>('.ew-json-form__array-item input')
    fireEvent.input(inputs[0]!, { target: { value: 'a' } })
    fireEvent.input(inputs[1]!, { target: { value: 'b' } })
    await waitFor(() => expect(inputs[0]!.value).toBe('a'))

    fireEvent.click(container.querySelectorAll('[aria-label="下移"]')[0] as HTMLElement)
    await waitFor(() => {
      const next = container.querySelectorAll<HTMLInputElement>('.ew-json-form__array-item input')
      expect(next[0]!.value).toBe('b')
      expect(next[1]!.value).toBe('a')
    })

    fireEvent.click(container.querySelectorAll('[aria-label="删除"]')[0] as HTMLElement)
    await waitFor(() => expect(container.querySelectorAll('.ew-json-form__array-item')).toHaveLength(1))
  })

  it('uiOrder 控制字段渲染顺序', () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        first: { type: 'string', title: 'First' },
        second: { type: 'string', title: 'Second' },
      },
    }
    const { container } = render(() => (
      <JsonSchemaForm schema={schema} uiOrder={{ '': ['second', 'first'] }} />
    ))
    const text = container.querySelector('.ew-json-form')!.textContent ?? ''
    expect(text.indexOf('Second')).toBeGreaterThanOrEqual(0)
    expect(text.indexOf('Second')).toBeLessThan(text.indexOf('First'))
  })

  it('uiSchema 可覆盖标题、占位与控件类型', () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: { note: { type: 'string', title: 'Note' } },
    }
    const { container, getByText } = render(() => (
      <JsonSchemaForm
        schema={schema}
        uiSchema={{
          note: { 'ui:title': 'Remark', 'ui:placeholder': 'Say something', 'ui:widget': 'textarea' },
        }}
      />
    ))
    expect(getByText('Remark')).toBeTruthy()
    expect(container.querySelector('textarea')).toBeTruthy()
    expect(container.querySelector('textarea')?.placeholder).toBe('Say something')
  })

  it('重置恢复默认值并回调 onReset', async () => {
    const onReset = vi.fn()
    const { container, getByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} defaultFormData={{ name: 'Ada' }} onReset={onReset} />
    ))
    const input = container.querySelector('input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Bob' } })
    await waitFor(() => expect(input.value).toBe('Bob'))

    fireEvent.click(getByText('重置'))
    await waitFor(() => expect(input.value).toBe('Ada'))
    expect(onReset).toHaveBeenCalled()
  })

  it('liveValidate 在首屏即可见错误，disabled 传给控件', () => {
    const { container, getByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} liveValidate disabled showActions={false} />
    ))
    expect(getByText('发现 1 个问题')).toBeTruthy()
    expect((container.querySelector('input') as HTMLInputElement).disabled).toBe(true)
    expect(container.querySelector('.ew-json-form__actions')).toBeNull()
  })

  it('数字范围与整数校验', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        age: { type: 'integer', title: 'Age', minimum: 18, maximum: 120 },
      },
    }
    const { container, getAllByText, unmount } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ age: 10 }} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Age必须在 18 到 120 之间').length).toBeGreaterThan(0))
    unmount()

    const decimal = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ age: 18.5 }} />
    ))
    fireEvent.submit(decimal.container.querySelector('form') as HTMLFormElement)
    await waitFor(() =>
      expect(decimal.getAllByText('Age必须是integer类型').length).toBeGreaterThan(0),
    )
  })

  it('字符串长度与 pattern 校验', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name', minLength: 3, maxLength: 5 },
        zip: { type: 'string', title: 'ZIP', pattern: '^\\d{5}$' },
      },
    }
    const { container, getAllByText } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ name: 'ab', zip: 'abc' }} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() =>
      expect(getAllByText('Name长度必须在 3 到 5 之间').length).toBeGreaterThan(0),
    )
    expect(getAllByText('ZIP格式不正确').length).toBeGreaterThan(0)
  })

  it('非法正则在 schema 中时忽略该规则，不阻塞提交', async () => {
    const onSubmit = vi.fn()
    const schema: JsonSchema = {
      type: 'object',
      properties: { code: { type: 'string', title: 'Code', pattern: '[' } },
    }
    const { container } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ code: 'any' }} onSubmit={onSubmit} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  })

  it('数组 minItems / maxItems 校验', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        tags: { type: 'array', title: 'Tags', items: { type: 'string' }, minItems: 2 },
      },
    }
    const short = render(() => <JsonSchemaForm schema={schema} defaultFormData={{ tags: ['a'] }} />)
    fireEvent.submit(short.container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(short.getAllByText('Tags至少需要 2 项').length).toBeGreaterThan(0))
    short.unmount()

    const long = render(() => (
      <JsonSchemaForm
        schema={{
          type: 'object',
          properties: {
            tags: { type: 'array', title: 'Tags', items: { type: 'string' }, maxItems: 1 },
          },
        }}
        defaultFormData={{ tags: ['a', 'b'] }}
      />
    ))
    fireEvent.submit(long.container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(long.getAllByText('Tags最多允许 1 项').length).toBeGreaterThan(0))
  })

  it('required 的空数组视为缺失', async () => {
    const schema: JsonSchema = {
      type: 'object',
      required: ['tags'],
      properties: { tags: { type: 'array', title: 'Tags', items: { type: 'string' } } },
    }
    const { container, getAllByText } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ tags: [] }} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Tags为必填项').length).toBeGreaterThan(0))
  })

  it('ui:options 可关闭数组的新增、删除与排序', () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: { tags: { type: 'array', title: 'Tags', items: { type: 'string' } } },
    }
    const { container, queryByText } = render(() => (
      <JsonSchemaForm
        schema={schema}
        uiSchema={{ tags: { 'ui:options': { addable: false, removable: false, orderable: false } } }}
        defaultFormData={{ tags: ['a'] }}
      />
    ))
    expect(queryByText('新增一项')).toBeNull()
    expect(container.querySelector('[aria-label="删除"]')).toBeNull()
    expect(container.querySelector('[aria-label="上移"]')).toBeNull()
    expect(container.querySelector('[aria-label="下移"]')).toBeNull()
  })

  it('enum 之外的初始值会报错', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        role: { type: 'string', title: 'Role', enum: ['developer', 'designer'] },
      },
    }
    const { container, getAllByText } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ role: 'other' }} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Role不在可选范围内').length).toBeGreaterThan(0))
  })

  it('showErrorList=false 只保留字段错误', async () => {
    const { container, queryByText, getAllByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} showErrorList={false} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Name为必填项').length).toBe(1))
    expect(queryByText('发现 1 个问题')).toBeNull()
  })

  it('重置会清空已提交状态与错误汇总', async () => {
    const { container, getByText, queryByText } = render(() => (
      <JsonSchemaForm schema={scalarSchema} />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getByText('发现 1 个问题')).toBeTruthy())

    fireEvent.click(getByText('重置'))
    await waitFor(() => expect(queryByText('发现 1 个问题')).toBeNull())
    expect(queryByText('Name为必填项')).toBeNull()
  })

  it('defaultFormData 与 schema 默认值深合并', () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name', default: 'Ada' },
        age: { type: 'integer', title: 'Age' },
      },
    }
    const { container } = render(() => (
      <JsonSchemaForm schema={schema} defaultFormData={{ age: 20 }} />
    ))
    const inputs = container.querySelectorAll<HTMLInputElement>('input')
    expect(inputs[0]!.value).toBe('Ada')
    expect(inputs[1]!.value).toBe('20')
  })

  it('受控模式下由父级 formData 驱动输入值', async () => {
    const [value, setValue] = createSignal<Record<string, unknown>>({ name: 'Ada' })
    const { container } = render(() => (
      <JsonSchemaForm schema={scalarSchema} formData={value()} onChange={setValue} />
    ))
    const input = container.querySelector('input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Bob' } })
    await waitFor(() => expect(input.value).toBe('Bob'))
    expect(value().name).toBe('Bob')
  })

  it('onChange 传出的数据是快照，不会被后续输入修改', async () => {
    const onChange = vi.fn()
    const { container } = render(() => (
      <JsonSchemaForm schema={scalarSchema} onChange={onChange} />
    ))
    const input = container.querySelector('input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Bob' } })
    await waitFor(() => expect(onChange).toHaveBeenCalled())
    fireEvent.input(input, { target: { value: 'Bobby' } })
    await waitFor(() => expect(onChange.mock.calls.length).toBeGreaterThan(1))
    expect((onChange.mock.calls[0]![0] as Record<string, unknown>).name).toBe('Bob')
  })

  it('对象数组的条目内字段参与递归校验', async () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        links: {
          type: 'array',
          title: 'Links',
          items: {
            type: 'object',
            required: ['label'],
            properties: { label: { type: 'string', title: 'Label' } },
          },
        },
      },
    }
    const { container, getAllByText, getByText } = render(() => <JsonSchemaForm schema={schema} />)
    fireEvent.click(getByText('新增一项'))
    await waitFor(() =>
      expect(container.querySelectorAll('.ew-json-form__array-item').length).toBe(1),
    )
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getAllByText('Label为必填项').length).toBeGreaterThan(0))
  })

  it('columns 写入栅格 CSS 变量，自定义按钮文案生效', () => {
    const { container, getByText } = render(() => (
      <JsonSchemaForm
        schema={scalarSchema}
        columns={3}
        submitText="Save"
        resetText="Clear"
        defaultFormData={{ name: 'Ada' }}
      />
    ))
    const grid = container.querySelector('.ew-json-form__grid') as HTMLElement
    expect(grid.style.getPropertyValue('--ew-json-form-columns')).toBe('3')
    expect(getByText('Save')).toBeTruthy()
    expect(getByText('Clear')).toBeTruthy()
  })

  it('ui:help 在非 InputField 控件上也会渲染提示', () => {
    const schema: JsonSchema = {
      type: 'object',
      properties: {
        role: { type: 'string', title: 'Role', enum: ['a', 'b'] },
      },
    }
    const { getByText } = render(() => (
      <JsonSchemaForm schema={schema} uiSchema={{ role: { 'ui:help': 'Pick one role' } }} />
    ))
    expect(getByText('Pick one role')).toBeTruthy()
  })
})
