import type {
  Activity,
  ActivityHistoryEntry,
  ActivityInput,
  Attachment,
  EditLock,
  HistoryAction,
  InternalActivityFilters,
  Paginated,
  PublicActivityFilters,
  ReviewDecision,
  User,
} from '@/types'
import { ApiError, mockRequest, nowIso, uid } from './http'
import { activities, editLocks, history, notifications, users } from './mockDb'

/** Limite de upload por arquivo (25 MB). */
export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024
/** Limite acumulado de anexos por atividade (100 MB). */
export const MAX_TOTAL_ATTACHMENT_BYTES = 100 * 1024 * 1024
const LOCK_MINUTES = 15

type Actor = Pick<User, 'id' | 'name'>

function getOrThrow(id: string): Activity {
  const activity = activities.find((a) => a.id === id && !a.deletedAt)
  if (!activity) throw new ApiError(404, 'ACTIVITY_NOT_FOUND', 'Atividade não encontrada.')
  return activity
}

function log(activityId: string, action: HistoryAction, actor: Actor, note?: string) {
  history.unshift({ id: uid('h'), activityId, action, actorName: actor.name, at: nowIso(), note })
}

function matches(a: Activity, f: PublicActivityFilters): boolean {
  const q = f.search?.trim().toLowerCase()
  if (
    q &&
    ![a.title, a.summary, a.description, ...a.subjects, ...a.relatedContents, ...a.bnccCodes].some((t) =>
      t.toLowerCase().includes(q),
    )
  ) {
    return false
  }
  if (f.types?.length && !f.types.includes(a.type)) return false
  if (f.subjects?.length && !a.subjects.some((s) => f.subjects!.includes(s))) return false
  if (f.schoolLevels?.length && !a.schoolLevels.some((s) => f.schoolLevels!.includes(s))) return false
  if (f.bnccCodes?.length && !a.bnccCodes.some((c) => f.bnccCodes!.includes(c))) return false
  if (f.durationMinutes?.length && !f.durationMinutes.includes(a.durationMinutes)) return false
  if (f.pillars?.length) {
    const haystack = [a.title, a.summary, a.description, ...a.subjects, ...a.relatedContents].join(' ').toLowerCase()
    const matchesAllPillars = f.pillars.every((pillar) => haystack.includes(pillar.toLowerCase()))
    if (!matchesAllPillars) return false
  }
  return true
}

function assertNotLockedByOther(activityId: string, actor: Actor) {
  const lock = editLocks.find((l) => l.activityId === activityId && new Date(l.expiresAt) > new Date())
  if (lock && lock.lockedById !== actor.id) {
    throw new ApiError(423, 'ACTIVITY_LOCKED', `Atividade em edição por ${lock.lockedByName}.`)
  }
}

