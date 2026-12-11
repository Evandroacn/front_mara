import { useState, type ReactNode } from 'react'
import { Check, Download, FileText } from 'lucide-react'
import ActivityCard from '@/components/domain/ActivityCard'
import ActivityCover from '@/components/domain/ActivityCover'
import { MarkdownRenderer } from '@/components/domain/Markdown'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Tag from '@/components/ui/Tag'
import type { Activity, Attachment } from '@/types'
import { cn } from '@/lib/cn'
import { formatFullDateTime } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

export interface ActivityDetailContentProps {
  activity: Partial<Activity>
  /** Exibe selo de status (usado na área interna e no preview). */
  showStatus?: boolean
  /** Quando true, oculta ações de download real e seção Veja mais recursos. */
  isPreview?: boolean
  /** Botões/controles opcionais no cabeçalho acima do card principal. */
  headerActions?: ReactNode
  /** Até 3 atividades relacionadas para a seção "VEJA MAIS RECURSOS". */
  relatedActivities?: Activity[]
  onSelectRelated?: (activity: Activity) => void
  onDownloadAttachment?: (attachment: Attachment) => void
  onDownloadAll?: () => void
  downloadingAll?: boolean
  className?: string
}

const PILLAR_DEFINITIONS: Record<string, { title: string; description: string }> = {
  Decomposição: {
    title: 'Decomposição',
    description:
      'Dividir um problema complexo em partes menores e mais fáceis de gerenciar, permitindo resolver cada etapa com clareza antes de montar a solução final.',
  },
  Reconhecimento: {
    title: 'Reconhecimento de Padrões',
    description:
      'Identificar semelhanças, repetições ou regularidades dentro de um problema ou entre diferentes situações. Perceber o que se repete permite prever comportamentos e reaproveitar soluções já testadas.',
  },
  'Reconhecimento de Padrões': {
    title: 'Reconhecimento de Padrões',
    description:
      'Identificar semelhanças, repetições ou regularidades dentro de um problema ou entre diferentes situações. Perceber o que se repete permite prever comportamentos e reaproveitar soluções já testadas.',
  },
  Abstração: {
    title: 'Abstração',
    description:
      'Filtrar detalhes irrelevantes ou excessivamente específicos para focar apenas nas informações essenciais de um problema. É a capacidade de enxergar a lógica central e criar modelos gerais aplicáveis a diferentes contextos.',
  },
  Algoritmos: {
    title: 'Algoritmos',
    description:
      'Elaborar uma sequência finita, ordenada e precisa de instruções para resolver um problema ou executar uma tarefa. Um bom algoritmo elimina ambiguidades para que qualquer pessoa ou máquina consiga seguir os passos e alcançar o resultado esperado.',
  },
}

function formatDurationTag(minutes?: number) {
  if (!minutes) return null
  return `${minutes} min`
}

function splitLeadColon(text: string): { lead?: string; body: string } {
  const idx = text.indexOf(':')
  if (idx > 0 && idx < 65) {
    return { lead: text.slice(0, idx + 1), body: text.slice(idx + 1).trim() }
  }
  return { body: text }
}

