import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import NotificationItem from '@/components/domain/NotificationItem'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { notificationsService } from '@/services/notificationsService'
import type { AppNotification } from '@/types'
import { ICON_STROKE } from '@/lib/icons'

export default function NotificationsBell() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const load = useCallback(() => {
    if (!user) return
    setLoading(true)
    setError(false)
    notificationsService
      .listNotifications(user.id)
      .then(setItems)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const unreadCount = items.filter((n) => !n.read).length

  const handleOpenModal = () => {
    setOpen(true)
    load()
  }

  const handleMarkAsRead = async (notification: AppNotification) => {
    setItems((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))
    try {
      await notificationsService.markAsRead(notification.id)
    } catch {
      load()
    }
  }

  const handleOpenNotification = (notification: AppNotification) => {
    setOpen(false)
    if (notification.link) navigate(notification.link)
  }

  const handleMarkAllAsRead = async () => {
    if (!user || unreadCount === 0) return
    setMarkingAll(true)
    try {
      await notificationsService.markAllAsRead(user.id)
      setItems((prev) => prev.map((n) => ({ ...n, read: true })))
      toast.info('Todas as notificações foram marcadas como lidas.')
    } catch {
      toast.error('Não foi possível atualizar as notificações.')
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <>
      <div className="relative inline-flex shrink-0">
        <IconButton
        label="Notificações"
        icon={<Bell strokeWidth={ICON_STROKE} />}
        size="lg"
        badgeCount={unreadCount}
        onClick={handleOpenModal}
      />
        {unreadCount > 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-500 px-1 text-caption font-bold text-on-secondary ring-2 ring-neutral-100"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Caixa de notificações"
        description={
          unreadCount > 0
            ? `Você possui ${unreadCount} notificação(ões) não lida(s).`
            : 'Você está em dia com as atualizações do projeto.'
        }
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            {unreadCount > 0 ? (
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<CheckCheck strokeWidth={ICON_STROKE} />}
                isLoading={markingAll}
                onClick={handleMarkAllAsRead}
              >
                Marcar todas como lidas
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={() => setOpen(false)}>Fechar</Button>
          </div>
        }
      >
        {error ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar as notificações"
            action={
              <Button size="sm" variant="outline" onClick={load}>
                Tentar novamente
              </Button>
            }
          >
            Tente novamente em instantes.
          </AlertBanner>
        ) : loading && items.length === 0 ? (
          <div className="flex flex-col gap-3 py-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={`notif-skel-${i}`} className="h-16 animate-pulse rounded-[12px] bg-primary-100" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center body-medium text-neutral-600">Nenhuma notificação por enquanto.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkAsRead={handleMarkAsRead}
                onOpen={handleOpenNotification}
              />
            ))}
            <p className="pt-3 text-center body-small text-neutral-600">Não há mais notificações.</p>
          </div>
        )}
      </Modal>
    </>
  )
}