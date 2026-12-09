import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { BadgeCheck, Lock, Mail, Phone, User as UserIcon } from 'lucide-react'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import AvatarUpload from '@/components/ui/AvatarUpload'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import PasswordInput from '@/components/ui/PasswordInput'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/services/authService'
import { ApiError } from '@/services/http'
import { ICON_STROKE } from '@/lib/icons'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

/* ------------------------------------------------------------------ */
/* 1. Meu Perfil (visualização em modo leitura + edição direta da foto) */
/* ------------------------------------------------------------------ */

export interface ProfileViewModalProps {
  open: boolean
  onClose: () => void
  onOpenChangePhone?: () => void
  onOpenChangeEmail?: () => void
  onOpenChangePassword?: () => void
}

export function ProfileViewModal({
  open,
  onClose,
  onOpenChangePhone,
  onOpenChangeEmail,
  onOpenChangePassword,
}: ProfileViewModalProps) {
  const { user, updateUser } = useAuth()
  const toast = useToast()
  const [savingPhoto, setSavingPhoto] = useState(false)

  const roleVariant =
    user?.role === 'admin' ? 'orientadora' : user?.role === 'ex-bolsista' ? 'ex-bolsista' : 'bolsista'

  const handlePhotoChange = async (_file: File, previewUrl: string) => {
    if (!user) return
    setSavingPhoto(true)
    try {
      const updated = await authService.updateProfile(user.id, { avatarUrl: previewUrl })
      updateUser(updated)
      toast.success('Foto atualizada', 'Sua nova foto de perfil foi salva.')
    } catch (err) {
      toast.error('Não foi possível atualizar a foto', err instanceof Error ? err.message : undefined)
    } finally {
      setSavingPhoto(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={savingPhoto ? () => {} : onClose}
      size="md"
      title="Meu Perfil"
      description="Visualize suas informações cadastrais ou atualize sua foto de perfil."
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {onOpenChangePassword ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Lock strokeWidth={ICON_STROKE} />}
              onClick={onOpenChangePassword}
            >
              Alterar senha
            </Button>
          ) : (
            <span />
          )}
          <Button variant="primary" onClick={onClose}>
            Fechar
          </Button>
        </div>
      }
    >
      {user && (
        <div className="flex flex-col gap-6">
          {/* Foto editável diretamente + papel */}
          <div className="flex flex-col items-center gap-2.5">
            <AvatarUpload
              value={user.avatarUrl}
              disabled={savingPhoto}
              label="Alterar foto de perfil"
              onChange={handlePhotoChange}
            />
            <Badge variant={roleVariant} />
            <span className="text-caption text-neutral-600">Clique no lápis para alterar sua foto</span>
          </div>

          {/* Dados cadastrais em modo somente leitura */}
          <dl className="flex flex-col divide-y divide-neutral-200 rounded-[12px] border border-neutral-200 bg-neutral-100/70">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <UserIcon strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
              <div className="min-w-0 flex-1">
                <dt className="text-caption text-neutral-600">Nome completo</dt>
                <dd className="truncate body-medium font-medium text-primary-800">{user.name}</dd>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3.5">
              <BadgeCheck strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
              <div className="min-w-0 flex-1">
                <dt className="text-caption text-neutral-600">Matrícula</dt>
                <dd className="truncate body-medium font-medium text-primary-800">
                  {user.matricula || 'Não informada'}
                </dd>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Mail strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
                <div className="min-w-0 flex-1">
                  <dt className="text-caption text-neutral-600">E-mail</dt>
                  <dd className="truncate body-medium font-medium text-primary-800">{user.email}</dd>
                </div>
              </div>
              {onOpenChangeEmail && (
                <Button size="sm" variant="ghost" onClick={onOpenChangeEmail}>
                  Alterar
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Phone strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
                <div className="min-w-0 flex-1">
                  <dt className="text-caption text-neutral-600">Telefone</dt>
                  <dd className="truncate body-medium font-medium text-primary-800">
                    {user.phone || 'Não informado'}
                  </dd>
                </div>
              </div>
              {onOpenChangePhone && (
                <Button size="sm" variant="ghost" onClick={onOpenChangePhone}>
                  Alterar
                </Button>
              )}
            </div>
          </dl>
        </div>
      )}
    </Modal>
  )
}

/** Alias de compatibilidade caso algum arquivo antigo importe EditProfileModal. */
export { ProfileViewModal as EditProfileModal }

/* ------------------------------------------------------------------ */
/* 2. Alterar Telefone                                                */
/* ------------------------------------------------------------------ */

export function ChangePhoneModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, updateUser } = useAuth()
  const toast = useToast()
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open && user) {
      setPhone(user.phone ?? '')
      setError(undefined)
    }
  }, [open, user])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user) return
    const digits = phone.replace(/\D/g, '')
    if (!digits) return setError('Informe seu telefone.')
    if (digits.length < 10) return setError('Informe um número válido com DDD.')

    setSaving(true)
    try {
      const updated = await authService.updateProfile(user.id, { phone: phone.trim() })
      updateUser(updated)
      toast.success('Telefone atualizado', 'Seu número de contato foi salvo.')
      onClose()
    } catch (err) {
      toast.error('Não foi possível atualizar o telefone', err instanceof Error ? err.message : undefined)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      size="sm"
      title="Alterar telefone"
      description="Informe seu novo número de telefone. A atualização é aplicada imediatamente."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="change-phone-form" isLoading={saving}>
            Atualizar telefone
          </Button>
        </>
      }
    >
      <form id="change-phone-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <TextInput
          label="Telefone"
          type="tel"
          inputMode="tel"
          maxLength={15}
          required
          placeholder="(85) 99999-9999"
          helperText="Campo obrigatório"
          value={phone}
          error={error}
          disabled={saving}
          onChange={(e) => {
            setPhone(formatPhone(e.target.value))
            if (error) setError(undefined)
          }}
        />
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Alterar E-mail                                                  */
/* ------------------------------------------------------------------ */

