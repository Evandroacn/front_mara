import type { ButtonHTMLAttributes } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onToggle'> {
  label: string
  selected?: boolean
  onToggle?: (selected: boolean) => void
}

export default function FilterChip({ label, selected = false, onToggle, disabled, className, onClick, ...rest }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        onToggle?.(!selected)
      }}
      className={cn(
        'relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[8px] py-1.5 pr-4 whitespace-nowrap',
        'body-small font-medium',
        'transition-[background-color,border-color,color,padding] duration-200 ease-out outline-none',
        'focused:ring-[3px] focused:ring-primary-300/70 focused:ring-offset-1 pressed:scale-[0.97]',
        // Camada de estado (M3): sobreposição sutil no hover.
        'after:pointer-events-none after:absolute after:inset-0 after:bg-current after:opacity-0 after:transition-opacity hovered:after:opacity-[0.08]',
        selected
          ? 'border border-secondary-500 bg-secondary-500 pl-2 text-on-secondary'
          : 'border border-outline-variant bg-transparent pl-4 text-on-surface-variant hovered:border-neutral-400',
        disabled && 'cursor-not-allowed opacity-40',
        className,
      )}
      {...rest}
    >
      {selected && <Check strokeWidth={ICON_STROKE} className="size-[18px] shrink-0 animate-pop-in" aria-hidden />}
      {label}
    </button>
  )
}
