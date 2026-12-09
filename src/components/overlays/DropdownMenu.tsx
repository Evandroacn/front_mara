import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import useDismiss from '@/components/ui/useDismiss'
import { cn } from '@/lib/cn'

export type DropdownPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'right-end' | 'right-start'

export type DropdownItem =
  | {
      type?: 'item'
      id: string
      label: string
      icon?: ReactNode
      description?: string
      variant?: 'default' | 'destructive'
      disabled?: boolean
      onSelect?: () => void
    }
  | { type: 'separator'; id: string }

export interface DropdownTriggerProps {
  ref: (node: HTMLButtonElement | null) => void
  onClick: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string
  'data-open'?: boolean
}

export interface DropdownMenuProps {
  /** Render prop do gatilho — espalhe as props no botão. */
  trigger: (props: DropdownTriggerProps & { open: boolean }) => ReactNode
  items: DropdownItem[]
  placement?: DropdownPlacement
  /** Conteúdo opcional no topo do menu (ex.: dados do usuário). */
  header?: ReactNode
  /** `md` segue o Figma (itens de 56px); `sm` é compacto para menus de card/tabela. */
  size?: 'sm' | 'md'
  minWidth?: number
  label?: string
  className?: string
}

const placementClasses: Record<DropdownPlacement, string> = {
  'bottom-start': 'top-full left-0 mt-2 origin-top-left',
  'bottom-end': 'top-full right-0 mt-2 origin-top-right',
  'top-start': 'bottom-full left-0 mb-2 origin-bottom-left',
  'top-end': 'bottom-full right-0 mb-2 origin-bottom-right',
  'right-end': 'bottom-0 left-full ml-3 origin-bottom-left',
  'right-start': 'top-0 left-full ml-3 origin-top-left',
}

export default function DropdownMenu({
  trigger,
  items,
  placement = 'bottom-end',
  header,
  size = 'md',
  minWidth = 232,
  label,
  className,
}: DropdownMenuProps) {
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(-1)

  const actionable = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.type !== 'separator' && !('disabled' in item && item.disabled))
    .map(({ index }) => index)

  const close = useCallback((returnFocus = false) => {
    setOpen(false)
    setFocusIndex(-1)
    if (returnFocus) triggerRef.current?.focus()
  }, [])
  const dismiss = useCallback(() => close(false), [close])
  useDismiss(rootRef, open, dismiss)

  useEffect(() => {
    if (open && focusIndex >= 0) itemRefs.current[focusIndex]?.focus()
  }, [open, focusIndex])

  const openMenu = (focus: 'first' | 'last' | 'none' = 'none') => {
    setOpen(true)
    setFocusIndex(focus === 'first' ? (actionable[0] ?? -1) : focus === 'last' ? (actionable[actionable.length - 1] ?? -1) : -1)
  }

  const move = (delta: 1 | -1) => {
    const pos = actionable.indexOf(focusIndex)
    const next = pos === -1 ? (delta === 1 ? 0 : actionable.length - 1) : (pos + delta + actionable.length) % actionable.length
    setFocusIndex(actionable[next])
  }

  const handleTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu(event.key === 'ArrowDown' ? 'first' : 'last')
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      close(true)
    }
  }

  const handleMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Home':
        event.preventDefault()
        setFocusIndex(actionable[0])
        break
      case 'End':
        event.preventDefault()
        setFocusIndex(actionable[actionable.length - 1])
        break
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        close(true)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  const select = (item: Extract<DropdownItem, { id: string; label: string }>) => {
    if (item.disabled) return
    close(true)
    item.onSelect?.()
  }

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      {trigger({
        ref: (node) => {
          triggerRef.current = node
        },
        onClick: () => (open ? close(false) : openMenu('none')),
        onKeyDown: handleTriggerKey,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': menuId,
        'data-open': open || undefined,
        open,
      })}

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          tabIndex={-1}
          onKeyDown={handleMenuKey}
          style={{ minWidth }}
          className={cn(
            'absolute z-40 animate-menu-down rounded-[4px] bg-primary-100 py-2 shadow-elevation-2 outline-none',
            placementClasses[placement],
          )}
        >
          {header && <div className="border-b border-primary-200 px-3 pt-1 pb-3">{header}</div>}
          {items.map((item, index) => {
            if (item.type === 'separator') {
              return <div key={item.id} role="separator" className="my-2 h-px bg-outline-variant" />
            }
            const destructive = item.variant === 'destructive'
            return (
              <button
                key={item.id}
                ref={(node) => {
                  itemRefs.current[index] = node
                }}
                type="button"
                role="menuitem"
                tabIndex={focusIndex === index ? 0 : -1}
                aria-disabled={item.disabled || undefined}
                onClick={() => select(item)}
                onMouseEnter={() => !item.disabled && setFocusIndex(index)}
                className={cn(
                  'flex w-full cursor-pointer items-center text-left whitespace-nowrap outline-none transition-colors',
                  size === 'md' ? 'h-14 gap-3 px-3 py-2 [&_svg]:size-6' : 'h-10 gap-2.5 px-3 [&_svg]:size-[18px]',
                  destructive ? 'text-danger-600' : 'text-primary-800',
                  destructive
                    ? 'hover:bg-danger-600/8 focus-visible:bg-danger-600/10'
                    : 'hover:bg-primary-600/8 focus-visible:bg-primary-600/10',
                  item.disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
                )}
              >
                {item.icon && <span className="flex shrink-0">{item.icon}</span>}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={size === 'md' ? 'text-button' : 'text-button-sm'}>
                    {item.label}
                  </span>
                  {item.description && (
                    <span className={cn('text-caption', destructive ? 'text-danger-600/80' : 'text-neutral-600')}>
                      {item.description}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
