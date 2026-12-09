import type { ReactNode } from 'react'
import { Check, RotateCcw, XCircle } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import type { Invite } from '@/types'
import { cn } from '@/lib/cn'
import { formatDayMonthTime, formatDaysAgo } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

type VisibleStatus = Exclude<Invite['status'], 'cancelado'>

export const INVITE_COLUMNS = ['Convidado', 'Data de envio', 'Período', 'Status', 'Ações'] as const

/** Grade moderna no desktop (sem bordas verticais, alinhamento natural à esquerda e ações à direita). */
export const INVITE_GRID =
  'md:grid md:grid-cols-[minmax(260px,2.2fr)_minmax(140px,1fr)_minmax(110px,0.8fr)_minmax(130px,0.9fr)_minmax(168px,auto)]'

export interface InviteTableRowProps {
  invite: Invite
  onResend?: (invite: Invite) => void
  onCancel?: (invite: Invite) => void
  /** Indica ação em andamento na linha. */
  busy?: boolean
}

function MobileField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 text-caption text-neutral-600">{label}</span>
      <span className="min-w-0 truncate text-caption font-medium text-ink">{children}</span>
    </div>
  )
}

export default function InviteTableRow({ invite, onResend, onCancel, busy }: InviteTableRowProps) {
  const status = (invite.status === 'cancelado' ? 'expirado' : invite.status) as VisibleStatus
  const name = invite.name ?? invite.email.split('@')[0]

  const mobileActions = (
    <div className="flex items-center justify-end gap-1">
      {status === 'aceito' && (
        <Check strokeWidth={2} className="size-5 text-success-500" aria-label="Convite aceito" role="img" />
      )}
      {status !== 'aceito' && (
        <IconButton
          variant="ghost"
          size="sm"
          label="Reenviar convite"
          icon={<RotateCcw strokeWidth={ICON_STROKE} />}
          disabled={busy}
          onClick={() => onResend?.(invite)}
        />
      )}
      {status === 'pendente' && (
        <IconButton
          variant="ghost"
          size="sm"
          label="Cancelar convite"
          icon={<XCircle strokeWidth={ICON_STROKE} />}
          disabled={busy}
          onClick={() => onCancel?.(invite)}
          intent="danger"
        />
      )}
    </div>
  )

  return (
    <div role="row" className={cn(busy && 'pointer-events-none opacity-60')}>
      {/* MOBILE: card empilhado (mantido) */}
      <div className="flex flex-col gap-2 rounded-[12px] border border-neutral-200 bg-white p-4 shadow-medium md:hidden">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-200 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} size="sm" />
            <div className="min-w-0">
              <p className="truncate body-large text-primary-800">{name}</p>
              <Badge variant={status} size="sm" className="mt-1 w-fit" />
            </div>
          </div>
          {mobileActions}
        </div>
        <MobileField label="E-mail">{invite.email}</MobileField>
        <MobileField label="Data de envio">{formatDayMonthTime(invite.sentAt)}</MobileField>
        <MobileField label="Período">{formatDaysAgo(invite.sentAt)}</MobileField>
      </div>

      {/* DESKTOP: linha moderna limpa, sem grades verticais */}
      <div
        className={cn(
          'hidden items-center gap-4 px-6 py-4 transition-colors duration-150 hover:bg-primary-100/45',
          INVITE_GRID,
        )}
      >
        {/* Convidado: Avatar + Nome + E-mail */}
        <div role="cell" className="flex min-w-0 items-center gap-3.5">
          <Avatar name={name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate body-small font-semibold text-primary-800">{name}</p>
            <p className="truncate text-caption text-neutral-600">{invite.email}</p>
          </div>
        </div>

        {/* Data de envio */}
        <div role="cell" className="min-w-0">
          <span className="block truncate body-small text-neutral-800">{formatDayMonthTime(invite.sentAt)}</span>
        </div>

        {/* Período */}
        <div role="cell" className="min-w-0">
          <span className="block truncate body-small text-neutral-600">{formatDaysAgo(invite.sentAt)}</span>
        </div>

        {/* Status */}
        <div role="cell" className="flex items-center">
          <Badge variant={status} />
        </div>

        {/* Ações */}
        <div role="cell" className="flex items-center justify-end gap-2">
          {status === 'aceito' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-100/60 px-3 py-1 text-caption font-medium text-success-700">
              <Check strokeWidth={2} className="size-3.5" aria-hidden />
              Ativado
            </span>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<RotateCcw strokeWidth={ICON_STROKE} />}
                disabled={busy}
                onClick={() => onResend?.(invite)}
              >
                Reenviar
              </Button>
              {status === 'pendente' && (
                <IconButton
                  variant="ghost"
                  size="sm"
                  label="Cancelar convite"
                  icon={<XCircle strokeWidth={ICON_STROKE} />}
                  disabled={busy}
                  onClick={() => onCancel?.(invite)}
                  intent="danger"
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** Contêiner da tabela: card branco elevado no desktop e lista de cards no mobile. */
export function InviteTable({
  children,
  label = 'Convites enviados',
  className,
}: {
  children: ReactNode
  label?: string
  className?: string
}) {
  return (
    <div
      role="table"
      aria-label={label}
      className={cn(
        'md:overflow-hidden md:rounded-[16px] md:border md:border-neutral-200 md:bg-white md:shadow-medium',
        className,
      )}
    >
      {/* Cabeçalho sutil no desktop */}
      <div role="rowgroup" className="hidden md:block">
        <div
          role="row"
          className={cn(
            INVITE_GRID,
            'items-center gap-4 border-b border-neutral-200 bg-neutral-50/90 px-6 py-3.5',
          )}
        >
          {INVITE_COLUMNS.map((column, index) => (
            <div
              key={column}
              role="columnheader"
              className={cn(
                'text-caption font-semibold tracking-[0.02em] text-neutral-600',
                index === INVITE_COLUMNS.length - 1 ? 'text-right' : 'text-left',
              )}
            >
              {column}
            </div>
          ))}
        </div>
      </div>

      {/* Linhas com divisória horizontal sutil no desktop */}
      <div role="rowgroup" className="flex flex-col gap-3 md:gap-0 md:divide-y md:divide-neutral-200/80">
        {children}
      </div>
    </div>
  )
}