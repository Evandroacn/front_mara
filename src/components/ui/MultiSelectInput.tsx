import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import FieldShell, { type FieldBaseProps } from './FieldShell'
import useDismiss from './useDismiss'
import type { SelectOption } from './SelectInput'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface MultiSelectInputProps extends Omit<FieldBaseProps, 'readOnly'> {
  options: SelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  /** Texto exibido quando a busca não encontra itens. */
  emptyText?: string
  maxSelected?: number
  id?: string
}

export default function MultiSelectInput({
  options,
  value,
  onChange,
  placeholder = 'Selecione um ou mais itens',
  emptyText = 'Nenhum item encontrado',
  maxSelected,
  id: idProp,
  label,
  required,
  helperText,
  error,
  disabled,
  className,
}: MultiSelectInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const listId = `${id}-list`
  const helperId = `${id}-helper`
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
  }, [])
  useDismiss(rootRef, open, close)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options
  }, [options, query])

  const labelFor = (v: string) => options.find((o) => o.value === v)?.label ?? v
  const limitReached = maxSelected !== undefined && value.length >= maxSelected

  const toggle = (optionValue: string) => {
    if (value.includes(optionValue)) onChange(value.filter((v) => v !== optionValue))
    else if (!limitReached) onChange([...value, optionValue])
  }

  const remove = (optionValue: string) => {
    onChange(value.filter((v) => v !== optionValue))
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        if (!open) {
          setOpen(true)
          setActiveIndex(0)
          return
        }
        const delta = event.key === 'ArrowDown' ? 1 : -1
        setActiveIndex((i) => Math.max(0, Math.min(filtered.length - 1, i + delta)))
        break
      }
      case 'Enter':
        event.preventDefault()
        if (!open) setOpen(true)
        else if (filtered[activeIndex] && !filtered[activeIndex].disabled) toggle(filtered[activeIndex].value)
        break
      case 'Backspace':
        if (!query && value.length) onChange(value.slice(0, -1))
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          close()
        }
        break
      case 'Tab':
        close()
        break
    }
  }

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <FieldShell
        id={id}
        helperId={helperId}
        label={label}
        required={required}
        helperText={helperText ?? (maxSelected ? `Até ${maxSelected} itens` : undefined)}
        error={error}
        disabled={disabled}
        active={open}
        multiline
        counter={value.length ? `${value.length} selecionado${value.length > 1 ? 's' : ''}` : undefined}
        onContainerMouseDown={(event) => {
          if (disabled) return
          if ((event.target as HTMLElement).closest('[data-chip-remove]')) return
          event.preventDefault()
          inputRef.current?.focus()
          setOpen((o) => !o)
        }}
        trailing={
          <ChevronDown
            strokeWidth={ICON_STROKE}
            aria-hidden
            className={cn(
              'size-5 transition-transform duration-200',
              open && 'rotate-180',
              disabled ? 'text-neutral-400' : open ? 'text-primary-600' : 'text-neutral-600',
            )}
          />
        }
      >
        <div className={cn('flex min-w-0 flex-1 flex-wrap items-center gap-1.5', !disabled && 'cursor-text')}>
          {value.map((v) => (
            <span
              key={v}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-[8px] pr-1 pl-2 body-small font-medium',
                disabled ? 'bg-neutral-300 text-neutral-600' : 'bg-primary-600 text-neutral-100',
              )}
            >
              <Check strokeWidth={ICON_STROKE} className="size-3.5" aria-hidden />
              {labelFor(v)}
              <button
                type="button"
                data-chip-remove
                disabled={disabled}
                onClick={() => remove(v)}
                aria-label={`Remover ${labelFor(v)}`}
                title={`Remover ${labelFor(v)}`}
                className="ml-0.5 flex size-5 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-secondary-300 disabled:cursor-not-allowed"
              >
                <X strokeWidth={ICON_STROKE} className="size-3.5" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && filtered[activeIndex] ? `${id}-opt-${activeIndex}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? helperId : undefined}
            disabled={disabled}
            value={query}
            placeholder={value.length ? 'Buscar…' : placeholder}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
              setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            className="h-7 min-w-24 flex-1 bg-transparent body-medium text-neutral-800 outline-none placeholder:text-neutral-600 disabled:cursor-not-allowed disabled:placeholder:text-neutral-400"
          />
        </div>
      </FieldShell>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable
          className="absolute left-0 z-30 mt-2 max-h-64 w-full animate-pop-in overflow-auto rounded-[12px] border border-neutral-200 bg-white p-1.5 shadow-overlay"
        >
          {filtered.length === 0 && <li className="px-3 py-3 body-small text-neutral-600">{emptyText}</li>}
          {filtered.map((option, index) => {
            const isSelected = value.includes(option.value)
            const isBlocked = option.disabled || (!isSelected && limitReached)
            return (
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={isBlocked || undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => !isBlocked && toggle(option.value)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors',
                  index === activeIndex && 'bg-primary-100/70',
                  isBlocked && 'cursor-not-allowed opacity-50',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors',
                    isSelected ? 'border-primary-600 bg-primary-600 text-white' : 'border-neutral-400 bg-white',
                  )}
                >
                  {isSelected && <Check strokeWidth={2.5} className="size-3" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn('truncate body-medium', isSelected ? 'font-medium text-primary-600' : 'text-neutral-800')}>
                    {option.label}
                  </span>
                  {option.description && <span className="truncate text-caption text-neutral-600">{option.description}</span>}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
