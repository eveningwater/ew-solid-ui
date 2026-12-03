import { Button } from 'ew-solid-ui'
import BasicDemo from '../demos/button/basic'

export default [
  {
    id: 'button',
    group: 'basic',
    name: { en: 'Button', zh: '按钮' },
    desc: { en: 'Trigger an action or event.', zh: '触发操作或事件。' },
    demo: BasicDemo,
    code: `<Button variant="primary">Primary</Button>`,
    demos: [
      {
        title: { en: 'Variants', zh: '变体' },
        since: '0.0.2',
        demo: () => (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button variant="primary">Primary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
          </div>
        ),
        code: `<Button variant="primary">Primary</Button>`,
      },
    ],
    props: [
      {
        name: 'variant',
        type: "'default' | 'primary' | 'danger' | 'ghost' | 'link'",
        default: "'default'",
        desc: { en: 'Visual style of the button.', zh: '按钮的视觉风格。' },
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md'",
        desc: { en: 'Button size.', zh: '按钮尺寸。' },
      },
    ],
  },
] satisfies Array<{
  id: string
  group?: string
  name: { en: string; zh: string }
  desc?: { en: string; zh: string }
  demo: () => unknown
  code?: string
  demos?: Array<{
    title: { en: string; zh: string }
    since?: string
    demo: () => unknown
    code: string
  }>
  props?: Array<{ name: string; type: string; default?: string; desc: { en: string; zh: string } }>
}>