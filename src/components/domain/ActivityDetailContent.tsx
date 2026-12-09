import type { ReactNode } from 'react'
import { Archive, BookOpen, CheckCircle2, Clock, GraduationCap, Layers, Package, Paperclip, Sparkles, Tag as TagIcon, Users } from 'lucide-react'
import ActivityCover from '@/components/domain/ActivityCover'
import { AttachmentListItem } from '@/components/domain/FileUpload'
import { MarkdownRenderer } from '@/components/domain/Markdown'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Tag from '@/components/ui/Tag'
import type { Activity, Attachment } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface ActivityDetailContentProps {
  activity: Partial<Activity>
  /** Exibe selo de status (usado na área interna e no preview). */
  showStatus?: boolean
  /** Quando true, oculta ações de download real (modo pré-visualização do editor). */
  isPreview?: boolean
  /** Botões/controles opcionais no cabeçalho (Voltar, Histórico, Editar, Revisar). */
  headerActions?: ReactNode
  onDownloadAttachment?: (attachment: Attachment) => void
  onDownloadAll?: () => void
  downloadingAll?: boolean
  className?: string
}

function formatDuration(minutes?: number) {
  if (!minutes) return null
  if (minutes === 50) return '1 aula (50 min)'
  if (minutes === 100) return '2 aulas (100 min)'
  return `${minutes} min`
}

