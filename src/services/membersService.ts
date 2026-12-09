import type { User, UserRole } from '@/types'
import { ApiError, mockRequest } from './http'
import { users } from './mockDb'

export interface MemberFilters {
  search?: string
  roles?: UserRole[]
  active?: boolean
}

export const membersService = {
  /**
   * Lista membros do projeto (orientadora, bolsistas e ex-bolsistas).
   * GET /api/members?search=&roles=&active=
   */
  listMembers(filters: MemberFilters = {}): Promise<User[]> {
    return mockRequest(() => {
      const q = filters.search?.trim().toLowerCase()
      return users.filter(
        (u) =>
          (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
          (!filters.roles?.length || filters.roles.includes(u.role)) &&
          (filters.active === undefined || u.active === filters.active),
      )
    })
  },

  /**
   * Ativa ou desativa o acesso de um membro. Bolsistas desativados viram ex-bolsistas.
   * PATCH /api/members/:id/status
   */
  toggleMemberStatus(memberId: string): Promise<User> {
    return mockRequest(() => {
      const user = users.find((u) => u.id === memberId)
      if (!user) throw new ApiError(404, 'MEMBER_NOT_FOUND', 'Membro não encontrado.')
      if (user.role === 'admin') throw new ApiError(403, 'FORBIDDEN', 'Não é possível desativar a orientadora.')
      user.active = !user.active
      user.role = user.active ? 'bolsista' : 'ex-bolsista'
      return user
    })
  },
}

export default membersService