export const activitiesService = {
  /**
   * Lista atividades publicadas no catálogo público.
   * GET /api/activities?search=&types=&subjects=&schoolLevels=&bnccCodes=
   */
  listPublic(filters: PublicActivityFilters = {}): Promise<Paginated<Activity>> {
    return mockRequest(() => {
      const items = activities.filter((a) => !a.deletedAt && a.status === 'publicada' && matches(a, filters))
      return { items, total: items.length }
    })
  },

  /**
   * Lista atividades do painel interno (todas as situações).
   * GET /api/admin/activities?statuses=&authorId=
   */
  listInternal(filters: InternalActivityFilters = {}): Promise<Paginated<Activity>> {
    return mockRequest(() => {
      const items = activities.filter(
        (a) =>
          !a.deletedAt &&
          matches(a, filters) &&
          (!filters.statuses?.length || filters.statuses.includes(a.status)) &&
          (!filters.authorId || a.authorId === filters.authorId),
      )
      return { items, total: items.length }
    })
  },

  /**
   * Obtém os detalhes de uma atividade.
   * GET /api/activities/:id
   */
  getById(id: string): Promise<Activity> {
    return mockRequest(() => getOrThrow(id))
  },

  /**
   * Cria um novo rascunho.
   * POST /api/activities
   */
  createDraft(data: ActivityInput, author: Actor): Promise<Activity> {
    return mockRequest(() => {
      const now = nowIso()
      const activity: Activity = {
        id: uid('atv'),
        title: data.title ?? 'Nova atividade',
        summary: data.summary ?? '',
        description: data.description ?? '',
        type: data.type ?? 'Desplugada',
        subjects: data.subjects ?? [],
        schoolLevels: data.schoolLevels ?? [],
        bnccCodes: data.bnccCodes ?? [],
        relatedContents: data.relatedContents ?? [],
        durationMinutes: data.durationMinutes ?? 50,
        coverUrl: data.coverUrl,
        sequence: data.sequence,
        pillars: data.pillars ?? [],
        materials: data.materials ?? [],
        objectives: data.objectives ?? [],
        authorId: author.id,
        authorName: author.name,
        status: 'rascunho',
        attachments: [],
        createdAt: now,
        updatedAt: now,
      }
      activities.unshift(activity)
      log(activity.id, 'criada', author)
      return activity
    })
  },

  /**
   * Atualiza campos de uma atividade.
   * PATCH /api/activities/:id
   */
  updateActivity(id: string, data: ActivityInput, actor: Actor): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      assertNotLockedByOther(id, actor)
      Object.assign(activity, data, { updatedAt: nowIso() })
      log(id, 'editada', actor)
      return activity
    })
  },

  /**
   * Envia a atividade para revisão da orientadora e notifica todos os administradores.
   * POST /api/activities/:id/submit
   */
  submitForReview(id: string, actor: Actor): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      if (!['rascunho', 'devolvida'].includes(activity.status)) {
        throw new ApiError(409, 'INVALID_STATUS', 'Somente rascunhos ou devolvidas podem ser enviadas.')
      }
      const now = nowIso()
      activity.status = 'em_revisao'
      activity.updatedAt = now
      activity.submittedAt = now
      log(id, 'enviada_revisao', actor)

      users
        .filter((u) => u.role === 'admin' && u.active)
        .forEach((admin) => {
          notifications.unshift({
            id: uid('notif'),
            userId: admin.id,
            kind: 'warning',
            event: 'submetida',
            title: 'Nova atividade para revisão',
            message: `${actor.name} submeteu "${activity.title}" para avaliação.`,
            read: false,
            createdAt: now,
            link: `/painel/atividade/${activity.id}/revisar`,
          })
        })

      return activity
    })
  },

  /**
   * Aprova (publica) ou devolve uma atividade em revisão com comentários por campo.
   * POST /api/activities/:id/review
   */
  reviewActivity(
    id: string,
    decision: ReviewDecision,
    reviewer: Actor,
    notes?: string,
    fieldComments?: Record<string, string>,
  ): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      if (activity.status !== 'em_revisao') {
        throw new ApiError(409, 'INVALID_STATUS', 'A atividade não está em revisão.')
      }

      const cleanedComments = Object.fromEntries(
        Object.entries(fieldComments ?? {})
          .map(([k, v]) => [k, v.trim()])
          .filter(([, v]) => Boolean(v)),
      )
      const hasFieldComments = Object.keys(cleanedComments).length > 0

      if (decision === 'devolver' && !hasFieldComments && !notes?.trim()) {
        throw new ApiError(422, 'NOTES_REQUIRED', 'Adicione ao menos um comentário em um campo avaliável.')
      }

      const now = nowIso()
      activity.status = decision === 'aprovar' ? 'publicada' : 'devolvida'
      activity.reviewNotes = decision === 'devolver' ? notes?.trim() || undefined : undefined
      activity.fieldComments = decision === 'devolver' ? cleanedComments : undefined
      activity.reviewedByName = reviewer.name
      activity.reviewedAt = now
      activity.publishedAt = decision === 'aprovar' ? now : activity.publishedAt
      activity.updatedAt = now

      const summaryNote =
        decision === 'devolver'
          ? [
              notes?.trim(),
              ...Object.entries(cleanedComments).map(([field, text]) => `[${field}] ${text}`),
            ]
              .filter(Boolean)
              .join(' · ')
          : notes?.trim() || 'Atividade aprovada e publicada no catálogo.'

      log(id, decision === 'aprovar' ? 'aprovada' : 'devolvida', reviewer, summaryNote)

      const recipients = new Set(
        users.filter((u) => u.active && (u.id === activity.authorId || u.role === 'bolsista')).map((u) => u.id),
      )
      recipients.forEach((userId) => {
        notifications.unshift({
          id: uid('notif'),
          userId,
          kind: decision === 'aprovar' ? 'success' : 'error',
          event: decision === 'aprovar' ? 'publicada' : 'devolvida',
          title: decision === 'aprovar' ? 'Atividade publicada' : 'Atividade devolvida para ajustes',
          message:
            decision === 'aprovar'
              ? `${reviewer.name} publicou a atividade "${activity.title}".`
              : `${reviewer.name} devolveu "${activity.title}" com comentários de revisão.`,
          read: false,
          createdAt: now,
          link: decision === 'aprovar' ? `/atividade/${activity.id}` : `/painel/atividade/${activity.id}/editar`,
        })
      })

      return activity
    })
  },

  /**
   * Remove a atividade do catálogo público, voltando para rascunho.
   * POST /api/activities/:id/unpublish
   */
  unpublish(id: string, actor: Actor): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      activity.status = 'rascunho'
      activity.updatedAt = nowIso()
      log(id, 'despublicada', actor)
      return activity
    })
  },

  /**
   * Arquiva a atividade.
   * POST /api/activities/:id/archive
   */
  archive(id: string, actor: Actor): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      activity.status = 'arquivada'
      activity.updatedAt = nowIso()
      log(id, 'arquivada', actor)
      return activity
    })
  },

  /**
   * Reativa uma atividade arquivada como rascunho.
   * POST /api/activities/:id/reactivate
   */
  reactivate(id: string, actor: Actor): Promise<Activity> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      if (activity.status !== 'arquivada') throw new ApiError(409, 'INVALID_STATUS', 'A atividade não está arquivada.')
      activity.status = 'rascunho'
      activity.updatedAt = nowIso()
      log(id, 'reativada', actor)
      return activity
    })
  },

  /**
   * Exclusão lógica (soft delete).
   * DELETE /api/activities/:id
   */
  softDelete(id: string, actor: Actor): Promise<void> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      activity.deletedAt = nowIso()
      log(id, 'excluida', actor)
    })
  },

  /**
   * Histórico de ações de uma atividade.
   * GET /api/activities/:id/history
   */
  getHistory(id: string): Promise<ActivityHistoryEntry[]> {
    return mockRequest(() => history.filter((h) => h.activityId === id))
  },

  /**
   * Obtém (ou renova) o bloqueio de edição simultânea.
   * POST /api/activities/:id/lock
   */
  acquireEditLock(id: string, actor: Actor): Promise<EditLock> {
    return mockRequest(() => {
      getOrThrow(id)
      assertNotLockedByOther(id, actor)
      const now = new Date()
      const lock: EditLock = {
        activityId: id,
        lockedById: actor.id,
        lockedByName: actor.name,
        lockedAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + LOCK_MINUTES * 60_000).toISOString(),
      }
      const index = editLocks.findIndex((l) => l.activityId === id)
      if (index >= 0) editLocks.splice(index, 1)
      editLocks.push(lock)
      return lock
    }, [120, 250])
  },

  /**
   * Libera o bloqueio de edição.
   * DELETE /api/activities/:id/lock
   */
  releaseEditLock(id: string, actor: Actor): Promise<void> {
    return mockRequest(() => {
      const index = editLocks.findIndex((l) => l.activityId === id && l.lockedById === actor.id)
      if (index >= 0) editLocks.splice(index, 1)
    }, [100, 200])
  },

  /**
   * Envia um anexo (multipart/form-data).
   * POST /api/activities/:id/attachments
   */
  uploadAttachment(id: string, file: File, actor: Actor): Promise<Attachment> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      if (file.size > MAX_ATTACHMENT_BYTES) {
        throw new ApiError(413, 'FILE_TOO_LARGE', 'O arquivo excede o limite de 25 MB.')
      }
      const used = activity.attachments.reduce((sum, a) => sum + a.sizeBytes, 0)
      if (used + file.size > MAX_TOTAL_ATTACHMENT_BYTES) {
        throw new ApiError(413, 'TOTAL_TOO_LARGE', 'Os anexos desta atividade excedem o limite de 100 MB.')
      }
      const attachment: Attachment = {
        id: uid('anx'),
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        url: URL.createObjectURL(file),
        uploadedAt: nowIso(),
      }
      activity.attachments.push(attachment)
      log(id, 'anexo_adicionado', actor, file.name)
      return attachment
    }, [600, 1200])
  },

  /**
   * Baixa um anexo específico.
   * GET /api/activities/:id/attachments/:attachmentId/download
   */
  downloadAttachment(id: string, attachmentId: string): Promise<{ url: string; fileName: string }> {
    return mockRequest(() => {
      const attachment = getOrThrow(id).attachments.find((a) => a.id === attachmentId)
      if (!attachment) throw new ApiError(404, 'ATTACHMENT_NOT_FOUND', 'Anexo não encontrado.')
      return { url: attachment.url, fileName: attachment.name }
    })
  },

  /**
   * Baixa todos os anexos em um único .zip.
   * GET /api/activities/:id/attachments/zip
   */
  downloadAllZip(id: string): Promise<{ url: string; fileName: string }> {
    return mockRequest(() => {
      const activity = getOrThrow(id)
      if (!activity.attachments.length) throw new ApiError(404, 'NO_ATTACHMENTS', 'Esta atividade não possui anexos.')
      return { url: `/mock/anexos/${id}.zip`, fileName: `${id}-anexos.zip` }
    }, [700, 1200])
  },
}

export default activitiesService