export function ChangeEmailModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const toast = useToast()
  const [newEmail, setNewEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ newEmail?: string; password?: string }>({})
  const [saving, setSaving] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setNewEmail('')
      setPassword('')
      setErrors({})
      setSentTo(null)
    }
  }, [open])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user) return

    const next: { newEmail?: string; password?: string } = {}
    const clean = newEmail.trim().toLowerCase()
    if (!clean) next.newEmail = 'Informe o novo endereço de e-mail.'
    else if (!EMAIL_REGEX.test(clean)) next.newEmail = 'Informe um endereço de e-mail válido.'
    else if (clean === user.email.toLowerCase()) next.newEmail = 'O novo e-mail deve ser diferente do atual.'

    if (!password) next.password = 'Informe sua senha atual.'

    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    try {
      await authService.changeEmail(user.id, clean, password)
      setSentTo(clean)
      setNewEmail('')
      setPassword('')
      toast.info('Confirmação enviada', `Verifique o link enviado para ${clean}.`)
    } catch (err) {
      if (err instanceof ApiError && err.code === 'WRONG_PASSWORD') {
        setErrors({ password: err.message })
      } else if (err instanceof ApiError && err.code === 'EMAIL_IN_USE') {
        setErrors({ newEmail: err.message })
      } else {
        toast.error('Não foi possível solicitar a alteração', err instanceof Error ? err.message : undefined)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      size="sm"
      title="Alterar e-mail"
      description="Confirme sua senha atual para solicitar a troca. O login só muda após confirmar o novo endereço."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            {sentTo ? 'Fechar' : 'Cancelar'}
          </Button>
          {!sentTo && (
            <Button type="submit" form="change-email-form" isLoading={saving}>
              Solicitar alteração
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {sentTo ? (
          <AlertBanner kind="success" title="Link de confirmação enviado">
            Enviamos uma confirmação para <strong>{sentTo}</strong>. Acesse sua caixa de entrada para concluir a troca
            do e-mail de acesso.
          </AlertBanner>
        ) : (
          <form id="change-email-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
            <TextInput label="E-mail atual" readOnly value={user?.email ?? ''} />
            <TextInput
              label="Novo e-mail"
              type="email"
              required
              placeholder="novo.email@ufc.br"
              helperText="Campo obrigatório"
              value={newEmail}
              error={errors.newEmail}
              disabled={saving}
              onChange={(e) => {
                setNewEmail(e.target.value)
                if (errors.newEmail) setErrors((prev) => ({ ...prev, newEmail: undefined }))
              }}
            />
            <PasswordInput
              label="Senha atual"
              required
              placeholder="Confirme sua senha atual"
              helperText="Campo obrigatório"
              value={password}
              error={errors.password}
              disabled={saving}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
              }}
            />
          </form>
        )}
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Alterar Senha                                                   */
/* ------------------------------------------------------------------ */

export function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const toast = useToast()
  const [values, setValues] = useState({ current: '', next: '', confirm: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof values, string>>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setValues({ current: '', next: '', confirm: '' })
      setErrors({})
    }
  }, [open])

  const set = (key: keyof typeof values) => (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user) return
    const nextErrors: typeof errors = {}
    if (!values.current) nextErrors.current = 'Informe sua senha atual.'
    if (values.next.length < 8) nextErrors.next = 'A nova senha deve ter no mínimo 8 caracteres.'
    if (values.confirm !== values.next) nextErrors.confirm = 'As senhas não coincidem.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    try {
      await authService.changePassword(user.id, values.current, values.next)
      toast.success('Senha alterada com sucesso!', 'Use a nova senha no próximo acesso.')
      onClose()
    } catch (err) {
      if (err instanceof ApiError && err.code === 'WRONG_PASSWORD') setErrors({ current: err.message })
      else toast.error('Não foi possível alterar a senha', err instanceof Error ? err.message : undefined)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      size="sm"
      title="Alterar senha"
      description="Por segurança, confirme sua senha atual antes de definir uma nova."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="change-password-form" isLoading={saving}>
            Atualizar senha
          </Button>
        </>
      }
    >
      <form id="change-password-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <PasswordInput
          label="Senha atual"
          required
          helperText="Campo obrigatório"
          value={values.current}
          onChange={set('current')}
          error={errors.current}
        />
        <PasswordInput
          label="Nova senha"
          required
          autoComplete="new-password"
          helperText="Campo obrigatório • mínimo de 8 caracteres"
          value={values.next}
          onChange={set('next')}
          error={errors.next}
        />
        <PasswordInput
          label="Confirmar nova senha"
          required
          autoComplete="new-password"
          helperText="Campo obrigatório"
          value={values.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
        />
      </form>
    </Modal>
  )
}