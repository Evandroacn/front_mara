import { useRef, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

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
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex min-w-full gap-1.5 rounded-[14px] border border-neutral-200 bg-white/90 p-1.5 sm:min-w-0"
      >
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
                'flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-4 whitespace-nowrap sm:px-5',
                'body-small outline-none transition-colors duration-150 ease-out',
                'focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
                active
                  ? 'bg-primary-600 font-semibold text-neutral-100 shadow-xs'
                  : 'bg-transparent font-medium text-neutral-600 hover:bg-primary-600/6 hover:text-primary-700',
                step.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent hover:text-neutral-600',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors duration-150',
                  active
                    ? 'bg-white/20 text-white'
                    : step.completed
                      ? 'bg-primary-100 text-primary-700'
                      : 'border border-neutral-400/80 text-neutral-600',
                )}
              >
                {step.completed && !active ? <Check strokeWidth={2.25} className="size-3" /> : index + 1}
              </span>
              <span>{step.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}