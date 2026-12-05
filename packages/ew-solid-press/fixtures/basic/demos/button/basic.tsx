import { Button } from 'ew-solid-ui'
// 组件基础样式来自 ew-solid-ui 的样式表；示例自己引入，换成 minimal / default 主题时按钮才不会退化成原生样式
import 'ew-solid-ui/styles.css'

export default () => (
  <div style={{ display: 'flex', gap: '10px', 'flex-wrap': 'wrap' }}>
    <Button>Default</Button>
    <Button variant="primary">Primary</Button>
    <Button variant="danger">Danger</Button>
  </div>
)