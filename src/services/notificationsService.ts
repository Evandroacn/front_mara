import type { AppNotification } from '@/types'
import { ApiError, mockRequest } from './http'
import { notifications } from './mockDb'

export const notificationsService = {
  /**
   * Lista notificações do usuário logado (mais recentes primeiro).
   * GET /api/notifications
   */
  listNotifications(userId: string): Promise<AppNotification[]> {
    return mockRequest(() =>
      notifications
        .filter((n) => n.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    )
  },

  /**
   * Marca uma notificação como lida.
   * PATCH /api/notifications/:id/read
   */
  markAsRead(id: string): Promise<AppNotification> {
    return mockRequest(() => {
      const notification = notifications.find((n) => n.id === id)
      if (!notification) throw new ApiError(404, 'NOTIFICATION_NOT_FOUND', 'Notificação não encontrada.')
      notification.read = true
      return notification
    }, [100, 250])
  },

  /**
   * Marca todas as notificações do usuário como lidas.
   * PATCH /api/notifications/read-all
   */
  markAllAsRead(userId: string): Promise<void> {
    return mockRequest(() => {
      notifications.filter((n) => n.userId === userId).forEach((n) => (n.read = true))
    })
  },
}

export default notificationsService
