import { useEffect, useState, type ReactNode } from 'react'
import { Archive, EyeOff, Trash2, UserCheck, UserX, TriangleAlert } from 'lucide-react'
import Modal from './Modal'
import Button, { type ButtonVariant } from '@/components/ui/Button'
import TextInput from '@/components/ui/TextInput'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type ConfirmKind = 'deactivate' | 'reactivate' | 'archive' | 'unpublish' | 'delete' | 'custom'
export type ConfirmTone = 'danger' | 'warning' | 'primary'

export interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  /** Pode retornar Promise — o botão exibe loading até concluir. */
  onConfirm: () => void | Promise<void>
  /** Pré-define título, texto, ícone e tom para as ações críticas do sistema. */
  kind?: ConfirmKind
  /** Nome do alvo (bolsista ou atividade), usado nas mensagens padrão. */
  subject?: string
  title?: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: ConfirmTone
  /** Exige digitar este texto para habilitar a confirmação (ex.: exclusão definitiva). */
  confirmationText?: string
}

interface Preset {
  title: string
  description: (subject: string) => ReactNode
  confirmLabel: string
  tone: ConfirmTone
  icon: typeof Trash2
}

const presets: Record<Exclude<ConfirmKind, 'custom'>, Preset> = {
  deactivate: {
    title: 'Desativar bolsista?',
    description: (s) => (
      <>
        <strong className="font-medium text-on-surface">{s}</strong> perderá o acesso ao painel e passará a constar como
        ex-bolsista. As atividades criadas continuam no catálogo.
      </>
    ),
    confirmLabel: 'Desativar',
    tone: 'danger',
    icon: UserX,
  },
  reactivate: {
    title: 'Reativar bolsista?',
    description: (s) => (
      <>
        <strong className="font-medium text-on-surface">{s}</strong> voltará a ter acesso ao painel com o papel de bolsista.
      </>
    ),
    confirmLabel: 'Reativar',
    tone: 'primary',
    icon: UserCheck,
  },
  archive: {
    title: 'Arquivar atividade?',
    description: (s) => (
      <>
        "<strong className="font-medium text-on-surface">{s}</strong>" sairá do catálogo e ficará disponível apenas na aba
        Arquivadas. Você pode reativá-la depois.
      </>
    ),
    confirmLabel: 'Arquivar',
    tone: 'warning',
    icon: Archive,
  },
  unpublish: {
    title: 'Despublicar atividade?',
    description: (s) => (
      <>
        "<strong className="font-medium text-on-surface">{s}</strong>" deixará de aparecer para professores no catálogo
        público e voltará para rascunho.
      </>
    ),
    confirmLabel: 'Despublicar',
    tone: 'warning',
    icon: EyeOff,
  },
  delete: {
    title: 'Excluir definitivamente?',
    description: (s) => (
      <>
        "<strong className="font-medium text-on-surface">{s}</strong>" e todos os seus anexos serão removidos. Esta ação
        não pode ser desfeita.
      </>
    ),
    confirmLabel: 'Excluir definitivamente',
    tone: 'danger',
    icon: Trash2,
  },
}

const toneStyles: Record<ConfirmTone, { iconBox: string; button: ButtonVariant }> = {
  danger: { iconBox: 'bg-danger-100 text-danger-600', button: 'destructive' },
  warning: { iconBox: 'bg-warning-100 text-warning-700', button: 'secondary' },
  primary: { iconBox: 'bg-primary-100 text-primary-600', button: 'primary' },
}

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  kind = 'custom',
  subject = '',
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone,
  confirmationText,
}: ConfirmModalProps) {
  const preset = kind === 'custom' ? undefined : presets[kind]
  const finalTone = tone ?? preset?.tone ?? 'primary'
  const Icon = preset?.icon ?? TriangleAlert
  const [loading, setLoading] = useState(false)
  const [typed, setTyped] = useState('')

  useEffect(() => {
    if (open) {
      setTyped('')
      setLoading(false)
    }
  }, [open])

  const blocked = Boolean(confirmationText) && typed.trim() !== confirmationText

  const handleConfirm = async () => {
    try {
      setLoading(true)
      await onConfirm()
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      size="sm"
      closeOnOverlayClick={!loading}
      icon={
        <span className={cn('flex size-12 items-center justify-center rounded-[14px]', toneStyles[finalTone].iconBox)}>
          <Icon strokeWidth={ICON_STROKE} className="size-6" />
        </span>
      }
      title={title ?? preset?.title ?? 'Confirmar ação'}
      description={description ?? preset?.description(subject)}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={toneStyles[finalTone].button} onClick={handleConfirm} isLoading={loading} disabled={blocked}>
            {confirmLabel ?? preset?.confirmLabel ?? 'Confirmar'}
          </Button>
        </>
      }
    >
      {confirmationText && (
        <TextInput
          label={`Digite "${confirmationText}" para confirmar`}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          placeholder={confirmationText}
        />
      )}
    </Modal>
  )
}
