import type { AuthSession, User } from '@/types'
import { ApiError, daysFromNow, mockRequest, uid } from './http'
import { MOCK_PASSWORD, invites, resetTokens, users } from './mockDb'

const passwords = new Map<string, string>(users.map((u) => [u.id, MOCK_PASSWORD]))

function findActiveByEmail(email: string): User | undefined {
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
}

function createSession(user: User): AuthSession {
  return { token: uid('tok'), user, expiresAt: daysFromNow(7) }
}

export const authService = {
  /**
   * Autentica um membro com e-mail institucional e senha.
   * POST /api/auth/login
   */
  login(email: string, password: string): Promise<AuthSession> {
    return mockRequest(() => {
      const user = findActiveByEmail(email)
      if (!user || passwords.get(user.id) !== password) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.')
      }
      if (!user.active) {
        throw new ApiError(403, 'INACTIVE_USER', 'Sua conta está desativada. Entre em contato com a coordenação do projeto.')
      }
      return createSession(user)
    })
  },

  /**
   * Encerra a sessão atual.
   * POST /api/auth/logout
   */
  logout(): Promise<void> {
    return mockRequest(() => undefined, [150, 300])
  },

  /**
   * Envia e-mail com link de recuperação. Sempre responde com sucesso para não expor e-mails cadastrados (RNF-05).
   * POST /api/auth/forgot-password
   */
  forgotPassword(email: string): Promise<{ sent: true }> {
    return mockRequest(() => {
      const user = findActiveByEmail(email)
      if (user && user.active) resetTokens.set(uid('reset'), user.email)
      return { sent: true as const }
    })
  },

  /**
   * Valida se o token de redefinição ainda existe e não foi utilizado.
   * GET /api/auth/reset-password/:token/validate
   */
  validateResetToken(token: string): Promise<{ valid: true }> {
    return mockRequest(() => {
      const email = resetTokens.get(token)
      const user = email ? findActiveByEmail(email) : undefined
      if (!user || !user.active) {
        throw new ApiError(400, 'INVALID_TOKEN', 'Este link de redefinição expirou ou já foi utilizado.')
      }
      return { valid: true as const }
    })
  },

  /**
   * Redefine a senha a partir do token enviado por e-mail.
   * POST /api/auth/reset-password/:token
   */
  resetPassword(token: string, newPassword: string): Promise<void> {
    return mockRequest(() => {
      const email = resetTokens.get(token)
      const user = email ? findActiveByEmail(email) : undefined
      if (!user) throw new ApiError(400, 'INVALID_TOKEN', 'Link de recuperação inválido ou expirado.')
      passwords.set(user.id, newPassword)
      resetTokens.delete(token)
    })
  },

  /**
   * Valida um token de convite e devolve o e-mail bloqueado para cadastro.
   * GET /api/invites/validate/:token
   */
  validateInviteToken(token: string): Promise<{ email: string; name?: string; role: User['role'] }> {
    return mockRequest(() => {
      const invite = invites.find((i) => i.token === token)
      if (!invite) throw new ApiError(404, 'INVITE_NOT_FOUND', 'Convite não encontrado.')
      if (invite.status === 'expirado' || invite.status === 'cancelado' || new Date(invite.expiresAt) < new Date()) {
        throw new ApiError(410, 'INVITE_EXPIRED', 'Este link de convite expirou ou foi invalidado. Solicite um novo convite à coordenação do projeto.')
      }
      if (invite.status !== 'pendente') {
        throw new ApiError(409, 'INVITE_USED', 'Este link de convite já foi utilizado.')
      }
      return { email: invite.email, name: invite.name, role: invite.role }
    })
  },

  /**
   * Conclui o cadastro de um convidado e ativa a conta com perfil Bolsista.
   * POST /api/auth/register/:token
   */
  completeRegistration(
    token: string,
    data: { name: string; phone?: string; matricula?: string; password: string; avatarUrl?: string },
  ): Promise<AuthSession> {
    return mockRequest(() => {
      const invite = invites.find((i) => i.token === token && i.status === 'pendente')
      if (!invite || new Date(invite.expiresAt) < new Date()) {
        throw new ApiError(400, 'INVALID_INVITE', 'Convite inválido ou expirado.')
      }
      const user: User = {
        id: uid('u'),
        name: data.name.trim(),
        email: invite.email,
        phone: data.phone?.trim(),
        matricula: data.matricula?.trim(),
        role: invite.role,
        avatarUrl: data.avatarUrl,
        active: true,
        joinedAt: new Date().toISOString(),
      }
      users.push(user)
      passwords.set(user.id, data.password)
      invite.status = 'aceito'
      return createSession(user)
    })
  },

  /**
   * Atualiza dados cadastrais do perfil.
   * PATCH /api/users/me
   */
  updateProfile(userId: string, data: Pick<Partial<User>, 'name' | 'avatarUrl' | 'course' | 'phone' | 'matricula'>): Promise<User> {
    return mockRequest(() => {
      const user = users.find((u) => u.id === userId)
      if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'Usuário não encontrado.')
      Object.assign(user, data)
      return user
    })
  },

  /**
   * Altera o e-mail após confirmar a senha atual.
   * PATCH /api/users/me/email
   */
  changeEmail(userId: string, newEmail: string, currentPassword: string): Promise<User> {
    return mockRequest(() => {
      const user = users.find((u) => u.id === userId)
      if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'Usuário não encontrado.')
      if (passwords.get(userId) !== currentPassword) throw new ApiError(401, 'WRONG_PASSWORD', 'Senha atual incorreta.')
      if (findActiveByEmail(newEmail)) throw new ApiError(409, 'EMAIL_IN_USE', 'Este e-mail já está em uso.')
      user.email = newEmail.trim()
      return user
    })
  },

  /**
   * Altera a senha do usuário logado.
   * PATCH /api/users/me/password
   */
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    return mockRequest(() => {
      if (passwords.get(userId) !== currentPassword) throw new ApiError(401, 'WRONG_PASSWORD', 'Senha atual incorreta.')
      if (newPassword.length < 8) throw new ApiError(422, 'WEAK_PASSWORD', 'A nova senha deve ter ao menos 8 caracteres.')
      passwords.set(userId, newPassword)
    })
  },

  /** Usado apenas pelo switcher de desenvolvimento para obter um usuário mock por papel. */
  getMockUserByRole(role: 'admin' | 'bolsista'): User {
    return structuredClone(users.find((u) => u.role === role && u.active)!)
  },

  /** Apenas para testes locais antes do backend: devolve contas do mockDb para preenchimento rápido no Login. */
  getDemoCredentials() {
    return {
      admin: users.find((u) => u.role === 'admin' && u.active),
      activeBolsista: users.find((u) => u.role === 'bolsista' && u.active),
      inactiveBolsista: users.find((u) => !u.active),
      password: MOCK_PASSWORD,
    }
  },

  /** Apenas para testes locais: cria um token válido em memória para simular o clique no link do e-mail. */
  createDemoResetToken(email?: string): string {
    const target = (email && findActiveByEmail(email)) || users.find((u) => u.active)
    const token = uid('reset')
    if (target) resetTokens.set(token, target.email)
    return token
  },
}

export default authService