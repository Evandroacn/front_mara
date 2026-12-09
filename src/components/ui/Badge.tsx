import type { ReactNode } from 'react'
import StatusDot, { type StatusTone } from './StatusDot'
import { cn } from '@/lib/cn'

export type RoleBadgeVariant = 'orientadora' | 'bolsista' | 'ex-bolsista'
export type StatusBadgeVariant =
  | 'rascunho'
  | 'em_revisao'
  | 'devolvida'
  | 'publicada'
  | 'arquivada'
  | 'ajustes_solicitados'
  | 'pendente'
  | 'aceito'
  | 'expirado'

export type BadgeVariant = RoleBadgeVariant | StatusBadgeVariant

interface BadgeConfig {
  label: string
  className: string
  tone?: StatusTone
}

export const badgeConfig: Record<BadgeVariant, BadgeConfig> = {
  // Papéis
  orientadora: { label: 'Orientadora', className: 'bg-primary-600 text-neutral-100 border-primary-600' },
  bolsista: { label: 'Bolsista', className: 'bg-secondary-300 text-on-secondary border-secondary-300' },
  'ex-bolsista': { label: 'Ex-bolsista', className: 'bg-transparent text-neutral-600 border-neutral-300' },
  // Status de atividades
  rascunho: { label: 'Rascunho', className: 'bg-info-100 text-info-700 border-info-100', tone: 'info' },
  em_revisao: { label: 'Em revisão', className: 'bg-warning-100 text-warning-700 border-warning-100', tone: 'warning' },
  devolvida: { label: 'Devolvidas', className: 'bg-danger-100 text-danger-600 border-danger-100', tone: 'danger' },
  publicada: { label: 'Publicadas', className: 'bg-success-100 text-success-700 border-success-100', tone: 'success' },
  arquivada: { label: 'Arquivadas', className: 'bg-muted-100 text-muted-700 border-muted-100', tone: 'muted' },
  ajustes_solicitados: {
    label: 'Ajustes solicitados',
    className: 'bg-transparent text-danger-600 border-danger-600/40',
    tone: 'danger',
  },
  // Status de convites
  pendente: { label: 'Pendente', className: 'bg-warning-100 text-warning-700 border-warning-100', tone: 'warning' },
  aceito: { label: 'Aceito', className: 'bg-success-100 text-success-700 border-success-100', tone: 'success' },
  expirado: { label: 'Expirado', className: 'bg-muted-100 text-muted-700 border-muted-100', tone: 'muted' },
}

export interface BadgeProps {
  variant: BadgeVariant
  /** Substitui o rótulo padrão da variante. */
  children?: ReactNode
  /** Exibe o StatusDot à esquerda (padrão: true para status). */
  withDot?: boolean
  count?: number
  size?: 'sm' | 'md'
  className?: string
}

export default function Badge({ variant, children, withDot, count, size = 'md', className }: BadgeProps) {
  const config = badgeConfig[variant]
  const showDot = withDot ?? Boolean(config.tone)

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border whitespace-nowrap text-caption font-medium',
        size === 'sm' ? 'h-5 px-2' : 'h-6 px-2.5',
        config.className,
        className,
      )}
    >
      {showDot && config.tone && <StatusDot tone={config.tone} size="sm" />}
      {children ?? config.label}
      {count !== undefined && <span className="ml-0.5 rounded-full bg-white/70 px-1.5">{count}</span>}
    </span>
  )
}
