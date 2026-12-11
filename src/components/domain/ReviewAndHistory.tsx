import { useId } from 'react'
import {
  Archive,
  CircleCheck,
  EyeOff,
  MessageSquareText,
  MessageSquareWarning,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import type { ActivityHistoryEntry, HistoryAction } from '@/types'
import { cn } from '@/lib/cn'
import { formatFullDateTime } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

/* ------------------------------------------------------------------ */
/* ReviewCommentBox                                                    */
/* ------------------------------------------------------------------ */

interface ReviewCommentBase {
  /** Campo da atividade ao qual o comentário se refere (opcional). */
  fieldLabel?: string
  className?: string
}

export type ReviewCommentBoxProps =
  | (ReviewCommentBase & {
      mode: 'editable'
      value: string
      onChange: (value: string) => void
      onRemove?: () => void
      maxLength?: number
    })
  | (ReviewCommentBase & {
      mode: 'readonly'
      comment: string
      reviewerName: string
      createdAt: string
    })

export function ReviewCommentBox(props: ReviewCommentBoxProps) {
  const id = useId()

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-[12px] border border-danger-600/20 bg-danger-100/60 p-4',
        props.className,
      )}
    >
      <div className="flex items-center gap-2">
        <MessageSquareWarning strokeWidth={ICON_STROKE} className="size-[18px] shrink-0 text-danger-600" aria-hidden />
        <p className="body-small font-semibold text-danger-600">
          {props.mode === 'editable' ? 'Comentário de revisão' : 'Ajuste solicitado'}
          {props.fieldLabel && <span className="font-normal text-danger-600/75"> · {props.fieldLabel}</span>}
        </p>
      </div>

      {props.mode === 'editable' ? (
        <>
          <label htmlFor={id} className="sr-only">
            Comentário{props.fieldLabel ? ` sobre ${props.fieldLabel}` : ''}
          </label>
          <textarea
            id={id}
            rows={3}
            value={props.value}
            maxLength={props.maxLength ?? 500}
            onChange={(e) => props.onChange(e.target.value)}
            placeholder={
              props.fieldLabel
                ? `Descreva o ajuste necessário em "${props.fieldLabel}"…`
                : 'Descreva o ajuste necessário…'
            }
            className="w-full resize-y rounded-[8px] border border-danger-600/20 bg-white px-3 py-2.5 body-small text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-danger-600/60 focus:shadow-[0_0_0_3px_rgb(133_34_33/0.12)]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-caption text-danger-600/70">
              {props.value.length}/{props.maxLength ?? 500}
            </span>
            {props.onRemove && (
              <Button size="sm" variant="ghost" leftIcon={<Trash2 strokeWidth={ICON_STROKE} />} onClick={props.onRemove} disabled={!props.value}>
                Remover comentário
              </Button>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="body-small whitespace-pre-line text-neutral-800">{props.comment}</p>
          <div className="flex items-center gap-2 border-t border-danger-600/15 pt-2.5">
            <Avatar name={props.reviewerName} size="xs" />
            <span className="text-caption font-medium text-neutral-800">{props.reviewerName}</span>
            <span className="text-caption text-neutral-600">· {formatFullDateTime(props.createdAt)}</span>
          </div>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* HistoryTimelineItem                                                 */
/* ------------------------------------------------------------------ */

export type HistoryKind =
  | 'criacao'
  | 'edicao'
  | 'envio'
  | 'aprovacao'
  | 'devolucao'
  | 'despublicacao'
  | 'arquivamento'
  | 'reativacao'
  | 'exclusao'
  | 'comentario'
  | 'anexo'

export const HISTORY_META: Record<HistoryKind, { label: string; icon: LucideIcon; className: string }> = {
  criacao: { label: 'Criação', icon: Plus, className: 'bg-info-100 text-info-700' },
  edicao: { label: 'Edição', icon: Pencil, className: 'bg-amber-100 text-amber-600' },
  envio: { label: 'Envio para revisão', icon: Send, className: 'bg-warning-100 text-warning-700' },
  aprovacao: { label: 'Publicação', icon: CircleCheck, className: 'bg-success-100 text-success-700' },
  devolucao: { label: 'Devolução', icon: Undo2, className: 'bg-danger-100 text-danger-600' },
  despublicacao: { label: 'Despublicação', icon: EyeOff, className: 'bg-warning-100 text-warning-700' },
  arquivamento: { label: 'Arquivamento', icon: Archive, className: 'bg-muted-100 text-muted-700' },
  reativacao: { label: 'Reativação', icon: RotateCcw, className: 'bg-info-100 text-info-700' },
  exclusao: { label: 'Exclusão lógica', icon: Trash2, className: 'bg-danger-100 text-danger-600' },
  comentario: { label: 'Comentário de revisão', icon: MessageSquareText, className: 'bg-danger-100 text-danger-600' },
  anexo: { label: 'Anexo adicionado', icon: Paperclip, className: 'bg-primary-100 text-primary-600' },
}

const ACTION_TO_KIND: Record<HistoryAction, HistoryKind> = {
  criada: 'criacao',
  editada: 'edicao',
  enviada_revisao: 'envio',
  aprovada: 'aprovacao',
  devolvida: 'devolucao',
  despublicada: 'despublicacao',
  arquivada: 'arquivamento',
  reativada: 'reativacao',
  excluida: 'exclusao',
  anexo_adicionado: 'anexo',
}

export interface HistoryTimelineItemProps {
  kind: HistoryKind
  actorName: string
  at: string
  /** Campo alterado (ex.: "Título", "Materiais"). */
  field?: string
  summary?: string
  isLast?: boolean
  className?: string
}

export function historyEntryToItem(entry: ActivityHistoryEntry): Omit<HistoryTimelineItemProps, 'isLast'> {
  return { kind: ACTION_TO_KIND[entry.action], actorName: entry.actorName, at: entry.at, summary: entry.note }
}

export function HistoryTimelineItem({ kind, actorName, at, field, summary, isLast, className }: HistoryTimelineItemProps) {
  const meta = HISTORY_META[kind]
  return (
    <li className={cn('relative flex gap-4 pb-6 last:pb-0', className)}>
      {!isLast && <span aria-hidden className="absolute top-10 bottom-0 left-[17px] w-px bg-neutral-300" />}
      <span className={cn('relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full ring-4 ring-white', meta.className)}>
        <meta.icon strokeWidth={ICON_STROKE} className="size-[18px]" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="body-small font-semibold text-primary-800">
            {meta.label}
            {field && <span className="font-normal text-neutral-600"> · {field}</span>}
          </p>
          <time dateTime={at} className="text-caption text-neutral-600">
            {formatFullDateTime(at)}
          </time>
        </div>
        <p className="flex items-center gap-1.5 body-small text-neutral-600">
          <Avatar name={actorName} size="xs" />
          {actorName}
        </p>
        {summary && (
          <p className="mt-1 rounded-[8px] bg-neutral-100 px-3 py-2 body-small text-neutral-800">{summary}</p>
        )}
      </div>
    </li>
  )
}