import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import { ICON_STROKE } from '@/lib/icons'

export default function PlaceholderPage({ title, description, embedded }: { title: string; description?: string; embedded?: boolean }) {
  const { pathname } = useLocation()
  const params = useParams()

  return (
    <section
      className={
        embedded ? 'flex flex-col items-start gap-5 py-6' : 'mx-auto flex min-h-dvh max-w-2xl flex-col items-start justify-center gap-5 px-6 py-16'
      }
    >
      <span className="flex size-12 items-center justify-center rounded-[12px] bg-secondary-300 text-on-secondary">
        <Construction strokeWidth={ICON_STROKE} className="size-6" />
      </span>
      <div>
        <p className="font-caption text-[12px] tracking-[0.6px] text-neutral-600 uppercase">Rota mapeada · {pathname}</p>
        <h1 className="mt-2 font-display text-[32px] leading-[40px] font-semibold text-primary-600">{title}</h1>
        <p className="mt-2 font-body text-[16px] leading-[24px] text-neutral-600">
          {description ?? 'Esta tela será construída nas próximas etapas.'}
        </p>
        {Object.keys(params).length > 0 && (
          <p className="mt-3 font-caption text-[13px] text-neutral-600">
            Parâmetros: <code className="rounded bg-primary-100 px-1.5 py-0.5 text-primary-600">{JSON.stringify(params)}</code>
          </p>
        )}
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-[10px] font-display text-[15px] font-semibold text-primary-600 underline-offset-4 hover:underline"
      >
        <ArrowLeft strokeWidth={ICON_STROKE} className="size-4" />
        Voltar ao início
      </Link>
    </section>
  )
}
