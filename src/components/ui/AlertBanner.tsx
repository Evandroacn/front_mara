import type { ReactNode } from 'react'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type AlertKind = 'info' | 'success' | 'warning' | 'error'

export interface AlertBannerProps {
  kind?: AlertKind
  title?: string
  children?: ReactNode
  /** Ícone customizado (padrão: ícone semântico do tipo). */
  icon?: ReactNode
  /** Ação à direita (ex.: botão "Reenviar convite"). */
  action?: ReactNode
  onDismiss?: () => void
  className?: string
}

const styles: Record<AlertKind, { icon: typeof Info; box: string; iconColor: string; title: string }> = {
  info: { icon: Info, box: 'bg-info-100 border-info-500/30', iconColor: 'text-info-500', title: 'text-info-700' },
  success: { icon: CircleCheck, box: 'bg-success-100 border-success-500/30', iconColor: 'text-success-500', title: 'text-success-700' },
  warning: { icon: TriangleAlert, box: 'bg-warning-100 border-warning-500/50', iconColor: 'text-warning-700', title: 'text-warning-700' },
  error: { icon: CircleX, box: 'bg-danger-100 border-danger-500/30', iconColor: 'text-danger-500', title: 'text-danger-600' },
}

export default function AlertBanner({ kind = 'info', title, children, icon, action, onDismiss, className }: AlertBannerProps) {
  const { icon: Icon, box, iconColor, title: titleColor } = styles[kind]

  return (
    <div
      role={kind === 'error' || kind === 'warning' ? 'alert' : 'status'}
      className={cn('flex w-full flex-col gap-3 rounded-[12px] border px-4 py-3.5 sm:flex-row sm:items-center', box, className)}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className={cn('mt-0.5 shrink-0 [&_svg]:size-5', iconColor)}>{icon ?? <Icon strokeWidth={ICON_STROKE} aria-hidden />}</span>
        <div className="min-w-0 flex-1">
          {title && <p className={cn('body-large font-semibold', titleColor)}>{title}</p>}
          {children && <div className="body-small text-neutral-800">{children}</div>}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar alerta"
            title="Fechar"
            className="-mt-1 -mr-2 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-black/5 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-primary-300 sm:hidden"
          >
            <X strokeWidth={ICON_STROKE} className="size-[18px]" />
          </button>
        )}
      </div>
      {(action || onDismiss) && (
        <div className="flex shrink-0 items-center gap-2 pl-8 sm:pl-0">
          {action}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Fechar alerta"
              title="Fechar"
              className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-black/5 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-primary-300 sm:flex"
            >
              <X strokeWidth={ICON_STROKE} className="size-[18px]" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
