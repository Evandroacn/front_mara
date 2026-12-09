import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cn } from '@/lib/cn'

export type IconButtonVariant = 'outline' | 'ghost' | 'overlay'
export type IconButtonSize = 'sm' | 'md' | 'lg'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Rótulo acessível obrigatório — usado em `aria-label` e no tooltip nativo (`title`). */
  label: string
  icon: ReactNode
  variant?: IconButtonVariant
  size?: IconButtonSize
  /** Contador exibido no canto superior direito (ex.: notificações não lidas). */
  badgeCount?: number
  /** Exibe apenas uma bolinha de destaque, sem número. */
  hasUnreadDot?: boolean
  /** Ghost: cor base do ícone (`neutral` padrão ou `primary`). */
  tone?: 'neutral' | 'primary'
  /** Ghost: `danger` destaca em vermelho no hover (ex.: lixeira, cancelar). */
  intent?: 'default' | 'danger'
  ref?: Ref<HTMLButtonElement>
}

const sizeClasses: Record<IconButtonVariant, Record<IconButtonSize, string>> = {
  outline: {
    sm: 'size-9 rounded-[8px] [&_svg]:size-[18px]',
    md: 'size-11 rounded-[10px] [&_svg]:size-5',
    lg: 'size-12 rounded-[12px] [&_svg]:size-5',
  },
  ghost: {
    sm: 'size-8 rounded-full [&_svg]:size-[18px]',
    md: 'size-10 rounded-full [&_svg]:size-5',
    lg: 'size-12 rounded-full [&_svg]:size-6',
  },
  overlay: {
    sm: 'h-8 w-7 rounded-[12px] [&_svg]:size-5',
    md: 'size-9 rounded-[12px] [&_svg]:size-5',
    lg: 'size-11 rounded-[12px] [&_svg]:size-6',
  },
}

function ghostClasses(tone: 'neutral' | 'primary', intent: 'default' | 'danger') {
  return cn(
    'bg-transparent',
    tone === 'primary' ? 'text-primary-600' : 'text-neutral-600',
    intent === 'danger'
      ? 'hovered:bg-danger-100 hovered:text-danger-600 pressed:bg-danger-100 pressed:text-danger-700'
      : 'hovered:bg-primary-600/10 hovered:text-primary-600 pressed:bg-primary-600/15 pressed:text-primary-500',
  )
}

const variantClasses: Record<Exclude<IconButtonVariant, 'ghost'>, string> = {
  outline: cn(
    'border-[1.5px] border-solid border-primary-600 text-primary-600 bg-transparent',
    'hovered:border-primary-500 hovered:text-primary-500 hovered:bg-primary-100/50 hovered:shadow-hover hovered:-translate-y-px',
    'pressed:border-primary-300 pressed:text-primary-300',
  ),
  // Sobre capas/fundos escuros (ex.: ⋮ do card de atividade).
  overlay: cn(
    'bg-primary-600 text-neutral-100',
    'hovered:bg-primary-500 hovered:shadow-hover',
    'pressed:bg-primary-500 pressed:text-primary-100',
  ),
}

export default function IconButton({
  label,
  icon,
  variant = 'outline',
  size = 'md',
  badgeCount,
  hasUnreadDot,
  tone = 'neutral',
  intent = 'default',
  disabled,
  className,
  type = 'button',
  title,
  ref,
  ...rest
}: IconButtonProps) {
  const count = badgeCount && badgeCount > 0 ? (badgeCount > 99 ? '99+' : String(badgeCount)) : null
  const a11yLabel = count ? `${label} (${badgeCount} não lidas)` : hasUnreadDot ? `${label} (novas)` : label

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={a11yLabel}
      title={title ?? label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center cursor-pointer',
        'transition-[background-color,border-color,color,box-shadow,translate,scale] duration-150 ease-out',
        'outline-none focused:ring-[3px] focused:ring-primary-300/70 focused:ring-offset-2 focused:ring-offset-surface',
        'pressed:scale-[0.96]',
        sizeClasses[variant][size],
        disabled
          ? cn('cursor-not-allowed opacity-60', variant === 'outline' ? 'border-[1.5px] border-neutral-400 text-neutral-400' : 'text-neutral-400')
          : variant === 'ghost'
            ? ghostClasses(tone, intent)
            : variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {count && (
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-500 px-1 font-body text-[11px] leading-none font-semibold text-on-secondary ring-2 ring-surface"
        >
          {count}
        </span>
      )}
      {!count && hasUnreadDot && (
        <span aria-hidden className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-secondary-500 ring-2 ring-surface" />
      )}
    </button>
  )
}
