import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface TagProps {
  children: ReactNode
  icon?: ReactNode
  /** `default` = borda azul-marinho do Figma; `subtle` = borda suave neutra. */
  tone?: 'default' | 'subtle'
  className?: string
}

export default function Tag({ children, icon, tone = 'default', className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-solid bg-neutral-100 px-2 py-1 whitespace-nowrap',
        'text-caption text-neutral-800 [&_svg]:size-3.5',
        tone === 'default' ? 'border-primary-600' : 'border-neutral-300',
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}
