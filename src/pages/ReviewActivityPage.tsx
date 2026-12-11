import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Clock,
  CornerUpLeft,
  MessageSquarePlus,
} from 'lucide-react'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import ActivityCover from '@/components/domain/ActivityCover'
import { AttachmentListItem } from '@/components/domain/FileUpload'
import { MarkdownRenderer } from '@/components/domain/Markdown'
import { HistoryTimelineItem, ReviewCommentBox, historyEntryToItem } from '@/components/domain/ReviewAndHistory'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import Tag from '@/components/ui/Tag'
import Textarea from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService } from '@/services/activitiesService'
import type { Activity, ActivityHistoryEntry, Attachment } from '@/types'
import { formatFullDateTime } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

type EvaluableField =
  | 'informacoes_iniciais'
  | 'parametros'
  | 'conteudo'
  | 'plano_de_aula'
  | 'arquivos_e_materiais'

const FIELD_LABELS: Record<EvaluableField, string> = {
  informacoes_iniciais: 'Informações Iniciais',
  parametros: 'Parâmetros de Aplicação',
  conteudo: 'Conteúdo e BNCC',
  plano_de_aula: 'Plano de Aula',
  arquivos_e_materiais: 'Arquivos e Materiais',
}

function triggerDownload(url: string, fileName: string) {
  if (!url || url.startsWith('/mock/')) return
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export default function ReviewActivityPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const toast = useToast()

  const [activity, setActivity] = useState<Activity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [openBoxes, setOpenBoxes] = useState<Record<EvaluableField, boolean>>({
    informacoes_iniciais: false,
    parametros: false,
    conteudo: false,
    plano_de_aula: false,
    arquivos_e_materiais: false,
  })
  const [fieldComments, setFieldComments] = useState<Record<EvaluableField, string>>({
    informacoes_iniciais: '',
    parametros: '',
    conteudo: '',
    plano_de_aula: '',
    arquivos_e_materiais: '',
  })
  const [generalComment, setGeneralComment] = useState('')
  const [returnError, setReturnError] = useState<string | null>(null)
  const [returning, setReturning] = useState(false)
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  const [approving, setApproving] = useState(false)
  const [downloadingAll, setDownloadingAll] = useState(false)

  // Modal de Histórico
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyItems, setHistoryItems] = useState<ActivityHistoryEntry[] | null>(null)

  useEffect(() => {
    if (!isAdmin && id) {
      navigate(`/atividade/${id}`, { replace: true })
    }
  }, [isAdmin, id, navigate])

  useEffect(() => {
    if (!id || !isAdmin) return
    setLoading(true)
    setError(null)
    activitiesService
      .getById(id)
      .then((data) => {
        if (data.status !== 'em_revisao') {
          toast.info('Esta atividade não está com status Em revisão.')
          navigate(`/atividade/${data.id}`, { replace: true })
          return
        }
        setActivity(data)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Atividade não encontrada.'))
      .finally(() => setLoading(false))
  }, [id, isAdmin, navigate, toast])

  const filledFieldComments = Object.entries(fieldComments).reduce<Record<string, string>>((acc, [key, value]) => {
    if (value.trim()) acc[key] = value.trim()
    return acc
  }, {})

  const filledCommentsCount = Object.keys(filledFieldComments).length

  const updateFieldComment = (field: EvaluableField, value: string) => {
    setFieldComments((prev) => ({ ...prev, [field]: value }))
    if (returnError) setReturnError(null)
  }

  const removeFieldComment = (field: EvaluableField) => {
    setFieldComments((prev) => ({ ...prev, [field]: '' }))
    setOpenBoxes((prev) => ({ ...prev, [field]: false }))
  }

  /** Devolve direto para ajustes sem abrir modal de confirmação. */
  const handleReturnForAdjustments = async () => {
    if (!activity || !user) return
    const hasGeneral = generalComment.trim().length > 0
    if (filledCommentsCount === 0 && !hasGeneral) {
      setReturnError(
        'Para devolver a atividade, adicione um comentário em algum bloco acima ou escreva um comentário geral.',
      )
      return
    }

    setReturnError(null)
    setReturning(true)
    try {
      await activitiesService.reviewActivity(
        activity.id,
        'devolver',
        { id: user.id, name: user.name },
        generalComment.trim() || undefined,
        filledCommentsCount > 0 ? filledFieldComments : undefined,
      )
      toast.success(
        'Atividade devolvida para ajustes',
        'A equipe foi notificada sobre os comentários de revisão.',
      )
      navigate('/painel', { replace: true })
    } catch (err) {
      toast.error('Erro ao devolver atividade', err instanceof Error ? err.message : 'Tente novamente.')
    } finally {
      setReturning(false)
    }
  }

  const handleApproveAndPublish = async () => {
    if (!activity || !user) return
    setApproving(true)
    try {
      await activitiesService.reviewActivity(
        activity.id,
        'aprovar',
        { id: user.id, name: user.name },
        generalComment.trim() || undefined,
      )
      setApproveModalOpen(false)
      toast.success(
        'Atividade aprovada e publicada!',
        `"${activity.title}" já está disponível no catálogo público.`,
      )
      navigate('/painel', { replace: true })
    } catch (err) {
      toast.error('Erro ao publicar atividade', err instanceof Error ? err.message : 'Tente novamente.')
    } finally {
      setApproving(false)
    }
  }

  const handleDownloadAttachment = async (file: Attachment) => {
    if (!activity) return
    try {
      const res = await activitiesService.downloadAttachment(activity.id, file.id)
      triggerDownload(res.url, res.fileName)
      toast.success('Download iniciado', `Baixando "${res.fileName}".`)
    } catch {
      toast.error('Arquivo corrompido ou indisponível para download')
    }
  }

  const handleDownloadAll = async () => {
    if (!activity) return
    setDownloadingAll(true)
    try {
      const res = await activitiesService.downloadAllZip(activity.id)
      triggerDownload(res.url, res.fileName)
      toast.success('Pacote .zip pronto', `Baixando "${res.fileName}".`)
    } catch {
      toast.error('Arquivo corrompido ou indisponível para download')
    } finally {
      setDownloadingAll(false)
    }
  }

  const openHistory = useCallback(() => {
    if (!activity) return
    setHistoryOpen(true)
    setHistoryItems(null)
    activitiesService
      .getHistory(activity.id)
      .then((entries) =>
        setHistoryItems([...entries].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())),
      )
      .catch(() => setHistoryItems([]))
  }, [activity])

  const renderCommentArea = (field: EvaluableField) => (
    <div className="mt-4 border-t border-neutral-200 pt-4">
      {openBoxes[field] ? (
        <ReviewCommentBox
          mode="editable"
          fieldLabel={FIELD_LABELS[field]}
          value={fieldComments[field]}
          onChange={(val) => updateFieldComment(field, val)}
          onRemove={() => removeFieldComment(field)}
        />
      ) : (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<MessageSquarePlus strokeWidth={ICON_STROKE} />}
          onClick={() => setOpenBoxes((prev) => ({ ...prev, [field]: true }))}
        >
          Adicionar comentário de ajuste em {FIELD_LABELS[field]}
        </Button>
      )}
    </div>
  )

  return (
    <InternalPageLayout>
      <div className="mx-auto flex w-full max-w-[980px] flex-col gap-6 pb-12">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <IconButton
              label="Voltar ao painel"
              icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
              size="lg"
              onClick={() => navigate('/painel')}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="title-h2 text-neutral-900">Revisão de Atividade</h1>
                <Badge variant="em_revisao" />
              </div>
              {activity && (
                <p className="mt-0.5 body-small text-neutral-600">
                  Submetida por <strong className="font-medium text-neutral-800">{activity.authorName}</strong> em{' '}
                  {formatFullDateTime(activity.submittedAt ?? activity.updatedAt)}
                </p>
              )}
            </div>
          </div>

          {activity && (
            <IconButton
              label="Histórico de alterações"
              icon={<Clock strokeWidth={ICON_STROKE} />}
              size="lg"
              onClick={openHistory}
            />
          )}
        </header>

        {loading ? (
          <div className="flex flex-col gap-5" aria-busy="true">
            <div className="h-64 animate-pulse rounded-[16px] bg-primary-100" />
            <div className="h-40 animate-pulse rounded-[16px] bg-primary-100" />
          </div>
        ) : error || !activity ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar a revisão"
            action={
              <Button size="sm" variant="primary" onClick={() => navigate('/painel')}>
                Voltar ao painel
              </Button>
            }
          >
            {error ?? 'Atividade indisponível.'}
          </AlertBanner>
        ) : (
          <>
            <section className="rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-7">
              <h2 className="mb-4 subtitle-h3 font-semibold text-primary-600">1. Informações Iniciais</h2>
              <div className="flex flex-col gap-4">
                <ActivityCover
                  src={activity.coverUrl}
                  type={activity.type}
                  alt={activity.title}
                  className="h-[200px] sm:h-[260px]"
                />
                <h3 className="title-h3 text-primary-800">{activity.title}</h3>
                <p className="body-medium text-neutral-600">{activity.summary || 'Sem resumo preenchido.'}</p>
              </div>
              {renderCommentArea('informacoes_iniciais')}
            </section>

            <section className="rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-7">
              <h2 className="mb-4 subtitle-h3 font-semibold text-primary-600">2. Parâmetros de Aplicação</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[10px] bg-neutral-100 p-3.5">
                  <p className="text-caption text-neutral-600">Modalidade</p>
                  <p className="mt-1 body-large text-primary-800">{activity.type}</p>
                </div>
                <div className="rounded-[10px] bg-neutral-100 p-3.5">
                  <p className="text-caption text-neutral-600">Tempo por aula</p>
                  <p className="mt-1 body-large text-primary-800">{activity.durationMinutes} min</p>
                </div>
                <div className="rounded-[10px] bg-neutral-100 p-3.5">
                  <p className="text-caption text-neutral-600">Sequência Didática</p>
                  <p className="mt-1 body-large text-primary-800">{activity.sequence ?? 'Aula única'}</p>
                </div>
              </div>
              {renderCommentArea('parametros')}
            </section>

            <section className="rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-7">
              <h2 className="mb-4 subtitle-h3 font-semibold text-primary-600">3. Conteúdo e BNCC</h2>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {activity.schoolLevels.map((level) => (
                    <Tag key={level}>{level}</Tag>
                  ))}
                  {activity.subjects.map((sub) => (
                    <Tag key={sub}>{sub}</Tag>
                  ))}
                  {activity.pillars?.map((p) => (
                    <Tag key={p} tone="subtle">
                      {p}
                    </Tag>
                  ))}
                </div>
                {activity.relatedContents.length > 0 && (
                  <div>
                    <p className="mb-2 text-caption font-semibold text-neutral-600">CONTEÚDOS RELACIONADOS</p>
                    <div className="flex flex-wrap gap-2">
                      {activity.relatedContents.map((c) => (
                        <Tag key={c} tone="subtle">
                          {c}
                        </Tag>
                      ))}
                    </div>
                  </div>
                )}
                {activity.bnccCodes.length > 0 && (
                  <div>
                    <p className="mb-2 text-caption font-semibold text-neutral-600">CÓDIGOS DA BNCC</p>
                    <ul className="flex flex-wrap gap-2">
                      {activity.bnccCodes.map((code) => (
                        <li
                          key={code}
                          className="rounded-[8px] bg-primary-100 px-3 py-1.5 body-small font-medium text-primary-800"
                        >
                          {code}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {renderCommentArea('conteudo')}
            </section>

            <section className="rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-7">
              <h2 className="mb-4 subtitle-h3 font-semibold text-primary-600">4. Plano de Aula</h2>
              <MarkdownRenderer source={activity.description} />
              {renderCommentArea('plano_de_aula')}
            </section>

            <section className="rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="subtitle-h3 font-semibold text-primary-600">5. Arquivos da Aula e Materiais</h2>
                {activity.attachments.length > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={downloadingAll}
                    leftIcon={<Archive strokeWidth={ICON_STROKE} />}
                    onClick={handleDownloadAll}
                  >
                    Baixar Todos (.zip)
                  </Button>
                )}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <p className="text-caption font-semibold text-neutral-600">ANEXOS ({activity.attachments.length})</p>
                  {activity.attachments.length === 0 ? (
                    <p className="body-small text-neutral-600">Nenhum arquivo anexado.</p>
                  ) : (
                    activity.attachments.map((file) => (
                      <AttachmentListItem
                        key={file.id}
                        name={file.name}
                        sizeBytes={file.sizeBytes}
                        mode="download"
                        onDownload={() => handleDownloadAttachment(file)}
                      />
                    ))
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <p className="text-caption font-semibold text-neutral-600">MATERIAIS NECESSÁRIOS</p>
                  {activity.materials.length === 0 ? (
                    <p className="body-small text-neutral-600">Nenhum material listado.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {activity.materials.map((m) => (
                        <Tag key={m} tone="subtle">
                          {m}
                        </Tag>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {renderCommentArea('arquivos_e_materiais')}
            </section>

            <section className="flex flex-col gap-5 rounded-[16px] border-[1.5px] border-primary-600 bg-white p-5 shadow-medium sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="title-h4 text-primary-800">Parecer e Decisão</h2>
                <span className="rounded-full bg-primary-100 px-3 py-1 text-caption font-semibold text-primary-600">
                  {filledCommentsCount === 0
                    ? 'Nenhum campo com comentário'
                    : `${filledCommentsCount} campo(s) com comentário de ajuste`}
                </span>
              </div>

              {returnError && (
                <AlertBanner kind="error" title="Comentário obrigatório para devolução" onDismiss={() => setReturnError(null)}>
                  {returnError}
                </AlertBanner>
              )}

              <Textarea
                label="Comentário geral"
                rows={3}
                maxLength={600}
                placeholder="Deixe uma observação geral, orientação de ajuste ou elogio para a equipe..."
                value={generalComment}
                onChange={(e) => {
                  setGeneralComment(e.target.value)
                  if (returnError) setReturnError(null)
                }}
              />

              <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
                <Button
                  variant="outline"
                  size="lg"
                  isLoading={returning}
                  disabled={approving}
                  leftIcon={<CornerUpLeft strokeWidth={ICON_STROKE} />}
                  onClick={handleReturnForAdjustments}
                  className="border-danger-600/70 text-danger-600 hovered:border-danger-600 hovered:bg-danger-100/50"
                >
                  Devolver para Ajustes
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={returning}
                  leftIcon={<CheckCircle2 strokeWidth={ICON_STROKE} />}
                  onClick={() => setApproveModalOpen(true)}
                >
                  Aprovar e Publicar
                </Button>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Confirmação apenas para publicar no catálogo público */}
      <Modal
        open={approveModalOpen}
        onClose={() => !approving && setApproveModalOpen(false)}
        size="sm"
        title="Aprovar e publicar atividade?"
        description={
          <>
            "<strong className="font-medium text-on-surface">{activity?.title}</strong>" passará para o status{' '}
            <strong>Publicada</strong> e ficará visível na vitrine pública do catálogo.
          </>
        }
        footer={
          <>
            <Button variant="ghost" disabled={approving} onClick={() => setApproveModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" isLoading={approving} onClick={handleApproveAndPublish}>
              Aprovar e Publicar
            </Button>
          </>
        }
      />

      {/* Modal de Histórico */}
      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        size="lg"
        title="Histórico de alterações"
        description={`Registro cronológico imutável de "${activity?.title ?? ''}".`}
        footer={<Button onClick={() => setHistoryOpen(false)}>Fechar</Button>}
      >
        {historyItems === null ? (
          <div className="flex flex-col gap-3 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`rev-hist-${i}`} className="h-14 animate-pulse rounded bg-primary-100" />
            ))}
          </div>
        ) : historyItems.length === 0 ? (
          <p className="py-6 text-center body-medium text-neutral-600">Nenhuma alteração registrada ainda.</p>
        ) : (
          <ol className="py-2">
            {historyItems.map((entry, idx) => (
              <HistoryTimelineItem
                key={entry.id}
                {...historyEntryToItem(entry)}
                isLast={idx === historyItems.length - 1}
              />
            ))}
          </ol>
        )}
      </Modal>
    </InternalPageLayout>
  )
}