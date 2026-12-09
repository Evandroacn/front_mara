// Tipos de domínio compartilhados entre services, contextos e páginas.

export type UserRole = 'admin' | 'bolsista' | 'ex-bolsista'

/** Estado de sessão da aplicação. */
export type SessionRole = 'public' | 'bolsista' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatarUrl?: string
  phone?: string
  matricula?: string
  active: boolean
  course?: string
  joinedAt: string
}

export interface AuthSession {
  token: string
  user: User
  expiresAt: string
}

export type ActivityStatus = 'rascunho' | 'em_revisao' | 'devolvida' | 'publicada' | 'arquivada'

export type ActivityType = 'Desplugada' | 'Plugada'

export type SchoolLevel = 'Educação Infantil' | 'Anos Iniciais' | 'Anos Finais' | 'Ensino Médio'

export interface Attachment {
  id: string
  name: string
  sizeBytes: number
  mimeType: string
  url: string
  uploadedAt: string
}

export interface Activity {
  id: string
  title: string
  summary: string
  description: string
  type: ActivityType
  subjects: string[]
  schoolLevels: SchoolLevel[]
  bnccCodes: string[]
  relatedContents: string[]
  durationMinutes: number
  coverUrl?: string
  materials: string[]
  objectives: string[]
  authorId: string
  authorName: string
  status: ActivityStatus
  reviewNotes?: string
  attachments: Attachment[]
  createdAt: string
  updatedAt: string
  /** Data do último envio para revisão. */
  submittedAt?: string
  publishedAt?: string
  deletedAt?: string
  sequence?: string
  pillars?: string[]
  /** Comentários de revisão associados a cada bloco avaliável (S013). */
  fieldComments?: Record<string, string>
  reviewedByName?: string
  reviewedAt?: string
}

export type ActivityInput = Partial<
  Omit<Activity, 'id' | 'authorId' | 'authorName' | 'status' | 'attachments' | 'createdAt' | 'updatedAt'>
>

export type HistoryAction =
  | 'criada'
  | 'editada'
  | 'enviada_revisao'
  | 'aprovada'
  | 'devolvida'
  | 'despublicada'
  | 'arquivada'
  | 'reativada'
  | 'excluida'
  | 'anexo_adicionado'

export interface ActivityHistoryEntry {
  id: string
  activityId: string
  action: HistoryAction
  actorName: string
  at: string
  note?: string
}

export interface EditLock {
  activityId: string
  lockedById: string
  lockedByName: string
  lockedAt: string
  expiresAt: string
}

export interface PublicActivityFilters {
  search?: string
  types?: ActivityType[]
  subjects?: string[]
  schoolLevels?: SchoolLevel[]
  bnccCodes?: string[]
  durationMinutes?: number[]
  pillars?: string[]
}

export interface InternalActivityFilters extends PublicActivityFilters {
  statuses?: ActivityStatus[]
  authorId?: string
}

export type ReviewDecision = 'aprovar' | 'devolver'

export type InviteStatus = 'pendente' | 'aceito' | 'expirado' | 'cancelado'

export interface Invite {
  id: string
  name?: string
  email: string
  role: Exclude<UserRole, 'ex-bolsista'>
  status: InviteStatus
  token: string
  invitedByName: string
  sentAt: string
  expiresAt: string
}

export type NotificationKind = 'info' | 'success' | 'warning' | 'error'

/** Evento de atividade que originou a notificação (define a cor do indicador). */
export type ActivityEvent = 'publicada' | 'submetida' | 'editada' | 'devolvida' | 'criada' | 'arquivada'

export interface AppNotification {
  id: string
  userId: string
  kind: NotificationKind
  event?: ActivityEvent
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

export interface Paginated<T> {
  items: T[]
  total: number
}
