import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import PasswordInput from '@/components/ui/PasswordInput'
import { useToast } from '@/components/ui/Toast'
import { authService } from '@/services/authService'
import { ICON_STROKE } from '@/lib/icons'

const PUBLIC_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const toast = useToast()

  const [checking, setChecking] = useState(true)
  const [tokenError, setTokenError] = useState<string | null>(null)

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      setTokenError('Link de redefinição inválido ou expirado.')
      setChecking(false)
      return
    }
    setChecking(true)
    setTokenError(null)
    authService
      .validateResetToken(token)
      .catch((err) => {
        setTokenError(err instanceof Error ? err.message : 'Este link de redefinição expirou ou já foi utilizado.')
      })
      .finally(() => setChecking(false))
  }, [token])

  const validate = () => {
    const next: { password?: string; confirmPassword?: string } = {}
    if (!password) next.password = 'Informe a nova senha.'
    else if (password.length < 8) next.password = 'A senha deve ter no mínimo 8 caracteres.'

    if (!confirmPassword) next.confirmPassword = 'Confirme a nova senha.'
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
      await authService.resetPassword(token, password)
      toast.success('Senha atualizada com sucesso!', 'Faça login com sua nova senha.')
      navigate('/login', { replace: true })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível atualizar a senha.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <PublicHeader links={PUBLIC_LINKS} />

      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-5 pt-32 pb-24 sm:px-8 sm:pt-36">
        {checking ? (
          <div className="flex flex-col gap-4 py-10" aria-busy="true">
            <div className="h-10 w-64 animate-pulse rounded bg-primary-100" />
            <div className="h-5 w-full animate-pulse rounded bg-primary-100" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="h-14 animate-pulse rounded bg-primary-100" />
              <div className="h-14 animate-pulse rounded bg-primary-100" />
            </div>
          </div>
        ) : tokenError ? (
          <div className="flex flex-col gap-6">
            <h1 className="title-h2 text-neutral-900">Recuperação de Senha</h1>
            <AlertBanner
              kind="error"
              title="Link indisponível"
              action={
                <Button size="sm" variant="primary" onClick={() => navigate('/esqueci-senha')}>
                  Solicitar novo link
                </Button>
              }
            >
              {tokenError}
            </AlertBanner>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h1 className="title-h2 text-neutral-900">Recuperação de Senha</h1>
              <p className="subtitle-h4 text-neutral-600">
                Agora, você pode criar uma nova senha. Escolha uma senha forte e única. Isso ajudará a manter sua conta
                segura.
              </p>
            </div>

            {submitError && (
              <AlertBanner kind="error" title="Erro ao redefinir senha" onDismiss={() => setSubmitError(null)}>
                {submitError}
              </AlertBanner>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8 pt-2">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <PasswordInput
                  placeholder="Senha"
                  aria-label="Nova senha"
                  autoComplete="new-password"
                  required
                  helperText="Campo obrigatório • mínimo 8 caracteres"
                  error={errors.password}
                  value={password}
                  disabled={submitting}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                  }}
                />

                <PasswordInput
                  placeholder="Confirme a senha"
                  aria-label="Confirme a nova senha"
                  autoComplete="new-password"
                  required
                  helperText="Campo obrigatório"
                  error={errors.confirmPassword}
                  value={confirmPassword}
                  disabled={submitting}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button type="button" variant="ghost" size="lg" disabled={submitting} onClick={() => navigate('/login')}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  leftIcon={submitting ? <Loader2 strokeWidth={ICON_STROKE} className="animate-spin" /> : undefined}
                >
                  {submitting ? 'Alterando...' : 'Alterar'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}