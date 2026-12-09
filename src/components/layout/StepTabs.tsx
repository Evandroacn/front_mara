import { useRef, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface Step {
  id: string
  label: string
  completed?: boolean
  disabled?: boolean
}

export interface StepTabsProps {
  steps: Step[]
  value: string
  onChange: (id: string) => void
  label?: string
  className?: string
}

export const ACTIVITY_STEPS: Step[] = [
  { id: 'info', label: 'Informações iniciais' },
  { id: 'plano', label: 'Plano de aula' },
  { id: 'arquivos', label: 'Arquivos de aula' },
]

export default function StepTabs({ steps, value, onChange, label = 'Etapas', className }: StepTabsProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const enabled = steps.map((s, i) => (s.disabled ? -1 : i)).filter((i) => i >= 0)

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const pos = enabled.indexOf(index)
    const next = enabled[(pos + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length]
    refs.current[next]?.focus()
    onChange(steps[next].id)
  }

  return (
    <div className={cn('w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}>
      <div role="tablist" aria-label={label} className="flex min-w-max gap-2 sm:gap-3">
        {steps.map((step, index) => {
          const active = step.id === value
          return (
            <button
              key={step.id}
              ref={(node) => {
                refs.current[index] = node
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              disabled={step.disabled}
              onClick={() => onChange(step.id)}
              onKeyDown={(e) => handleKey(e, index)}
              className={cn(
                'flex h-12 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[12px] border-[1.5px] border-solid px-4 whitespace-nowrap sm:px-5',
                'body-small outline-none',
                'transition-[background-color,border-color,color,box-shadow,scale] duration-200 ease-out active:scale-[0.98]',
                'focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
                active
                  ? 'border-secondary-500 bg-secondary-500 font-semibold text-on-secondary shadow-hover'
                  : 'border-neutral-300 bg-white/70 font-medium text-neutral-600 hover:border-primary-300 hover:text-primary-600',
                step.disabled && 'cursor-not-allowed opacity-50 hover:border-neutral-300 hover:text-neutral-600',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold transition-colors duration-200',
                  active ? 'bg-on-secondary text-secondary-500' : step.completed ? 'bg-primary-600 text-white' : 'border-[1.5px] border-current',
                )}
              >
                {step.completed && !active ? <Check strokeWidth={2.25} className="size-3.5" /> : index + 1}
              </span>
              {step.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
