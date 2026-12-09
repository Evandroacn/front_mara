import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import TextInput from '@/components/ui/TextInput'
import { authService } from '@/services/authService'
import { ICON_STROKE } from '@/lib/icons'

const PUBLIC_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | undefined>()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [demoToken, setDemoToken] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const cleanEmail = email.trim()

    if (!cleanEmail) {
      setEmailError('Campo obrigatório.')
      return
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setEmailError('Informe um endereço de e-mail válido.')
      return
    }

    setEmailError(undefined)
    setSubmitting(true)
    try {
      await authService.forgotPassword(cleanEmail)
      setDemoToken(authService.createDemoResetToken(cleanEmail))
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <PublicHeader links={PUBLIC_LINKS} />

      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-5 pt-32 pb-24 sm:px-8 sm:pt-36">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="title-h2 text-neutral-900">Recuperação de Senha</h1>
            <p className="subtitle-h4 text-neutral-600">
              Insira seu e-mail cadastrado para receber um link que permitirá redefinir sua senha. Verifique sua caixa de
              entrada e siga as instruções para acessar sua conta novamente.
            </p>
          </div>

          {submitted && (
            <AlertBanner
              kind="success"
              title="Solicitação recebida"
              action={
                demoToken ? (
                  <Button
                    size="sm"
                    variant="outline"
                    rightIcon={<ArrowRight strokeWidth={ICON_STROKE} />}
                    onClick={() => navigate(`/recuperar-senha/${demoToken}`)}
                  >
                    Simular abertura do link do e-mail
                  </Button>
                ) : undefined
              }
            >
              Se o e-mail informado estiver associado a uma conta ativa, você receberá as instruções para redefinir sua
              senha em instantes.
            </AlertBanner>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8 pt-2">
            <TextInput
              type="email"
              autoComplete="email"
              placeholder="E-mail"
              aria-label="E-mail"
              required
              helperText="Campo obrigatório"
              error={emailError}
              value={email}
              disabled={submitting}
              onChange={(e) => {
                setEmail(e.target.value)
                if (emailError) setEmailError(undefined)
              }}
            />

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
                {submitting ? 'Enviando...' : 'Enviar'}
              </Button>
            </div>
          </form>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}