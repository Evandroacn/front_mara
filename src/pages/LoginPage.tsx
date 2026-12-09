import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, KeyRound, Loader2 } from 'lucide-react'
import BrandLogo, { BrandMark } from '@/components/layout/BrandLogo'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import PasswordInput from '@/components/ui/PasswordInput'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/services/authService'
import { ICON_STROKE } from '@/lib/icons'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToast()

  const demo = useMemo(() => authService.getDemoCredentials(), [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)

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

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword(demo.password)
    setFieldErrors({})
    setSubmitError(null)
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 bg-neutral-100 lg:grid-cols-2">
      {/* Painel institucional (esquerda no desktop / cabeçalho compacto no mobile) */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-primary-800 px-6 py-8 text-white sm:px-10 lg:px-14 lg:py-12">
        {/* Formas geométricas decorativas */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-primary-500/25" />
          <div className="absolute -bottom-28 -left-20 size-80 rounded-full bg-secondary-500/15" />
          <BrandMark height={220} tone="white" className="absolute -right-12 -bottom-10 opacity-[0.06]" title="" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-secondary-500"
          >
            <BrandLogo height={36} tone="white" />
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

        <div className="relative z-10 flex flex-wrap items-center gap-4 border-t border-white/15 pt-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-[6px] bg-white font-display text-[11px] font-bold text-primary-800">
              UFC
            </span>
            <span className="text-caption leading-tight text-primary-200">
              Universidade Federal
              <br />
              do Ceará
            </span>
          </div>
          <span aria-hidden className="h-6 w-px bg-white/20" />
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-[6px] bg-primary-500 font-display text-[11px] font-bold text-white">
              UV
            </span>
            <span className="text-caption leading-tight text-primary-200">
              Instituto
              <br />
              UFC Virtual
            </span>
          </div>
        </div>
      </aside>

      {/* Formulário de login (direita) */}
      <main className="flex flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="flex w-full max-w-[420px] flex-col gap-8">
          <Link
            to="/catalogo"
            className="inline-flex w-fit items-center gap-2 rounded-[6px] body-small font-medium text-primary-600 transition-colors outline-none hover:text-primary-500 focus-visible:ring-2 focus-visible:ring-primary-300"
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
                className="inline-block rounded-[6px] px-2 py-1 body-small font-medium text-neutral-600 transition-colors outline-none hover:text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-300"
              >
                Esqueceu a senha?
              </Link>
            </div>
          </form>

          {/* Atalho discreto para testar perfis locais antes da integração com o backend */}
          <div className="rounded-[12px] border border-neutral-200 bg-white">
            <button
              type="button"
              onClick={() => setDemoOpen((prev) => !prev)}
              aria-expanded={demoOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left body-small font-medium text-primary-600 outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              <span className="inline-flex items-center gap-2">
                <KeyRound strokeWidth={ICON_STROKE} className="size-4" aria-hidden />
                Contas de demonstração
              </span>
              {demoOpen ? (
                <ChevronUp strokeWidth={ICON_STROKE} className="size-4" aria-hidden />
              ) : (
                <ChevronDown strokeWidth={ICON_STROKE} className="size-4" aria-hidden />
              )}
            </button>

            {demoOpen && (
              <div className="flex flex-col gap-2 border-t border-neutral-200 p-3">
                {demo.admin && (
                  <button
                    type="button"
                    onClick={() => fillDemo(demo.admin!.email)}
                    className="flex cursor-pointer flex-col rounded-[8px] px-3 py-2 text-left transition-colors hover:bg-primary-100"
                  >
                    <span className="body-small font-semibold text-primary-800">Orientadora (Admin)</span>
                    <span className="text-caption text-neutral-600">{demo.admin.email}</span>
                  </button>
                )}
                {demo.activeBolsista && (
                  <button
                    type="button"
                    onClick={() => fillDemo(demo.activeBolsista!.email)}
                    className="flex cursor-pointer flex-col rounded-[8px] px-3 py-2 text-left transition-colors hover:bg-primary-100"
                  >
                    <span className="body-small font-semibold text-primary-800">Bolsista ativo</span>
                    <span className="text-caption text-neutral-600">{demo.activeBolsista.email}</span>
                  </button>
                )}
                {demo.inactiveBolsista && (
                  <button
                    type="button"
                    onClick={() => fillDemo(demo.inactiveBolsista!.email)}
                    className="flex cursor-pointer flex-col rounded-[8px] px-3 py-2 text-left transition-colors hover:bg-danger-100/70"
                  >
                    <span className="body-small font-semibold text-danger-600">Ex-bolsista (testar bloqueio)</span>
                    <span className="text-caption text-neutral-600">{demo.inactiveBolsista.email}</span>
                  </button>
                )}
                <p className="px-3 pt-1 text-caption text-neutral-600">
                  Senha mockada: <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono">{demo.password}</code>
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}