export default function ActivityDetailContent({
  activity,
  showStatus = false,
  isPreview = false,
  headerActions,
  relatedActivities = [],
  onSelectRelated,
  onDownloadAttachment,
  onDownloadAll,
  downloadingAll = false,
  className,
}: ActivityDetailContentProps) {
  const [checkedMaterials, setCheckedMaterials] = useState<Record<number, boolean>>({})

  const durationTag = formatDurationTag(activity.durationMinutes)
  const subjects = activity.subjects?.filter(Boolean) ?? []
  const schoolLevels = activity.schoolLevels?.filter(Boolean) ?? []
  const bnccCodes = activity.bnccCodes?.filter(Boolean) ?? []
  const relatedContents = activity.relatedContents?.filter(Boolean) ?? []
  const materials = activity.materials?.filter(Boolean) ?? []
  const objectives = activity.objectives?.filter(Boolean) ?? []
  const pillars = activity.pillars?.filter(Boolean) ?? []
  const attachments = activity.attachments ?? []

  const dateSource = activity.publishedAt ?? activity.updatedAt ?? activity.createdAt
  const hasSidebar = attachments.length > 0 || materials.length > 0
  const hasBottomBlueBand = pillars.length > 0 || bnccCodes.length > 0 || relatedContents.length > 0
  const showRelated = !isPreview && relatedActivities.length > 0

  const toggleMaterial = (index: number) => {
    setCheckedMaterials((prev) => ({ ...prev, [index]: !prev[index] }))
  }

  return (
    <article className={cn('flex flex-col gap-6', className)}>
      {headerActions && <div className="flex flex-wrap items-center justify-between gap-3">{headerActions}</div>}

      {/* Container principal unificado */}
      <div className="overflow-hidden rounded-[16px] border border-primary-600/25 bg-white shadow-medium">
        {/* 1. Cabeçalho em 2 colunas: Capa + Metadados/Título/Resumo */}
        <header className="grid grid-cols-1 gap-6 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
          <ActivityCover
            src={activity.coverUrl}
            type={activity.type}
            alt={activity.title || 'Capa da atividade'}
            className="h-[220px] sm:h-[270px] lg:h-[290px]"
          />

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {showStatus && activity.status && <Badge variant={activity.status} />}
              {activity.type && <Tag>{activity.type}</Tag>}
              {subjects.map((subject) => (
                <Tag key={subject}>{subject}</Tag>
              ))}
              {schoolLevels.map((level) => (
                <Tag key={level}>{level}</Tag>
              ))}
              {activity.sequence && <Tag>{activity.sequence}</Tag>}
              {durationTag && <Tag>{durationTag}</Tag>}
            </div>

            <h1 className="title-h1 text-neutral-900">{activity.title?.trim() || 'Atividade sem título'}</h1>

            {activity.summary?.trim() && (
              <p className="body-medium leading-relaxed text-neutral-700">{activity.summary}</p>
            )}

            <div className="pt-1 text-caption text-neutral-600">
              <p className="font-medium text-neutral-800">
                De equipe extensionista: Bolsistas e Profa. Mara Franklin
              </p>
              {dateSource && <p className="mt-0.5 text-neutral-500">{formatFullDateTime(dateSource)}</p>}
            </div>
          </div>
        </header>

        {/* 2. Faixa azul-marinho: Objetivos Pedagógicos */}
        {objectives.length > 0 && (
          <section
            aria-labelledby="objetivos-title"
            className="bg-primary-800 px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-14"
          >
            <h2 id="objetivos-title" className="mb-5 title-h3 text-white">
              Objetivos Pedagógicos
            </h2>
            <ol className="flex flex-col gap-3.5">
              {objectives.map((objective, index) => {
                const { lead, body } = splitLeadColon(objective)
                return (
                  <li key={`${objective}-${index}`} className="body-small leading-relaxed text-white/90">
                    <span className="font-semibold text-white">{index + 1}. </span>
                    {lead && <strong className="font-semibold text-white">{lead} </strong>}
                    <span>{body}</span>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {/* 3. Corpo principal: SOMENTE o Markdown em Passo a Passo + Anexos e Materiais na lateral */}
        <section
          aria-labelledby="passo-a-passo-title"
          className="px-6 py-9 sm:px-10 sm:py-12 lg:px-14"
        >
          <div
            className={cn(
              'grid grid-cols-1 gap-8 lg:gap-10',
              hasSidebar && 'lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start',
            )}
          >
            {/* Coluna esquerda — Apenas o conteúdo do Markdown */}
            <div className="flex min-w-0 flex-col gap-5">
              <h2 id="passo-a-passo-title" className="text-[22px] font-bold tracking-[-0.01em] text-neutral-900">
                Passo a Passo da Aula
              </h2>

              {activity.description?.trim() ? (
                <MarkdownRenderer source={activity.description} />
              ) : (
                <p className="body-medium text-neutral-600">
                  O passo a passo detalhado desta atividade ainda não foi preenchido.
                </p>
              )}
            </div>

            {/* Coluna direita — Arquivos anexos + Materiais Necessários */}
            {hasSidebar && (
              <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
                {attachments.length > 0 && (
                  <div className="flex flex-col gap-4 rounded-[12px] border border-primary-600/35 bg-neutral-100/40 p-5">
                    <h3 className="subtitle-h3 text-neutral-900">Arquivos anexos</h3>
                    <ul className="flex flex-col gap-2.5">
                      {attachments.map((file) => (
                        <li key={file.id}>
                          <button
                            type="button"
                            disabled={isPreview}
                            onClick={() => !isPreview && onDownloadAttachment?.(file)}
                            className={cn(
                              'flex w-full items-center justify-between gap-2.5 rounded-[8px] border border-primary-600/35 bg-white px-3 py-2.5 text-left transition-colors outline-none',
                              'focus-visible:ring-2 focus-visible:ring-primary-300',
                              isPreview
                                ? 'cursor-default opacity-80'
                                : 'cursor-pointer hover:border-primary-600/70 hover:bg-primary-100/30',
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <FileText strokeWidth={ICON_STROKE} className="size-4 shrink-0 text-primary-700" aria-hidden />
                              <span className="truncate body-small font-medium text-neutral-900">{file.name}</span>
                            </span>
                            <Download strokeWidth={ICON_STROKE} className="size-4 shrink-0 text-primary-700" aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>

                    {!isPreview && onDownloadAll && (
                      <Button
                        variant="primary"
                        size="md"
                        fullWidth
                        isLoading={downloadingAll}
                        leftIcon={<Download strokeWidth={ICON_STROKE} />}
                        onClick={onDownloadAll}
                      >
                        Baixar plano completo
                      </Button>
                    )}
                  </div>
                )}

                {materials.length > 0 && (
                  <div className="flex flex-col gap-4 rounded-[12px] border border-primary-600/35 bg-neutral-100/40 p-5">
                    <h3 className="subtitle-h3 text-neutral-900">Materiais Necessários</h3>
                    <ul className="flex flex-col gap-3">
                      {materials.map((item, index) => {
                        const checked = Boolean(checkedMaterials[index])
                        return (
                          <li key={`${item}-${index}`}>
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() => toggleMaterial(index)}
                              className="flex w-full cursor-pointer items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  'mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] transition-colors',
                                  checked
                                    ? 'border-primary-600 bg-primary-600 text-white'
                                    : 'border-primary-600/70 bg-white',
                                )}
                              >
                                {checked && <Check strokeWidth={2.5} className="size-3" />}
                              </span>
                              <span
                                className={cn(
                                  'body-small leading-snug transition-colors',
                                  checked ? 'text-neutral-500 line-through' : 'text-neutral-800',
                                )}
                              >
                                {item}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </aside>
            )}
          </div>
        </section>

        {/* 4. Faixa azul-marinho: Pilares, Códigos da BNCC e Conteúdos Relacionados */}
        {hasBottomBlueBand && (
          <section
            aria-labelledby="pilares-title"
            className="flex flex-col gap-7 bg-primary-800 px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-14"
          >
            {pillars.length > 0 && (
              <div>
                <h2 id="pilares-title" className="mb-5 title-h3 text-white">
                  Pilares do Pensamento Computacional
                </h2>
                <ol className="flex flex-col gap-4">
                  {pillars.map((pillar, index) => {
                    const def = PILLAR_DEFINITIONS[pillar]
                    return (
                      <li key={`${pillar}-${index}`} className="body-small leading-relaxed text-white/90">
                        <span className="font-semibold text-white">
                          {index + 1}. {def?.title ?? pillar}
                          {def ? ': ' : ''}
                        </span>
                        {def && <span>{def.description}</span>}
                      </li>
                    )
                  })}
                </ol>
              </div>
            )}

            {(bnccCodes.length > 0 || relatedContents.length > 0) && (
              <div
                className={cn(
                  'grid grid-cols-1 gap-6 sm:grid-cols-2',
                  pillars.length > 0 && 'border-t border-white/15 pt-7',
                )}
              >
                {bnccCodes.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h3 className="subtitle-h4 font-semibold text-white">Códigos da BNCC</h3>
                    <div className="flex flex-wrap gap-2">
                      {bnccCodes.map((code) => (
                        <span
                          key={code}
                          className="rounded-[8px] border border-white/20 bg-white/10 px-3 py-1.5 text-caption font-medium text-white"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {relatedContents.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h3 className="subtitle-h4 font-semibold text-white">Conteúdos Relacionados</h3>
                    <div className="flex flex-wrap gap-2">
                      {relatedContents.map((content) => (
                        <span
                          key={content}
                          className="rounded-[8px] border border-white/20 bg-white/10 px-3 py-1.5 text-caption font-medium text-white"
                        >
                          {content}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* 5. Seção final: VEJA MAIS RECURSOS */}
        {showRelated && (
          <section
            aria-labelledby="veja-mais-title"
            className="bg-primary-100/45 px-6 py-9 sm:px-10 sm:py-11 lg:px-12"
          >
            <h2
              id="veja-mais-title"
              className="mb-7 text-center subtitle-h3 font-bold tracking-[0.04em] text-neutral-900 underline underline-offset-4"
            >
              VEJA MAIS RECURSOS
            </h2>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedActivities.slice(0, 3).map((related) => (
                <li key={related.id} className="h-full">
                  <div
                    role="presentation"
                    onClick={() => onSelectRelated?.(related)}
                    className="h-full cursor-pointer"
                  >
                    <ActivityCard activity={related} variant="public" onOpen={() => onSelectRelated?.(related)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}