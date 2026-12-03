import { createSignal } from 'solid-js'
import { Button, toast } from 'ew-solid-ui'

/**
 * 极简模板：只有一段文案和一个按钮，用来验证依赖与主题是否正常。
 * Minimal template: one heading, one line of copy and a single button to verify the setup.
 */
export function App() {
  const [count, setCount] = createSignal(0)

  const handleClick = () => {
    const next = count() + 1
    setCount(next)
    toast.success(`Hello, World × ${next}`)
  }

  return (
    <main class="mini">
      <h1>Hello, World</h1>
      <p>ew-solid-ui mini template</p>
      <Button variant="primary" onClick={handleClick}>
        Click me
      </Button>
    </main>
  )
}