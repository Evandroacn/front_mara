import { ChevronRight } from 'lucide-react'
import type { AppNotification } from '@/types'
import { cn } from '@/lib/cn'
import { formatDayMonthTime } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

export interface NotificationItemProps {
  notification: AppNotification
  onMarkAsRead?: (notification: AppNotification) => void
  onOpen?: (notification: AppNotification) => void
  className?: string
}

export default function NotificationItem({ notification, onMarkAsRead, onOpen, className }: NotificationItemProps) {
  const unread = !notification.read

  const handleClick = () => {
    if (unread) onMarkAsRead?.(notification)
    onOpen?.(notification)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-colors duration-150 outline-none',
        'focus-visible:ring-2 focus-visible:ring-primary-300',
        unread
          ? 'border-neutral-300 bg-white shadow-xs hover:border-primary-300'
          : 'border-neutral-200/80 bg-neutral-200/45 hover:bg-neutral-200/65',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className={cn('body-small', unread ? 'font-semibold text-primary-900' : 'font-medium text-neutral-500')}>
          {notification.title}
        </p>
        <p className={cn('mt-0.5 body-small', unread ? 'text-neutral-700' : 'text-neutral-500')}>
          {notification.message}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 text-caption">
        <time
          dateTime={notification.createdAt}
          className={cn(unread ? 'font-medium text-primary-800' : 'text-neutral-400')}
        >
          {formatDayMonthTime(notification.createdAt)}
        </time>
        <ChevronRight
          strokeWidth={ICON_STROKE}
          className={cn(
            'size-4 transition-transform duration-150 group-hover:translate-x-0.5',
            unread ? 'text-primary-600' : 'text-neutral-400',
          )}
          aria-hidden
        />
      </div>
    </button>
  )
}