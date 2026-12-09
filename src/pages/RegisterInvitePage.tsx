import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import BrandLogo from '@/components/layout/BrandLogo'
import AlertBanner from '@/components/ui/AlertBanner'
import AvatarUpload from '@/components/ui/AvatarUpload'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import PasswordInput from '@/components/ui/PasswordInput'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { authService } from '@/services/authService'
import { ICON_STROKE } from '@/lib/icons'

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

interface RegisterErrors {
  name?: string
  matricula?: string
  phone?: string
  password?: string
  confirmPassword?: string
}

export default function RegisterInvitePage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const toast = useToast()

  const [checking, setChecking] = useState(true)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')

  const [avatarUrl, setAvatarUrl] = useState<string | undefined>()
  const [name, setName] = useState('')
  const [matricula, setMatricula] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [errors, setErrors] = useState<RegisterErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      setInviteError('Link de convite inválido ou ausente.')
      setChecking(false)
      return
    }
    setChecking(true)
    setInviteError(null)
    authService
      .validateInviteToken(token)
      .then((invite) => {
        setInviteEmail(invite.email)
        if (invite.name) setName(invite.name)
      })
      .catch((err) => {
        setInviteError(
          err instanceof Error
            ? err.message
            : 'Este link de convite expirou ou foi invalidado. Solicite um novo convite à coordenação do projeto.',
        )
      })
      .finally(() => setChecking(false))
  }, [token])

  const clearError = (field: keyof RegisterErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const next: RegisterErrors = {}
    if (!name.trim()) next.name = 'Informe seu nome completo.'

    const cleanMatricula = matricula.replace(/\D/g, '')
    if (!cleanMatricula) next.matricula = 'Informe sua matrícula da UFC.'
    else if (!/^\d{6}$/.test(cleanMatricula)) next.matricula = 'A matrícula deve conter exatamente 6 dígitos numéricos.'

    const phoneDigits = phone.replace(/\D/g, '')
    if (!phoneDigits) next.phone = 'Informe seu telefone.'
    else if (phoneDigits.length < 10) next.phone = 'Informe um telefone válido com DDD.'

    if (!password) next.password = 'Defina uma senha de acesso.'
    else if (password.length < 8) next.password = 'A senha deve ter no mínimo 8 caracteres.'

    if (!confirmPassword) next.confirmPassword = 'Confirme sua senha.'
    else if (confirmPassword !== password) next.confirmPassword = 'As senhas não coincidem.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!token) return
    setSubmitError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      await authService.completeRegistration(token, {
        name: name.trim(),
        matricula: matricula.replace(/\D/g, ''),
        phone,
        password,
        avatarUrl,
      })
      toast.success('Conta ativada com sucesso!', 'Faça login para acessar o painel.')
      navigate('/login', { replace: true })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível concluir seu cadastro.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-100">
      <main className="mx-auto flex w-full max-w-[820px] flex-1 flex-col gap-8 px-5 py-10 sm:px-8 sm:py-14">
        {/* Topo limpo: seta de voltar + marca oficial */}
        <div className="flex items-center justify-between gap-4">
          <IconButton
            label="Voltar para login"
            icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
            size="lg"
            onClick={() => navigate('/login')}
          />
          <BrandLogo height={56} />
          <span className="size-12 shrink-0" aria-hidden />
        </div>

        {checking ? (
          <div className="flex flex-col gap-5 py-10" aria-busy="true">
            <div className="h-10 w-60 animate-pulse rounded bg-primary-100" />
            <div className="h-5 w-full animate-pulse rounded bg-primary-100" />
            <div className="mx-auto my-4 size-28 animate-pulse rounded-full bg-primary-100" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-14 animate-pulse rounded bg-primary-100" />
              <div className="h-14 animate-pulse rounded bg-primary-100" />
            </div>
          </div>
        ) : inviteError ? (
          <div className="flex flex-col gap-6">
            <h1 className="title-h2 text-neutral-900">Cadastro inicial</h1>
            <AlertBanner
              kind="error"
              title="Convite indisponível"
              action={
                <Button size="sm" variant="primary" onClick={() => navigate('/login')}>
                  Ir para o login
                </Button>
              }
            >
              {inviteError}
            </AlertBanner>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h1 className="title-h2 text-neutral-900">Cadastro inicial</h1>
              <p className="subtitle-h4 text-neutral-600">
                Bem-vindo à etapa de cadastro! Aqui, você pode completar seu perfil após receber o convite por e-mail.
                Basta inserir suas informações iniciais para ativar sua conta e começar a aproveitar todos os recursos do
                nosso sistema.
              </p>
            </div>

            {submitError && (
              <AlertBanner kind="error" title="Erro ao concluir cadastro" onDismiss={() => setSubmitError(null)}>
                {submitError}
              </AlertBanner>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
              <div className="flex flex-col items-center gap-2">
                <AvatarUpload
                  value={avatarUrl}
                  disabled={submitting}
                  label="Adicionar foto de perfil (opcional)"
                  onChange={(_file, previewUrl) => setAvatarUrl(previewUrl)}
                />
                <span className="text-caption text-neutral-600">Foto de perfil opcional (PNG ou JPG)</span>
              </div>

              <section className="flex flex-col gap-4">
                <h2 className="subtitle-h3 font-semibold text-neutral-900">Informações básicas</h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <TextInput
                    label="Nome"
                    placeholder="Digite seu nome completo"
                    autoComplete="name"
                    required
                    helperText="Campo obrigatório"
                    error={errors.name}
                    value={name}
                    disabled={submitting}
                    onChange={(e) => {
                      setName(e.target.value)
                      clearError('name')
                    }}
                  />

                  <TextInput
                    label="E-mail"
                    type="email"
                    value={inviteEmail}
                    readOnly
                    helperText="Vinculado ao convite recebido"
                  />

                  <TextInput
                    label="Matrícula"
                    placeholder="000000"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    helperText="Campo obrigatório • 6 dígitos numéricos"
                    error={errors.matricula}
                    value={matricula}
                    disabled={submitting}
                    onChange={(e) => {
                      setMatricula(e.target.value.replace(/\D/g, '').slice(0, 6))
                      clearError('matricula')
                    }}
                  />

                  <TextInput
                    label="Telefone"
                    placeholder="(85) 99999-9999"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={15}
                    required
                    helperText="Campo obrigatório"
                    error={errors.phone}
                    value={phone}
                    disabled={submitting}
                    onChange={(e) => {
                      setPhone(formatPhone(e.target.value))
                      clearError('phone')
                    }}
                  />
                </div>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="subtitle-h3 font-semibold text-neutral-900">Segurança</h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <PasswordInput
                    label="Senha"
                    placeholder="Crie uma senha forte"
                    autoComplete="new-password"
                    required
                    helperText="Campo obrigatório • mínimo de 8 caracteres"
                    error={errors.password}
                    value={password}
                    disabled={submitting}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      clearError('password')
                    }}
                  />

                  <PasswordInput
                    label="Confirme a senha"
                    placeholder="Repita sua senha"
                    autoComplete="new-password"
                    required
                    helperText="Campo obrigatório"
                    error={errors.confirmPassword}
                    value={confirmPassword}
                    disabled={submitting}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      clearError('confirmPassword')
                    }}
                  />
                </div>
              </section>

              <div className="flex justify-center pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  leftIcon={submitting ? <Loader2 strokeWidth={ICON_STROKE} className="animate-spin" /> : undefined}
                >
                  {submitting ? 'Concluindo cadastro...' : 'Concluir cadastro'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}