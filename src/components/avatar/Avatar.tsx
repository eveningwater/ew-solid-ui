import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { isNumber } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'
import { EWImage } from '../image'

export interface AvatarProps {
  src?: string
  alt?: string
  /** 图标兜底 / Icon fallback */
  icon?: JSX.Element
  /** 文字兜底（优先级低于 children） / Text fallback (lower priority than children) */
  text?: string
  size?: 'sm' | 'md' | 'lg' | number
  shape?: 'circle' | 'square'
  class?: string
  children?: JSX.Element
}

const SIZES = { sm: 24, md: 32, lg: 40 }

/** 头像：图片加载失败时回退到 children / 文字 / 图标 / Avatar: falls back to children / text / icon when the image fails to load */
export function Avatar(props: AvatarProps) {
  const [local] = splitProps(props, [
    'src',
    'alt',
    'icon',
    'text',
    'size',
    'shape',
    'class',
    'children',
  ])
  const [errored, setErrored] = createSignal(false)

  const size = () => {
    const value = local.size ?? 'md'
    return isNumber(value) ? value : SIZES[value]
  }

  const showImage = () => !!local.src && !errored()

  return (
    <span
      class={cn('ew-avatar', local.shape === 'square' && 'ew-avatar--square', local.class)}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        'font-size': `${Math.round(size() * 0.44)}px`,
      }}
    >
      <Show
        when={showImage()}
        fallback={
          <Show when={local.children || local.text} fallback={<span class="ew-avatar__icon">{local.icon ?? '?'}</span>}>
            {local.children ?? local.text?.slice(0, 2)}
          </Show>
        }
      >
        <EWImage
          plain
          lazy={false}
          imgClass="ew-avatar__img"
          src={local.src}
          alt={local.alt ?? ''}
          onError={() => setErrored(true)}
        />
      </Show>
    </span>
  )
}
