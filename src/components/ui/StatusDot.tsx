import { cn } from '@/lib/cn'

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'brand' | 'amber'

export interface StatusDotProps {
  tone?: StatusTone
  /** `lg` (28px) é usado na coluna Tipo da tabela de convites. */
  size?: 'sm' | 'md' | 'lg'
  /** Anel pulsante para chamar atenção (ex.: notificação nova). */
  pulse?: boolean
  /** Texto para leitores de tela. Sem ele, o ponto é decorativo. */
  label?: string
  className?: string
}

export const toneDotClasses: Record<StatusTone, string> = {
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-600',
  info: 'bg-info-500',
  muted: 'bg-neutral-600',
  brand: 'bg-secondary-500',
  amber: 'bg-amber-600',
}

export default function StatusDot({ tone = 'info', size = 'md', pulse, label, className }: StatusDotProps) {
  const dimension = size === 'sm' ? 'size-1.5' : size === 'lg' ? 'size-7' : 'size-2.5'
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('relative inline-flex shrink-0', dimension, className)}
    >
      {pulse && <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60', toneDotClasses[tone])} />}
      <span className={cn('relative inline-flex rounded-full', dimension, toneDotClasses[tone])} />
    </span>
  )
}
