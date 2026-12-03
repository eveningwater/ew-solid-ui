import { Button } from 'ew-solid-ui'
import 'ew-solid-ui/components/button.css'

export default () => (
  <div style={{ display: 'flex', gap: '10px', 'flex-wrap': 'wrap' }}>
    <Button>Default</Button>
    <Button variant="primary">Primary</Button>
    <Button variant="danger">Danger</Button>
  </div>
)