import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import IconButton from '@/components/ui/IconButton'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  /** Ações do rodapé (alinhadas à direita). */
  footer?: ReactNode
  size?: ModalSize
  /** Fecha ao clicar no overlay (padrão: true). */
  closeOnOverlayClick?: boolean
  /** Fecha com ESC (padrão: true). */
  closeOnEsc?: boolean
  hideCloseButton?: boolean
  /** Elemento que recebe o foco ao abrir (padrão: primeiro campo focável do corpo). */
  initialFocusRef?: RefObject<HTMLElement | null>
  /** Estilo do título: `h4` (padrão) ou `h3` em modais grandes. Padrão automático: h3 para lg/xl. */
  titleVariant?: 'title-h3' | 'title-h4'
  /** Ícone/ilustração exibido acima do título. */
  icon?: ReactNode
  className?: string
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'sm:max-w-[420px]',
  md: 'sm:max-w-[560px]',
  lg: 'sm:max-w-[720px]',
  xl: 'sm:max-w-[960px]',
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Pilha de modais abertos: apenas o do topo responde a ESC/Tab.
const openStack: string[] = []

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnOverlayClick = true,
  closeOnEsc = true,
  hideCloseButton,
  initialFocusRef,
  icon,
  titleVariant,
  className,
}: ModalProps) {
  const id = useId()
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    openStack.push(id)

    // Bloqueia o scroll do body (preservando a largura da barra de rolagem).
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    const focusTimer = window.setTimeout(() => {
      const target =
        initialFocusRef?.current ??
        bodyRef.current?.querySelector<HTMLElement>('input, textarea, select') ??
        panelRef.current?.querySelector<HTMLElement>(`[data-modal-footer] ${FOCUSABLE}`) ??
        panelRef.current
      target?.focus()
    }, 0)

    const handleKey = (event: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== id) return
      if (event.key === 'Escape' && closeOnEsc) {
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null)
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKey)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKey)
      openStack.splice(openStack.indexOf(id), 1)
      if (!openStack.length) {
        document.body.style.overflow = overflow
        document.body.style.paddingRight = paddingRight
      }
      previouslyFocused?.focus?.()
    }
  }, [open, id, closeOnEsc, initialFocusRef])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden
        onClick={closeOnOverlayClick ? onClose : undefined}
        className="absolute inset-0 animate-fade-in bg-[#0b1230]/55 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-dialog-in flex-col overflow-hidden bg-neutral-100 shadow-overlay outline-none',
          'rounded-t-[28px] sm:max-h-[88dvh] sm:rounded-[28px]',
          sizeClasses[size],
          className,
        )}
      >
        {(title || !hideCloseButton) && (
          <header className="flex shrink-0 items-start gap-4 px-6 pt-6">
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              {icon && <div className="flex">{icon}</div>}
              {title && (
                <h2
                  id={titleId}
                  className={cn(titleVariant ?? (size === 'lg' || size === 'xl' ? 'title-h3' : 'title-h4'), 'text-on-surface')}
                >
                  {title}
                </h2>
              )}
              {description && (
                <div id={descId} className="body-medium text-on-surface-variant">
                  {description}
                </div>
              )}
            </div>
            {!hideCloseButton && (
              <IconButton
                variant="ghost"
                label="Fechar"
                icon={<X strokeWidth={ICON_STROKE} />}
                onClick={onClose}
                className="-mt-1 -mr-2"
              />
            )}
          </header>
        )}

        {children && (
          <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-6 pb-2">
            {children}
          </div>
        )}

        {footer ? (
          <footer
            data-modal-footer
            className="flex shrink-0 flex-col-reverse gap-2 px-6 pt-6 pb-6 sm:flex-row sm:items-center sm:justify-end sm:gap-4"
          >
            {footer}
          </footer>
        ) : (
          <div className="h-6 shrink-0" />
        )}
      </div>
    </div>,
    document.body,
  )
}