export default function ActivityDetailContent({
  activity,
  showStatus = false,
  isPreview = false,
  headerActions,
  onDownloadAttachment,
  onDownloadAll,
  downloadingAll = false,
  className,
}: ActivityDetailContentProps) {
  const durationLabel = formatDuration(activity.durationMinutes)
  const subjects = activity.subjects?.filter(Boolean) ?? []
  const schoolLevels = activity.schoolLevels?.filter(Boolean) ?? []
  const bnccCodes = activity.bnccCodes?.filter(Boolean) ?? []
  const relatedContents = activity.relatedContents?.filter(Boolean) ?? []
  const materials = activity.materials?.filter(Boolean) ?? []
  const objectives = activity.objectives?.filter(Boolean) ?? []
  const attachments = activity.attachments ?? []

  const hasTechnicalInfo =
    schoolLevels.length > 0 ||
    subjects.length > 0 ||
    bnccCodes.length > 0 ||
    relatedContents.length > 0 ||
    materials.length > 0 ||
    objectives.length > 0

  return (
    <article className={cn('flex flex-col gap-8', className)}>
      {headerActions && <div className="flex flex-wrap items-center justify-between gap-3">{headerActions}</div>}

      {/* Cabeçalho principal */}
      <header className="flex flex-col gap-6 rounded-[16px] border border-neutral-200 bg-white p-5 shadow-medium sm:p-8">
        <ActivityCover
          src={activity.coverUrl}
          type={activity.type}
          alt={activity.title || 'Capa da atividade'}
          className="h-[210px] sm:h-[300px]"
        />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {showStatus && activity.status && <Badge variant={activity.status} />}
            {activity.type && <Tag>{activity.type}</Tag>}
            {subjects.map((subject) => (
              <Tag key={subject}>{subject}</Tag>
            ))}
            {schoolLevels.map((level) => (
              <Tag key={level} tone="subtle" icon={<GraduationCap strokeWidth={ICON_STROKE} aria-hidden />}>
                {level}
              </Tag>
            ))}
            {durationLabel && (
              <Tag tone="subtle" icon={<Clock strokeWidth={ICON_STROKE} aria-hidden />}>
                {durationLabel}
              </Tag>
            )}
          </div>

          <h1 className="title-h1 text-primary-800">{activity.title?.trim() || 'Atividade sem título'}</h1>

          {activity.summary?.trim() && <p className="subtitle-h4 text-neutral-600">{activity.summary}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4 text-caption text-neutral-600">
            <span className="inline-flex items-center gap-2">
              <Users strokeWidth={ICON_STROKE} className="size-4 text-primary-500" aria-hidden />
              <span>
                Autoria coletiva: <strong className="font-medium text-neutral-800">Equipe do Projeto de Extensão UFC</strong>
                {activity.authorName ? ` · Registro por ${activity.authorName}` : ''}
              </span>
            </span>
            <span className="rounded-full bg-primary-100 px-2.5 py-1 font-medium text-primary-600">Licença CC BY-NC 4.0</span>
          </div>
        </div>
      </header>

      {/* Ficha técnica */}
      {hasTechnicalInfo && (
        <section aria-labelledby="ficha-tecnica-title" className="grid gap-4 md:grid-cols-2">
          <h2 id="ficha-tecnica-title" className="sr-only">
            Ficha técnica da atividade
          </h2>

          {objectives.length > 0 && (
            <div className="flex flex-col gap-3 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-6 md:col-span-2">
              <div className="flex items-center gap-2 text-primary-600">
                <Sparkles strokeWidth={ICON_STROKE} className="size-5 shrink-0" aria-hidden />
                <h3 className="title-h4">Objetivos de aprendizagem</h3>
              </div>
              <ul className="flex flex-col gap-2">
                {objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2.5 body-medium text-neutral-800">
                    <CheckCircle2 strokeWidth={ICON_STROKE} className="mt-0.5 size-5 shrink-0 text-success-500" aria-hidden />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {materials.length > 0 && (
            <div className="flex flex-col gap-3 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-primary-600">
                <Package strokeWidth={ICON_STROKE} className="size-5 shrink-0" aria-hidden />
                <h3 className="title-h4">Materiais necessários</h3>
              </div>
              <ul className="flex flex-wrap gap-2">
                {materials.map((item) => (
                  <li key={item}>
                    <Tag tone="subtle">{item}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedContents.length > 0 && (
            <div className="flex flex-col gap-3 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-primary-600">
                <Layers strokeWidth={ICON_STROKE} className="size-5 shrink-0" aria-hidden />
                <h3 className="title-h4">Conteúdos e pilares relacionados</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedContents.map((content) => (
                  <Tag key={content} icon={<TagIcon strokeWidth={ICON_STROKE} aria-hidden />}>
                    {content}
                  </Tag>
                ))}
              </div>
            </div>
          )}

          {bnccCodes.length > 0 && (
            <div className="flex flex-col gap-3 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-6 md:col-span-2">
              <div className="flex items-center gap-2 text-primary-600">
                <BookOpen strokeWidth={ICON_STROKE} className="size-5 shrink-0" aria-hidden />
                <h3 className="title-h4">Habilidades da BNCC</h3>
              </div>
              <ul className="flex flex-wrap gap-2">
                {bnccCodes.map((code) => (
                  <li
                    key={code}
                    className="rounded-[10px] bg-primary-100 px-3 py-1.5 body-small font-medium text-primary-800"
                  >
                    {code}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Plano de Aula (Markdown) */}
      {activity.description?.trim() && (
        <section aria-labelledby="plano-aula-title" className="flex flex-col gap-5 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-8">
          <div className="flex items-center gap-2.5 border-b border-neutral-200 pb-4 text-primary-600">
            <BookOpen strokeWidth={ICON_STROKE} className="size-6 shrink-0" aria-hidden />
            <h2 id="plano-aula-title" className="title-h3">
              Plano de Aula
            </h2>
          </div>
          <MarkdownRenderer source={activity.description} />
        </section>
      )}

      {/* Anexos / Materiais de apoio */}
      {attachments.length > 0 && (
        <section aria-labelledby="anexos-title" className="flex flex-col gap-5 rounded-[16px] border border-neutral-200 bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-primary-600">
              <Paperclip strokeWidth={ICON_STROKE} className="size-5 shrink-0" aria-hidden />
              <div>
                <h2 id="anexos-title" className="title-h4">
                  Arquivos da Aula
                </h2>
                <p className="text-caption text-neutral-600">{attachments.length} material(is) de apoio disponível(is)</p>
              </div>
            </div>

            {!isPreview && onDownloadAll && (
              <Button
                variant="primary"
                size="md"
                disabled={downloadingAll}
                leftIcon={<Archive strokeWidth={ICON_STROKE} />}
                onClick={onDownloadAll}
              >
                {downloadingAll ? 'Preparando .zip...' : 'Baixar Todos (.zip)'}
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {attachments.map((file) => (
              <AttachmentListItem
                key={file.id}
                name={file.name}
                sizeBytes={file.sizeBytes}
                mode="download"
                onDownload={() => {
                  if (!isPreview) onDownloadAttachment?.(file)
                }}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}