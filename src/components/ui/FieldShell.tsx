import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface FieldBaseProps {
  label?: string
  required?: boolean
  helperText?: string
  /** Mensagem de erro. Quando presente, substitui o `helperText` e ativa o estado de erro. */
  error?: string
  disabled?: boolean
  readOnly?: boolean
  className?: string
}

interface FieldShellProps extends FieldBaseProps {
  id: string
  helperId: string
  children: ReactNode
  leading?: ReactNode
  trailing?: ReactNode
  /** Altura automática (Textarea / MultiSelect). */
  multiline?: boolean
  /** Força a aparência de foco (ex.: dropdown aberto). */
  active?: boolean
  /** Contador alinhado à direita da linha de apoio. */
  counter?: ReactNode
  onContainerMouseDown?: (event: React.MouseEvent<HTMLDivElement>) => void
}

/**
 * Estrutura visual compartilhada pelos campos de formulário:
 * label acima, container azulado com borda inferior, texto de apoio abaixo.
 */
export default function FieldShell({
  id,
  helperId,
  label,
  required,
  helperText,
  error,
  disabled,
  readOnly,
  className,
  children,
  leading,
  trailing,
  multiline,
  active,
  counter,
  onContainerMouseDown,
}: FieldShellProps) {
  const muted = disabled || readOnly
  const supporting = error ?? helperText

  return (
    <div className={cn('flex w-full flex-col', className)}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            'mb-1.5 body-small font-medium',
            disabled ? 'text-neutral-400' : 'text-neutral-800',
          )}
        >
          {label}
          {required && (
            <span aria-hidden className="ml-0.5 text-danger-500">
              *
            </span>
          )}
        </label>
      )}

      <div
        data-active={active || undefined}
        onMouseDown={onContainerMouseDown}
        className={cn(
          'group/field relative flex w-full items-center gap-3 rounded-t-[4px] px-4 transition-colors duration-150',
          multiline ? 'min-h-14 py-3' : 'h-14',
          disabled ? 'cursor-not-allowed bg-neutral-100' : readOnly ? 'bg-neutral-100' : 'bg-input',
          !muted && 'hover:bg-[#dfe3ee]',
        )}
      >
        {leading && (
          <span className={cn('flex shrink-0 [&_svg]:size-5', muted ? 'text-neutral-400' : 'text-neutral-600')}>
            {leading}
          </span>
        )}
        {children}
        {trailing && <span className="flex shrink-0 items-center">{trailing}</span>}

        {/* Indicador inferior: 1px em repouso, 2px azul-marinho no foco, vermelho no erro. */}
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-px',
            error
              ? 'bg-danger-500'
              : disabled
                ? 'bg-[repeating-linear-gradient(90deg,var(--color-neutral-400)_0_4px,transparent_4px_7px)]'
                : readOnly
                  ? 'bg-neutral-300'
                  : 'bg-neutral-600',
          )}
        />
        {!muted && (
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-center scale-x-0 transition-transform duration-200 ease-out',
              'group-focus-within/field:scale-x-100 group-data-[active]/field:scale-x-100',
              error ? 'bg-danger-500' : 'bg-primary-600',
            )}
          />
        )}
      </div>

      {(supporting || counter) && (
        <div className="flex items-start gap-2 px-4 pt-1">
          {supporting && (
            <p
              id={helperId}
              role={error ? 'alert' : undefined}
              className={cn(
                'flex flex-1 items-start gap-1 text-caption',
                error ? 'text-danger-500' : 'text-neutral-600',
              )}
            >
              {error && <CircleAlert strokeWidth={ICON_STROKE} className="mt-px size-3.5 shrink-0" aria-hidden />}
              {supporting}
            </p>
          )}
          {counter && <span className="ml-auto text-caption text-neutral-600">{counter}</span>}
        </div>
      )}
    </div>
  )
}

/** Classes do elemento nativo (input/textarea) dentro do FieldShell. */
export const fieldControlClasses = cn(
  'min-w-0 flex-1 bg-transparent outline-none',
  'body-medium text-neutral-800 placeholder:text-neutral-600',
  'disabled:cursor-not-allowed disabled:text-neutral-400 disabled:placeholder:text-neutral-400',
  'read-only:text-neutral-600',
)
