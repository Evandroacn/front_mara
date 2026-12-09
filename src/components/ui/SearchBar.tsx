import { useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size'> {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Disparado ao pressionar Enter ou clicar na lupa. */
  onSearch?: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
}

export default function SearchBar({
  value,
  defaultValue = '',
  onChange,
  onSearch,
  placeholder = 'Pesquise por...',
  label = 'Buscar',
  disabled,
  className,
  id: idProp,
  ...rest
}: SearchBarProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const inputRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState(defaultValue)
  const current = value ?? inner

  const update = (next: string) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSearch?.(current)
  }

  const clear = () => {
    update('')
    onSearch?.('')
    inputRef.current?.focus()
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        'flex h-12 w-full items-center overflow-hidden rounded-[12px] border-[1.5px] border-solid p-1 transition-[border-color,box-shadow,background-color] duration-150',
        disabled
          ? 'cursor-not-allowed border-neutral-300 bg-neutral-100 opacity-70'
          : 'border-neutral-400 bg-neutral-100 hover:border-neutral-600 focus-within:border-primary-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgb(145_158_197/0.35)]',
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={current}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && current) {
            e.preventDefault()
            clear()
          }
        }}
        className="h-full min-w-0 flex-1 bg-transparent px-4 body-medium text-neutral-800 outline-none placeholder:text-neutral-600 disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden"
        {...rest}
      />
      {current && !disabled && (
        <button
          type="button"
          onClick={clear}
          aria-label="Limpar busca"
          title="Limpar busca"
          className="flex size-10 shrink-0 animate-pop-in cursor-pointer items-center justify-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-neutral-800/8 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-primary-300"
        >
          <X strokeWidth={ICON_STROKE} className="size-5" />
        </button>
      )}
      <button
        type="submit"
        disabled={disabled}
        aria-label="Pesquisar"
        title="Pesquisar"
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-800 outline-none transition-colors hover:bg-neutral-800/8 focus-visible:ring-2 focus-visible:ring-primary-300 disabled:cursor-not-allowed disabled:text-neutral-400"
      >
        <Search strokeWidth={ICON_STROKE} className="size-6" />
      </button>
    </form>
  )
}
