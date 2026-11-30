import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { SchemaFormPage } from './SchemaFormPage'

describe('SchemaFormPage', () => {
  it('按 schema 渲染标题与字段', () => {
    const { getByText } = render(() => (
      <SchemaFormPage
        title="Schema 表单"
        schema={{
          type: 'object',
          properties: {
            siteName: { type: 'string', title: '站点名称' },
          },
        }}
      />
    ))

    expect(getByText('Schema 表单')).toBeTruthy()
    expect(getByText('站点名称')).toBeTruthy()
  })
})
