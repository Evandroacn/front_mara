import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
  isLoading?: boolean
  /** Texto alternativo enquanto carrega (padrão: mantém o rótulo). */
  loadingText?: string
  ref?: Ref<HTMLButtonElement>
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-button-sm gap-1.5 px-3 py-[6.5px] rounded-[8px] [&_svg]:size-4',
  md: 'text-button gap-1.5 px-[18px] py-[10.5px] rounded-[10px] [&_svg]:size-4',
  lg: 'text-button gap-2 px-[18px] py-[12.5px] rounded-[12px] [&_svg]:size-5',
}

const elevate = 'hovered:-translate-y-px hovered:shadow-hover'

const variantClasses: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-primary-600 border-primary-600 text-neutral-100',
    'hovered:bg-primary-500 hovered:border-primary-500',
    'pressed:bg-primary-500 pressed:border-primary-300 pressed:text-primary-100',
    elevate,
  ),
  secondary: cn(
    'bg-secondary-500 border-secondary-500 text-on-secondary',
    'hovered:bg-secondary-600 hovered:border-secondary-600 hovered:text-neutral-100',
    'pressed:bg-secondary-600 pressed:border-secondary-300 pressed:text-on-secondary',
    elevate,
  ),
  outline: cn(
    'bg-transparent border-primary-600 text-primary-600',
    'hovered:border-primary-500 hovered:text-primary-500 hovered:bg-primary-100/50',
    'pressed:border-primary-300 pressed:text-primary-300',
    elevate,
  ),
  ghost: cn(
    'bg-transparent border-transparent text-primary-600',
    'hovered:text-primary-500 hovered:bg-primary-100/60',
    'pressed:text-primary-300',
  ),
  destructive: cn(
    'bg-danger-600 border-danger-600 text-white',
    'hovered:bg-danger-700 hovered:border-danger-700',
    'pressed:bg-danger-700 pressed:border-danger-100',
    elevate,
  ),
}

const disabledClasses: Record<ButtonVariant, string> = {
  primary: 'bg-neutral-300 border-neutral-300 text-neutral-600',
  secondary: 'bg-neutral-300 border-neutral-300 text-neutral-600',
  destructive: 'bg-neutral-300 border-neutral-300 text-neutral-600',
  outline: 'bg-transparent border-neutral-600 text-neutral-600',
  ghost: 'bg-transparent border-transparent text-neutral-600',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth,
  isLoading = false,
  loadingText,
  disabled,
  className,
  children,
  type = 'button',
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled && !isLoading

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      onClick={isLoading ? undefined : onClick}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center border-[1.5px] border-solid select-none whitespace-nowrap',
        'transition-[background-color,border-color,color,box-shadow,translate,scale] duration-150 ease-out',
        'outline-none focused:ring-[3px] focused:ring-primary-300/70 focused:ring-offset-2 focused:ring-offset-surface',
        'pressed:scale-[0.98] [&_svg]:shrink-0',
        sizeClasses[size],
        isDisabled ? cn(disabledClasses[variant], 'cursor-not-allowed opacity-80') : variantClasses[variant],
        isLoading ? 'cursor-wait' : !isDisabled && 'cursor-pointer',
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {isLoading ? <LoaderCircle strokeWidth={ICON_STROKE} className="animate-spin" aria-hidden /> : leftIcon}
      <span>{isLoading && loadingText ? loadingText : children}</span>
      {!isLoading && rightIcon}
    </button>
  )
}
