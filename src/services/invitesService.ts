import type { Invite } from '@/types'
import { ApiError, daysFromNow, mockRequest, nowIso, uid } from './http'
import { invites, users } from './mockDb'

const INVITE_DAYS = 3

function getOrThrow(id: string): Invite {
  const invite = invites.find((i) => i.id === id)
  if (!invite) throw new ApiError(404, 'INVITE_NOT_FOUND', 'Convite não encontrado.')
  return invite
}

export const invitesService = {
  /**
   * Lista convites enviados.
   * GET /api/invites
   */
  listInvites(): Promise<Invite[]> {
    return mockRequest(() => {
      // Atualiza convites vencidos antes de listar.
      invites.forEach((i) => {
        if (i.status === 'pendente' && new Date(i.expiresAt) < new Date()) i.status = 'expirado'
      })
      return [...invites]
    })
  },

  /**
   * Envia um convite por e-mail com validade de 3 dias.
   * POST /api/invites
   */
  sendInvite(
    email: string,
    invitedByName: string,
    role: Invite['role'] = 'bolsista',
    name?: string,
  ): Promise<Invite> {
    return mockRequest(() => {
      const normalized = email.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        throw new ApiError(422, 'INVALID_EMAIL', 'Informe um e-mail válido.')
      }
      if (users.some((u) => u.active && u.email.toLowerCase() === normalized)) {
        throw new ApiError(409, 'ALREADY_MEMBER', 'Este e-mail já pertence a um membro ativo do projeto.')
      }
      if (
        invites.some(
          (i) => i.email.toLowerCase() === normalized && i.status === 'pendente' && new Date(i.expiresAt) >= new Date(),
        )
      ) {
        throw new ApiError(
          409,
          'INVITE_PENDING',
          'Já existe um convite pendente válido para este e-mail. Use a opção de reenviar na aba Gerenciar Convites.',
        )
      }
      const invite: Invite = {
        id: uid('inv'),
        name: name?.trim() || undefined,
        email: normalized,
        role,
        status: 'pendente',
        token: uid('convite'),
        invitedByName,
        sentAt: nowIso(),
        expiresAt: daysFromNow(INVITE_DAYS),
      }
      invites.unshift(invite)
      return invite
    })
  },

  /**
   * Reenvia um convite pendente ou expirado, invalidando o token anterior e iniciando novo prazo de 3 dias.
   * POST /api/invites/:id/resend
   */
  resendInvite(id: string): Promise<Invite> {
    return mockRequest(() => {
      const invite = getOrThrow(id)
      if (invite.status === 'aceito') throw new ApiError(409, 'INVITE_USED', 'Convite já aceito.')
      invite.status = 'pendente'
      invite.token = uid('convite')
      invite.sentAt = nowIso()
      invite.expiresAt = daysFromNow(INVITE_DAYS)
      return invite
    })
  },

  /**
   * Cancela um convite pendente, invalidando seu link e alterando o status para expirado.
   * DELETE /api/invites/:id
   */
  cancelInvite(id: string): Promise<void> {
    return mockRequest(() => {
      const invite = getOrThrow(id)
      if (invite.status !== 'pendente') {
        throw new ApiError(409, 'INVALID_STATUS', 'Somente convites pendentes podem ser cancelados.')
      }
      invite.status = 'expirado'
      invite.token = uid('revogado')
    })
  },
}

export default invitesService