import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface StatusTab {
  id: string
  label: string
  icon?: LucideIcon | ReactNode
  count?: number
}

export interface StatusTabBarProps {
  tabs: StatusTab[]
  value: string
  onChange: (id: string) => void
  label?: string
  className?: string
}

function renderIcon(icon: StatusTab['icon']) {
  if (!icon) return null
  if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null && '$$typeof' in icon && 'render' in icon)) {
    const Icon = icon as LucideIcon
    return <Icon strokeWidth={ICON_STROKE} aria-hidden />
  }
  return icon as ReactNode
}

export default function StatusTabBar({ tabs, value, onChange, label = 'Filtrar por status', className }: StatusTabBarProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }
    if (!(event.key in keys)) return
    event.preventDefault()
    const next = (keys[event.key] + tabs.length) % tabs.length
    refs.current[next]?.focus()
    onChange(tabs[next].id)
  }

  return (
    <div
      className={cn(
        'w-full overflow-x-auto overscroll-x-contain scroll-smooth rounded-[12px] border-[1.5px] border-solid border-neutral-400 bg-neutral-100 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <div role="tablist" aria-label={label} className="flex min-w-max items-center gap-1 p-2 lg:px-6">
        {tabs.map((tab, index) => {
          const active = tab.id === value
          return (
            <button
              key={tab.id}
              ref={(node) => {
                refs.current[index] = node
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKey(e, index)}
              className={cn(
                'flex h-10 flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-4 py-2 whitespace-nowrap',
                'body-small transition-[background-color,color] duration-200 outline-none',
                'focus-visible:ring-[3px] focus-visible:ring-primary-300/70 [&_svg]:size-6 [&_svg]:shrink-0',
                active ? 'bg-primary-200 font-bold text-primary-800' : 'font-medium text-primary-600 hover:bg-primary-600/8',
              )}
            >
              {renderIcon(tab.icon)}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  aria-label={`${tab.count} itens`}
                  className="flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary-500 px-1 text-caption font-semibold text-on-secondary"
                >
                  {tab.count > 99 ? '99+' : tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
