import { useId, useRef, useState } from 'react'
import { Package, Plus, Trash2 } from 'lucide-react'
import IconButton from '@/components/ui/IconButton'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface MaterialListInputProps {
  value: string[]
  onChange: (value: string[]) => void
  label?: string
  placeholder?: string
  max?: number
  className?: string
}

export default function MaterialListInput({
  value,
  onChange,
  label = 'Materiais necessários',
  placeholder = 'Adicionar outro material',
  max = 30,
  className,
}: MaterialListInputProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string>()

  const add = () => {
    const item = draft.trim().replace(/\s+/g, ' ')
    if (!item) return inputRef.current?.focus()
    if (value.some((v) => v.toLowerCase() === item.toLowerCase())) return setError(`"${item}" já está na lista.`)
    if (value.length >= max) return setError(`Limite de ${max} materiais.`)
    onChange([...value, item])
    setDraft('')
    setError(undefined)
    inputRef.current?.focus()
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {label && (
        <label htmlFor={id} className="body-small font-medium text-neutral-800">
          {label}
        </label>
      )}

      <div className="group/field relative flex h-14 items-center gap-1 rounded-t-[4px] bg-on-surface/[0.04] pr-4 transition-colors focus-within:bg-input hover:bg-on-surface/[0.07]">
        <IconButton variant="ghost" label="Adicionar material" icon={<Plus strokeWidth={ICON_STROKE} />} onClick={add} className="ml-1" />
        <input
          ref={inputRef}
          id={id}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => {
            setDraft(e.target.value)
            setError(undefined)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
          aria-describedby={error ? `${id}-err` : undefined}
          aria-invalid={error ? true : undefined}
          className="h-full min-w-0 flex-1 bg-transparent body-medium text-on-surface outline-none placeholder:text-on-surface/40"
        />
        <span aria-hidden className={cn('absolute inset-x-0 bottom-0 h-px', error ? 'bg-danger-500' : 'bg-neutral-400')} />
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-0 bottom-0 h-[3px] origin-center scale-x-0 transition-transform duration-200 group-focus-within/field:scale-x-100',
            error ? 'bg-danger-500' : 'bg-primary-600',
          )}
        />
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="-mt-2 px-4 text-caption text-danger-500">
          {error}
        </p>
      )}

      {value.length > 0 && (
        <ul className="flex flex-col gap-3">
          {value.map((item) => (
            <li
              key={item}
              className="relative flex h-14 animate-pop-in items-center gap-3 rounded-t-[4px] bg-primary-200 pr-1 pl-4 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-primary-600"
            >
              <Package strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
              <span className="min-w-0 flex-1 truncate body-medium text-primary-600">{item}</span>
              <IconButton
                variant="ghost"
                tone="primary"
                intent="danger"
                label={`Remover ${item}`}
                icon={<Trash2 strokeWidth={ICON_STROKE} />}
                onClick={() => onChange(value.filter((v) => v !== item))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
