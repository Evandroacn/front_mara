import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, MoreVertical } from 'lucide-react'
import ActivityCover from './ActivityCover'
import { getActivityActions, type ActivityActionId } from './activityActions'
import Avatar from '@/components/ui/Avatar'
import { badgeConfig } from '@/components/ui/Badge'
import StatusDot from '@/components/ui/StatusDot'
import Button from '@/components/ui/Button'
import Tag from '@/components/ui/Tag'
import DropdownMenu from '@/components/overlays/DropdownMenu'
import { useAuth } from '@/contexts/AuthContext'
import type { Activity, SessionRole } from '@/types'
import { cn } from '@/lib/cn'
import { formatDayMonthTime, formatDaysAgo } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

export type ActivityCardVariant = 'public' | 'internal' | 'review'

export interface ActivityCardProps {
  activity: Activity
  variant?: ActivityCardVariant
  /** Papel de quem visualiza (padrão: sessão atual). */
  viewerRole?: SessionRole
  /** Ações do menu ⋮ (variante internal). */
  onAction?: (action: ActivityActionId, activity: Activity) => void
  /** Clique no botão principal. Padrão: navega para a rota correspondente. */
  onOpen?: (activity: Activity) => void
  className?: string
}

/** Até 3 tags: tipo, primeira disciplina e primeira etapa. */
function cardTags(activity: Activity): string[] {
  return [activity.type, activity.subjects[0], activity.schoolLevels[0]].filter(Boolean).slice(0, 3) as string[]
}

/** Retorna apenas o primeiro e o segundo nome (ex.: "Francisco Ulisses"). */
function firstTwoNames(fullName: string): string {
  return fullName.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ')
}

function CoverPill({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode
  tone?: 'default' | 'danger'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[10px] bg-neutral-100/95 px-2.5 py-1 text-caption font-medium shadow-medium backdrop-blur',
        tone === 'danger' ? 'text-danger-600' : 'text-primary-800',
        className,
      )}
    >
      {children}
    </span>
  )
}

export default function ActivityCard({ activity, variant = 'public', viewerRole, onAction, onOpen, className }: ActivityCardProps) {
  const navigate = useNavigate()
  const { session } = useAuth()
  const role = viewerRole ?? session
  const tags = cardTags(activity)

  const primaryLabel =
    variant === 'review' ? (role === 'admin' ? 'Revisar Atividade' : 'Visualizar Atividade') : 'Ir para a Atividade'

  const open = () => {
    if (onOpen) return onOpen(activity)
    if (variant === 'review' && role === 'admin') navigate(`/painel/atividade/${activity.id}/revisar`)
    else if (variant === 'internal' && ['rascunho', 'devolvida'].includes(activity.status)) navigate(`/painel/atividade/${activity.id}/editar`)
    else navigate(`/atividade/${activity.id}`)
  }

  const actions = variant === 'internal' ? getActivityActions(activity, role) : []

  return (
    <article
      className={cn(
        'group/card relative flex h-full flex-col gap-4 rounded-[10px] border-[1.5px] border-solid border-primary-600 bg-neutral-100 p-[17px] focus-within:z-20 hover:z-20',
        'transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-[0_14px_28px_-12px_rgba(24,42,97,0.35)]',
        className,
      )}
    >
      <ActivityCover src={activity.coverUrl} type={activity.type} alt={`Capa: ${activity.title}`}>
        {variant === 'internal' && (
          <>
            {activity.status === 'devolvida' && (
              <CoverPill tone="danger" className="absolute top-3 left-3 z-10">
                <StatusDot tone="danger" size="sm" />
                {badgeConfig.ajustes_solicitados.label}
              </CoverPill>
            )}
            {actions.length > 0 && (
              <div className="absolute top-2.5 right-2.5 z-10">
                <DropdownMenu
                  size="sm"
                  minWidth={220}
                  placement="bottom-end"
                  label={`Ações: ${activity.title}`}
                  trigger={({ open: menuOpen, ...props }) => (
                    <button
                      type="button"
                      aria-label="Mais opções"
                      title="Mais opções"
                      {...props}
                      className={cn(
                        'flex size-8 cursor-pointer items-center justify-center rounded-full text-white transition-colors outline-none',
                        'hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/80',
                        menuOpen && 'bg-white/20',
                      )}
                    >
                      <MoreVertical strokeWidth={ICON_STROKE} className="size-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" />
                    </button>
                  )}
                  items={actions.flatMap((action, index) => {
                    const item = {
                      id: action.id,
                      label: action.label,
                      icon: <action.icon strokeWidth={ICON_STROKE} />,
                      variant: action.destructive ? ('destructive' as const) : ('default' as const),
                      onSelect: () => onAction?.(action.id, activity),
                    }
                    return action.destructive && index > 0 ? [{ type: 'separator' as const, id: `sep-${action.id}` }, item] : [item]
                  })}
                />
              </div>
            )}
          </>
        )}

        {variant === 'review' && (
          <>
            <CoverPill className="absolute top-3 left-3 z-10">
              {formatDaysAgo(activity.submittedAt ?? activity.updatedAt)}
            </CoverPill>
            <div className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-[10px] bg-neutral-100/95 px-2.5 py-1.5 shadow-medium backdrop-blur">
              <Avatar name={activity.authorName} size="xs" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-caption font-semibold text-primary-800">{firstTwoNames(activity.authorName)}</p>
                <p className="truncate text-[11px] text-neutral-600">
                  Enviado {formatDayMonthTime(activity.submittedAt ?? activity.updatedAt)}
                </p>
              </div>
            </div>
          </>
        )}
      </ActivityCover>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <h3 className="subtitle-h3 text-primary-600">{activity.title}</h3>
        <p className="line-clamp-2 body-small text-neutral-600">{activity.summary}</p>
      </div>

      <Button size="sm" fullWidth rightIcon={<ArrowRight strokeWidth={ICON_STROKE} />} onClick={open}>
        {primaryLabel}
      </Button>
    </article>
  )
}
