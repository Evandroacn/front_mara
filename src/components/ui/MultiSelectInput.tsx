import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import type { SelectOption } from '@/components/ui/SelectInput'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface MultiSelectInputProps {
  label?: string
  placeholder?: string
  options: SelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  helperText?: string
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

export default function MultiSelectInput({
  label,
  placeholder = 'Buscar...',
  options,
  value,
  onChange,
  helperText,
  error,
  required = false,
  disabled = false,
  className,
}: MultiSelectInputProps) {
  const id = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (opt) => opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q),
    )
  }, [options, query])

  const getLabel = (val: string) => options.find((opt) => opt.value === val)?.label ?? val

  const toggleOption = (optionValue: string) => {
    if (disabled) return
    if (value.includes(optionValue)) {
      onChange(value.filter((item) => item !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  const removeOption = (optionValue: string) => {
    if (disabled) return
    onChange(value.filter((item) => item !== optionValue))
  }

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="body-small font-medium text-neutral-800">
          {label}
          {required && <span className="ml-0.5 text-danger-500">*</span>}
        </label>
      )}

      <div
        onClick={() => {
          if (disabled) return
          setOpen(true)
          inputRef.current?.focus()
        }}
        className={cn(
          'flex min-h-[48px] w-full flex-wrap items-center gap-2 rounded-t-[8px] border-b-[1.5px] bg-primary-100/45 px-3 py-2 transition-colors',
          error
            ? 'border-danger-500'
            : open
              ? 'border-primary-600 bg-primary-100/65'
              : 'border-neutral-400 hover:border-primary-500',
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-text',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {value.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-secondary-500 px-2.5 py-1 text-caption font-semibold text-on-secondary"
            >
              <Check strokeWidth={ICON_STROKE} className="size-3.5 shrink-0" aria-hidden />
              <span>{getLabel(item)}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`Remover ${getLabel(item)}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeOption(item)
                  }}
                  className="flex size-4 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/10"
                >
                  <X strokeWidth={2} className="size-3" />
                </button>
              )}
            </span>
          ))}

          <input
            ref={inputRef}
            id={id}
            type="text"
            value={query}
            disabled={disabled}
            placeholder={value.length === 0 ? placeholder : 'Buscar...'}
            onFocus={() => !disabled && setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              if (!open) setOpen(true)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !query && value.length > 0) {
                removeOption(value[value.length - 1])
              }
            }}
            className="min-w-[110px] flex-1 bg-transparent py-1 body-small text-neutral-900 outline-none placeholder:text-neutral-500 disabled:cursor-not-allowed"
          />
        </div>

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={open ? 'Fechar opções' : 'Abrir opções'}
          onClick={(e) => {
            e.stopPropagation()
            if (!disabled) setOpen((prev) => !prev)
          }}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center text-neutral-600 disabled:cursor-not-allowed"
        >
          <ChevronDown
            strokeWidth={ICON_STROKE}
            className={cn('size-4 transition-transform duration-150', open && 'rotate-180')}
          />
        </button>
      </div>

      {open && !disabled && (
        <ul
          role="listbox"
          aria-multiselectable="true"
          className="absolute top-full right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-[12px] border border-neutral-200 bg-white p-1.5 shadow-overlay"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 body-small text-neutral-500">Nenhuma opção encontrada.</li>
          ) : (
            filteredOptions.map((option) => {
              const selected = value.includes(option.value)
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => toggleOption(option.value)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left body-small transition-colors',
                      selected
                        ? 'bg-secondary-500/20 font-semibold text-neutral-900'
                        : 'text-neutral-800 hover:bg-primary-100/50',
                    )}
                  >
                    <span>{option.label}</span>
                    {selected && <Check strokeWidth={ICON_STROKE} className="size-4 shrink-0 text-primary-700" />}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      )}

      <div className="flex items-center justify-between gap-2 px-1 text-caption">
        <span className={cn(error ? 'text-danger-500' : 'text-neutral-600')}>{error ?? helperText ?? ''}</span>
        {value.length > 0 && (
          <span className="shrink-0 text-neutral-600">
            {value.length} {value.length === 1 ? 'selecionado' : 'selecionados'}
          </span>
        )}
      </div>
    </div>
  )
}