import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type ToastKind = 'success' | 'error' | 'warning' | 'info'

export interface ToastOptions {
  kind?: ToastKind
  title: string
  description?: string
  /** Tempo em ms até fechar sozinho. Use 0 para manter aberto. Padrão: 5000. */
  duration?: number
}

interface ToastItem extends Required<Omit<ToastOptions, 'description'>> {
  id: number
  description?: string
}

interface ToastContextValue {
  toast: (options: ToastOptions) => number
  success: (title: string, description?: string) => number
  error: (title: string, description?: string) => number
  warning: (title: string, description?: string) => number
  info: (title: string, description?: string) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export const toastStyles: Record<ToastKind, { icon: typeof Info; accent: string; iconColor: string; bar: string }> = {
  success: { icon: CircleCheck, accent: 'border-l-success-500', iconColor: 'text-success-500', bar: 'bg-success-500' },
  error: { icon: CircleX, accent: 'border-l-danger-500', iconColor: 'text-danger-500', bar: 'bg-danger-500' },
  warning: { icon: TriangleAlert, accent: 'border-l-warning-500', iconColor: 'text-warning-700', bar: 'bg-warning-500' },
  info: { icon: Info, accent: 'border-l-info-500', iconColor: 'text-info-500', bar: 'bg-info-500' },
}

function ToastCard({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(item.duration)
  const startedAt = useRef(Date.now())
  const { icon: Icon, accent, iconColor, bar } = toastStyles[item.kind]

  useEffect(() => {
    if (!item.duration || paused) return
    startedAt.current = Date.now()
    const timer = window.setTimeout(onClose, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current -= Date.now() - startedAt.current
    }
  }, [paused, item.duration, onClose])

  return (
    <div
      role={item.kind === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'pointer-events-auto relative flex w-full animate-toast-in items-start gap-3 overflow-hidden rounded-[12px] border border-l-4 border-neutral-200 bg-white py-3.5 pr-2 pl-4 shadow-overlay',
        accent,
      )}
    >
      <Icon strokeWidth={ICON_STROKE} className={cn('mt-0.5 size-5 shrink-0', iconColor)} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="body-large text-primary-600">{item.title}</p>
        {item.description && <p className="mt-0.5 body-small text-neutral-600">{item.description}</p>}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar notificação"
        title="Fechar"
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-600 outline-none transition-colors hover:bg-primary-100 hover:text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-300"
      >
        <X strokeWidth={ICON_STROKE} className="size-[18px]" />
      </button>
      {item.duration > 0 && (
        <span
          aria-hidden
          className={cn('toast-progress absolute bottom-0 left-0 h-[3px] w-full origin-left opacity-60', bar)}
          style={{ animationDuration: `${item.duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
        />
      )}
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), [])

  const toast = useCallback((options: ToastOptions) => {
    const id = nextId.current++
    const item: ToastItem = { id, kind: options.kind ?? 'info', title: options.title, description: options.description, duration: options.duration ?? 5000 }
    setItems((list) => [...list.slice(-3), item])
    return id
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      dismiss,
      success: (title, description) => toast({ kind: 'success', title, description }),
      error: (title, description) => toast({ kind: 'error', title, description }),
      warning: (title, description) => toast({ kind: 'warning', title, description }),
      info: (title, description) => toast({ kind: 'info', title, description }),
    }),
    [toast, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 top-3 z-[60] flex flex-col gap-2 sm:inset-x-auto sm:top-5 sm:right-5 sm:w-[380px]"
      >
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onClose={() => dismiss(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast deve ser usado dentro de <ToastProvider>.')
  return context
}

export default ToastProvider
