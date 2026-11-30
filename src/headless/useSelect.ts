import { createSignal, createUniqueId, type Accessor } from 'solid-js'
import { useDismiss } from './useDismiss'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface UseSelectOptions {
  options: Accessor<SelectOption[]>
  value: Accessor<string | undefined>
  onChange: (value: string) => void
  disabled?: Accessor<boolean | undefined>
  /** 弹层开关变化回调 */
  onOpenChange?: (open: boolean) => void
}

export interface TriggerProps {
  id: string
  role: 'button'
  tabindex: number
  'aria-haspopup': 'listbox'
  'aria-expanded': boolean
  'aria-controls': string | undefined
  'aria-disabled': boolean | undefined
  'aria-activedescendant': string | undefined
  onClick: () => void
  onKeyDown: (event: KeyboardEvent) => void
}

export interface MenuProps {
  id: string
  role: 'listbox'
  tabindex: number
  'aria-labelledby': string
  'aria-activedescendant': string | undefined
}

export interface ItemProps {
  id: string
  role: 'option'
  'aria-selected': boolean
  'aria-disabled': boolean | undefined
  onClick: (event: MouseEvent) => void
  onMouseEnter: () => void
}

export interface UseSelectReturn {
  open: Accessor<boolean>
  activeIndex: Accessor<number>
  selected: Accessor<SelectOption | undefined>
  setOpen: (open: boolean) => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  setActiveIndex: (index: number) => void
  setRootRef: (el: HTMLElement) => void
  getTriggerProps: () => TriggerProps
  getMenuProps: () => MenuProps
  getItemProps: (option: SelectOption, index: number) => ItemProps
}

/**
 * 下拉选择行为：开关状态 + 单选 + 键盘导航 + a11y 属性。
 * 零 DOM、零样式，结构和样式由使用方完全自定义。
 */
export function useSelect(options: UseSelectOptions): UseSelectReturn {
  const baseId = createUniqueId()
  const menuId = `${baseId}-listbox`
  const triggerId = `${baseId}-trigger`
  const optionId = (index: number) => `${baseId}-option-${index}`

  const [open, setOpenSignal] = createSignal(false)
  const [activeIndex, setActiveIndex] = createSignal(-1)

  const isDisabled = () => options.disabled?.() ?? false
  const selected = () => options.options().find(option => option.value === options.value())

  const setOpen = (next: boolean) => {
    if (next === open()) return
    if (next && isDisabled()) return
    setOpenSignal(next)
    if (next) {
      const index = options.options().findIndex(option => option.value === options.value())
      setActiveIndex(index >= 0 ? index : -1)
    }
    options.onOpenChange?.(next)
  }

  const openMenu = () => setOpen(true)
  const closeMenu = () => setOpen(false)
  const toggleMenu = () => setOpen(!open())

  const findEnabledIndex = (from: number, step: 1 | -1): number => {
    const list = options.options()
    if (list.length === 0) return -1
    let index = from
    for (let count = 0; count < list.length; count++) {
      index = (index + step + list.length) % list.length
      if (!list[index].disabled) return index
    }
    return -1
  }

  const moveActive = (step: 1 | -1) => {
    if (!open()) {
      openMenu()
      return
    }
    const next = findEnabledIndex(activeIndex(), step)
    if (next >= 0) setActiveIndex(next)
  }

  const selectOption = (option: SelectOption | undefined) => {
    if (!option || option.disabled) return
    options.onChange(option.value)
    closeMenu()
  }

  const selectActive = () => {
    const list = options.options()
    const index = activeIndex()
    selectOption(index >= 0 && index < list.length ? list[index] : selected())
  }

  const onKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        moveActive(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        moveActive(-1)
        break
      case 'Home':
        if (!open()) return
        event.preventDefault()
        setActiveIndex(findEnabledIndex(-1, 1))
        break
      case 'End':
        if (!open()) return
        event.preventDefault()
        setActiveIndex(findEnabledIndex(options.options().length, -1))
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (open()) selectActive()
        else openMenu()
        break
      case 'Escape':
        if (open()) {
          event.preventDefault()
          closeMenu()
        }
        break
      case 'Tab':
        if (open()) closeMenu()
        break
    }
  }

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: closeMenu,
    ignoreSelector: '[data-ew-popover]',
  })

  const getTriggerProps = (): TriggerProps => ({
    id: triggerId,
    role: 'button',
    tabindex: isDisabled() ? -1 : 0,
    'aria-haspopup': 'listbox',
    'aria-expanded': open(),
    'aria-controls': open() ? menuId : undefined,
    'aria-disabled': isDisabled() || undefined,
    'aria-activedescendant': open() && activeIndex() >= 0 ? optionId(activeIndex()) : undefined,
    onClick: () => toggleMenu(),
    onKeyDown,
  })

  const getMenuProps = (): MenuProps => ({
    id: menuId,
    role: 'listbox',
    tabindex: -1,
    'aria-labelledby': triggerId,
    'aria-activedescendant': activeIndex() >= 0 ? optionId(activeIndex()) : undefined,
  })

  const getItemProps = (option: SelectOption, index: number): ItemProps => ({
    id: optionId(index),
    role: 'option',
    'aria-selected': option.value === options.value(),
    'aria-disabled': option.disabled || undefined,
    onClick: () => selectOption(option),
    onMouseEnter: () => {
      if (!option.disabled) setActiveIndex(index)
    },
  })

  return {
    open,
    activeIndex,
    selected,
    setOpen,
    openMenu,
    closeMenu,
    toggleMenu,
    setActiveIndex,
    setRootRef,
    getTriggerProps,
    getMenuProps,
    getItemProps,
  }
}
