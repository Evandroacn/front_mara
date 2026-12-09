import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import FieldShell, { type FieldBaseProps } from './FieldShell'
import useDismiss from './useDismiss'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface SelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface SelectInputProps extends Omit<FieldBaseProps, 'readOnly'> {
  options: SelectOption[]
  value?: string | null
  onChange?: (value: string) => void
  placeholder?: string
  name?: string
  id?: string
}

export default function SelectInput({
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  name,
  id: idProp,
  label,
  required,
  helperText,
  error,
  disabled,
  className,
}: SelectInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const listId = `${id}-list`
  const helperId = `${id}-helper`
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ text: '', timer: 0 })

  const [open, setOpen] = useState(false)
  const selectedIndex = options.findIndex((o) => o.value === value)
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const selected = options[selectedIndex]

  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const enabledIndexes = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)

  const move = (direction: 1 | -1) => {
    const pos = enabledIndexes.indexOf(activeIndex)
    const next = pos === -1 ? (direction === 1 ? 0 : enabledIndexes.length - 1) : pos + direction
    setActiveIndex(enabledIndexes[Math.max(0, Math.min(enabledIndexes.length - 1, next))])
  }

  const openList = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : (enabledIndexes[0] ?? -1))
    setOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (!option || option.disabled) return
    onChange?.(option.value)
    setOpen(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault()
        if (!open) openList()
        else move(event.key === 'ArrowDown' ? 1 : -1)
        break
      case 'Home':
      case 'End':
        if (!open) return
        event.preventDefault()
        setActiveIndex(event.key === 'Home' ? enabledIndexes[0] : enabledIndexes[enabledIndexes.length - 1])
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (open) choose(activeIndex)
        else openList()
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          setOpen(false)
        }
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        // Busca por digitação (typeahead).
        if (event.key.length === 1 && /\S/.test(event.key)) {
          window.clearTimeout(typeahead.current.timer)
          typeahead.current.text += event.key.toLowerCase()
          typeahead.current.timer = window.setTimeout(() => (typeahead.current.text = ''), 500)
          const match = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typeahead.current.text))
          if (match >= 0) {
            if (!open) setOpen(true)
            setActiveIndex(match)
          }
        }
    }
  }

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <FieldShell
        id={id}
        helperId={helperId}
        label={label}
        required={required}
        helperText={helperText}
        error={error}
        disabled={disabled}
        active={open}
      >
        <button
          id={id}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && activeIndex >= 0 ? `${id}-opt-${activeIndex}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? helperId : undefined}
          aria-required={required}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          className="-mx-4 flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 text-left outline-none disabled:cursor-not-allowed"
        >
          <span
            className={cn(
              'flex-1 truncate body-medium',
              disabled ? 'text-neutral-400' : selected ? 'text-neutral-800' : 'text-neutral-600',
            )}
          >
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown
            strokeWidth={ICON_STROKE}
            aria-hidden
            className={cn(
              'size-5 shrink-0 transition-transform duration-200',
              open && 'rotate-180',
              disabled ? 'text-neutral-400' : open ? 'text-primary-600' : 'text-neutral-600',
            )}
          />
        </button>
      </FieldShell>
      {name && <input type="hidden" name={name} value={value ?? ''} />}

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 z-30 mt-2 max-h-64 w-full animate-pop-in overflow-auto rounded-[12px] border border-neutral-200 bg-white p-1.5 shadow-overlay"
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex
            const isActive = index === activeIndex
            return (
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(index)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors',
                  isActive && !isSelected && 'bg-primary-100/70',
                  isSelected && 'bg-primary-100',
                  option.disabled && 'cursor-not-allowed opacity-50',
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      'truncate body-medium',
                      isSelected ? 'font-medium text-primary-600' : 'text-neutral-800',
                    )}
                  >
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="truncate text-caption text-neutral-600">{option.description}</span>
                  )}
                </span>
                {isSelected && <Check strokeWidth={ICON_STROKE} className="size-[18px] shrink-0 text-primary-600" aria-hidden />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
