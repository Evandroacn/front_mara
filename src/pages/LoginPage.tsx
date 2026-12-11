import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import BrandLogo from '@/components/layout/BrandLogo'
import { BrandStar } from '@/components/layout/DecorativeShapes'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import PasswordInput from '@/components/ui/PasswordInput'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { ICON_STROKE } from '@/lib/icons'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const errors: { email?: string; password?: string } = {}
    if (!email.trim()) errors.email = 'Informe seu e-mail institucional.'
    else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Informe um endereço de e-mail válido.'

    if (!password) errors.password = 'Informe sua senha.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const user = await login(email.trim(), password)
      toast.success(`Bem-vindo(a), ${user.name.split(' ')[0]}!`)
      navigate('/painel', { replace: true })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível entrar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-neutral-100 lg:grid-cols-2">
      {/* Painel institucional (esquerda no desktop / cabeçalho compacto no mobile) */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-primary-800 px-6 py-8 text-white sm:px-10 lg:px-14 lg:py-12">
        {/* Estrela decorativa da identidade visual */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <BrandStar className="absolute top-1/2 left-1/2 w-[920px] max-w-none -translate-x-[36%] -translate-y-[46%] bg-white opacity-[0.07] lg:w-[1120px]" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
          >
            <BrandLogo height={56} tone="white" />
          </Link>
        </div>

        <div className="relative z-10 my-8 flex max-w-[460px] flex-col gap-4 lg:my-0">
          <span className="w-fit rounded-full bg-secondary-500/20 px-3 py-1 text-caption font-semibold text-secondary-300">
            Projeto de Extensão · UFC
          </span>
          <h1 className="title-h2 text-white">Pensamento Computacional nas Escolas</h1>
          <p className="body-medium text-primary-200">
            Ambiente interno para documentação, revisão e catalogação de planos de aula plugados e desplugados da equipe
            do Instituto UFC Virtual.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-6 border-t border-white/15 pt-5">
          <img
            src={`${import.meta.env.BASE_URL}assets/UFC_Virtual.png`}
            alt="Instituto UFC Virtual"
            className="h-9 w-auto object-contain brightness-0 invert opacity-90"
          />
          <span aria-hidden className="h-7 w-px bg-white/20" />
          <img
            src={`${import.meta.env.BASE_URL}assets/smdlogo.png`}
            alt="Sistemas e Mídias Digitais"
            className="h-9 w-auto object-contain brightness-0 invert opacity-90"
          />
        </div>
      </aside>

      {/* Formulário de login (direita) */}
      <main className="flex flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="flex w-full max-w-[420px] flex-col gap-8">
          <Link
            to="/catalogo"
            className="inline-flex w-fit items-center gap-2 rounded-[6px] body-small font-medium text-primary-600 transition-colors outline-none hover:text-primary-600/75 focus-visible:ring-2 focus-visible:ring-primary-300"
          >
            <ArrowLeft strokeWidth={ICON_STROKE} className="size-4" aria-hidden />
            Voltar ao catálogo
          </Link>

          <div className="flex flex-col gap-2">
            <h2 className="title-h3 text-primary-800">Acesso da Equipe</h2>
            <p className="body-medium text-neutral-600">
              Entre com seu e-mail institucional para gerenciar os planos de aula
            </p>
          </div>

          {submitError && (
            <AlertBanner kind="error" title="Não foi possível autenticar" onDismiss={() => setSubmitError(null)}>
              {submitError}
            </AlertBanner>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <TextInput
              label="E-mail"
              required
              type="email"
              autoComplete="email"
              placeholder="seu.email@ufc.br"
              value={email}
              error={fieldErrors.email}
              disabled={submitting}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
            />

            <PasswordInput
              label="Senha"
              required
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              error={fieldErrors.password}
              disabled={submitting}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
              }}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              leftIcon={submitting ? <Loader2 strokeWidth={ICON_STROKE} className="animate-spin" /> : undefined}
              className="mt-1 w-full"
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </Button>

            <div className="text-center">
              <Link
                to="/esqueci-senha"
                className="inline-block rounded-[6px] px-2 py-1 body-small font-medium text-neutral-600 transition-colors outline-none hover:text-primary-600/85 focus-visible:ring-2 focus-visible:ring-primary-300"
              >
                Esqueceu a senha?
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}