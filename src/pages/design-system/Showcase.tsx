import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Section({
  id,
  index,
  title,
  description,
  children,
}: {
  id: string
  index: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-neutral-200 pt-10 pb-4 first:border-t-0 first:pt-0">
      <header className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4">
        <span className="text-caption font-semibold tracking-[0.8px] text-secondary-600">{index}</span>
        <div>
          <h2 id={`${id}-title`} className="title-h3 text-primary-600">
            {title}
          </h2>
          <p className="mt-1 max-w-2xl body-medium text-neutral-600">{description}</p>
        </div>
      </header>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  )
}

export function Panel({ title, hint, children, className }: { title: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-[16px] border border-neutral-200 bg-white p-4 shadow-medium sm:p-6', className)}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-button text-neutral-800">{title}</h3>
        {hint && <p className="text-caption text-neutral-600">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

export function StateCell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-start gap-2.5', className)}>
      <span className="font-caption text-[11px] leading-[14px] tracking-[0.6px] text-neutral-400 uppercase">{label}</span>
      {children}
    </div>
  )
}

export function StateGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5', className)}>{children}</div>
}
