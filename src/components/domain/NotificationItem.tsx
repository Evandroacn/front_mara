import { ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StatusDot, { type StatusTone } from '@/components/ui/StatusDot'
import type { ActivityEvent, AppNotification } from '@/types'
import { cn } from '@/lib/cn'
import { formatDayMonthTime } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

/** Cor do indicador por tipo de evento. */
export const EVENT_META: Record<ActivityEvent, { tone: StatusTone; label: string }> = {
  publicada: { tone: 'success', label: 'Publicada' },
  submetida: { tone: 'warning', label: 'Submetida para revisão' },
  editada: { tone: 'amber', label: 'Editada' },
  devolvida: { tone: 'danger', label: 'Devolvida com comentários' },
  criada: { tone: 'info', label: 'Criada' },
  arquivada: { tone: 'muted', label: 'Arquivada' },
}

export interface NotificationItemProps {
  notification: AppNotification
  /** Chamado ao clicar em uma notificação não lida, antes de navegar. */
  onMarkAsRead?: (notification: AppNotification) => void
  /** Substitui a navegação padrão para `notification.link`. */
  onOpen?: (notification: AppNotification) => void
  className?: string
}

export default function NotificationItem({ notification, onMarkAsRead, onOpen, className }: NotificationItemProps) {
  const navigate = useNavigate()
  const meta = EVENT_META[notification.event ?? 'criada']
  const unread = !notification.read

  const handleClick = () => {
    if (unread) onMarkAsRead?.(notification)
    if (onOpen) onOpen(notification)
    else if (notification.link) navigate(notification.link)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${unread ? 'Não lida: ' : ''}${notification.title}. ${notification.message}`}
      className={cn(
        'group relative flex w-full cursor-pointer items-center gap-3 rounded-[12px] border px-4 py-3.5 text-left sm:gap-4',
        'transition-[background-color,border-color,box-shadow] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
        unread
          ? 'border-primary-300 bg-primary-100 shadow-[inset_3px_0_0_var(--color-primary-600)] hover:bg-[#dfe3ee]'
          : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50',
      )}
    >
      <StatusDot tone={meta.tone} label={meta.label} className="shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn('body-small', unread ? 'font-semibold text-primary-800' : 'text-neutral-800')}>
          {notification.title}
        </span>
        <span className={cn('line-clamp-2 body-small', unread ? 'font-medium text-neutral-800' : 'text-neutral-600')}>
          {notification.message}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <time dateTime={notification.createdAt} className={cn('text-caption whitespace-nowrap', unread ? 'font-semibold text-primary-600' : 'text-neutral-600')}>
          {formatDayMonthTime(notification.createdAt)}
        </time>
        {unread && <span aria-hidden className="size-2 rounded-full bg-primary-600 sm:order-first" />}
      </span>
      <ChevronRight
        strokeWidth={ICON_STROKE}
        aria-hidden
        className="size-5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-600"
      />
    </button>
  )
}
