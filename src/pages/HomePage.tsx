import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CircleCheck, CircleSlash, Users } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import ActivityCard from '@/components/domain/ActivityCard'
import FaqAccordion from '@/components/domain/FaqAccordion'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import AlertBanner from '@/components/ui/AlertBanner'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/overlays/Modal'
import { activitiesService } from '@/services/activitiesService'
import { ABOUT_DETAILS, ABOUT_PARAGRAPHS } from '@/content/about'
import type { Activity } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'
import { BoyIllustration, GirlIllustration, HeroShapes } from './home/HeroIllustrations'

const HOME_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

const CONTAINER = 'mx-auto w-full max-w-[1104px] px-5 sm:px-8'

/* ------------------------------------------------------------------ */

function Hero() {
  const navigate = useNavigate()
  return (
    <section aria-labelledby="hero-title" className="relative w-full pt-32 pb-4 sm:pt-36 md:pt-44 md:pb-8">
      <div className={cn(CONTAINER, 'relative flex flex-col items-center text-center')}>
        <h1 id="hero-title" className="hero-display relative z-10 max-w-[960px] text-neutral-900">
          Pensamento
          <br className="hidden md:inline" />{' '}
          <span className="text-primary-500">computacional</span> para sala
          <br className="hidden md:inline" /> de{' '}
          <span className="text-primary-500">aula</span>
        </h1>

        <div className="relative z-10 mt-6 sm:mt-7">
          <Button size="lg" onClick={() => navigate('/catalogo')}>
            Acessar catálogo
          </Button>
        </div>

        <div className="pointer-events-none mt-8 flex w-full items-end justify-between gap-4 md:-mt-16 lg:-mt-32">
          <BoyIllustration className="w-[47%] max-w-[435px] md:w-[39%] lg:w-[41%]" />
          <GirlIllustration className="w-[45%] max-w-[425px] md:mb-3 md:w-[38%] lg:w-[40%]" />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function CardSkeleton() {
  return (
    <div aria-hidden className="flex h-[391px] flex-col gap-4 rounded-[10px] border-[1.5px] border-primary-200 bg-neutral-100 p-[17px]">
      <div className="h-[174px] animate-pulse rounded-[10px] bg-primary-200" />
      <div className="flex gap-2">
        <div className="h-6 w-20 animate-pulse rounded-[10px] bg-primary-100" />
        <div className="h-6 w-20 animate-pulse rounded-[10px] bg-primary-100" />
      </div>
      <div className="h-5 w-3/4 animate-pulse rounded bg-primary-100" />
      <div className="h-4 w-full animate-pulse rounded bg-primary-100" />
      <div className="mt-auto h-9 animate-pulse rounded-[8px] bg-primary-200" />
    </div>
  )
}

function ActivitiesCarousel() {
  const navigate = useNavigate()
  const trackRef = useRef<HTMLUListElement>(null)
  const [items, setItems] = useState<Activity[] | null>(null)
  const [error, setError] = useState(false)
  const [edges, setEdges] = useState({ start: true, end: false })

  const load = useCallback(() => {
    setError(false)
    setItems(null)
    activitiesService
      .listPublic()
      // Garantia extra: somente publicadas e não excluídas/arquivadas.
      .then(({ items }) => setItems(items.filter((a) => a.status === 'publicada' && !a.deletedAt)))
      .catch(() => setError(true))
  }, [])

  useEffect(load, [load])

  const updateEdges = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener('resize', updateEdges)
    return () => window.removeEventListener('resize', updateEdges)
  }, [items, updateEdges])

  const scroll = (direction: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('li')
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8
    el.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  return (
    <section aria-labelledby="atividades-title" className="flex flex-col gap-8">
      <div className={cn(CONTAINER, 'flex items-center justify-between gap-4')}>
        <h2 id="atividades-title" className="title-h2 text-neutral-900">
          Nossas atividades
        </h2>
        <div className="flex shrink-0 gap-3 sm:gap-4">
          <IconButton
            label="Atividades anteriores"
            icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
            size="lg"
            disabled={edges.start || !items?.length}
            onClick={() => scroll(-1)}
          />
          <IconButton
            label="Próximas atividades"
            icon={<ArrowRight strokeWidth={ICON_STROKE} />}
            size="lg"
            disabled={edges.end || !items?.length}
            onClick={() => scroll(1)}
          />
        </div>
      </div>

      {error ? (
        <div className={CONTAINER}>
          <AlertBanner
            kind="error"
            title="Não foi possível carregar as atividades"
            action={
              <Button size="sm" variant="outline" onClick={load}>
                Tentar novamente
              </Button>
            }
          >
            Verifique sua conexão e tente outra vez.
          </AlertBanner>
        </div>
      ) : (
        <div className="w-full">
          <ul
            ref={trackRef}
            onScroll={updateEdges}
            aria-label="Atividades publicadas"
            aria-busy={items === null}
            className={cn(
              'flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pt-2 pb-6',
              'px-5 sm:px-[max(2rem,calc((100%-1040px)/2))]',
              'scroll-px-5 sm:scroll-px-[max(2rem,calc((100%-1040px)/2))]',
              '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            )}
          >
            {(items ?? [null, null, null, null]).map((activity, index) => (
              <li
                key={activity?.id ?? `skeleton-${index}`}
                className="w-[82%] shrink-0 snap-start sm:w-[331px]"
              >
                {activity ? (
                  <div
                    role="presentation"
                    onClick={() => navigate(`/atividade/${activity.id}`)}
                    className="h-full cursor-pointer"
                  >
                    <ActivityCard activity={activity} variant="public" onOpen={() => {}} />
                  </div>
                ) : (
                  <CardSkeleton />
                )}
              </li>
            ))}
          </ul>
          {items?.length === 0 && (
            <p className={cn(CONTAINER, 'body-medium text-neutral-600')}>Nenhuma atividade publicada no momento.</p>
          )}
        </div>
      )}

      <div className="flex justify-center">
        <Button variant="secondary" size="lg" onClick={() => navigate('/catalogo')}>
          Ver todas
        </Button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { objective, goals, license, team } = ABOUT_DETAILS
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Sobre o projeto"
      description="Pensamento Computacional e Mídias Digitais nas Escolas do Ensino Básico · UFC / Instituto UFC Virtual"
      footer={<Button onClick={onClose}>Entendi</Button>}
    >
      <div className="flex flex-col gap-8 pb-2">
        <section className="flex flex-col gap-3">
          <h3 className="title-h4 text-primary-600">Objetivo</h3>
          <p className="body-medium text-on-surface-variant">{objective}</p>
          <ul className="flex flex-col gap-2">
            {goals.map((goal) => (
              <li key={goal} className="flex items-start gap-2.5 body-medium text-neutral-800">
                <CircleCheck strokeWidth={ICON_STROKE} className="mt-0.5 size-5 shrink-0 text-success-500" aria-hidden />
                {goal}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-[16px] bg-primary-100 p-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-primary-600 font-display text-[11px] font-semibold text-primary-600"
            >
              CC
            </span>
            <h3 className="title-h4 text-primary-600">Diretrizes de uso</h3>
          </div>
          <p className="body-small font-medium text-primary-800">{license.name}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <p className="text-caption font-semibold text-success-700">VOCÊ PODE</p>
              {license.allowed.map((item) => (
                <p key={item} className="flex items-start gap-2 body-small text-neutral-800">
                  <CircleCheck strokeWidth={ICON_STROKE} className="mt-0.5 size-4 shrink-0 text-success-500" aria-hidden />
                  {item}
                </p>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-caption font-semibold text-danger-600">DESDE QUE</p>
              {license.conditions.map((item) => (
                <p key={item} className="flex items-start gap-2 body-small text-neutral-800">
                  <CircleSlash strokeWidth={ICON_STROKE} className="mt-0.5 size-4 shrink-0 text-danger-600" aria-hidden />
                  {item}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Users strokeWidth={ICON_STROKE} className="size-5 text-primary-600" aria-hidden />
            <h3 className="title-h4 text-primary-600">Equipe executora</h3>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {team.map((member) => (
              <li key={member.name} className="flex items-center gap-3 rounded-[12px] border border-neutral-200 bg-white p-3">
                <Avatar name={member.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate body-small font-semibold text-primary-800">{member.name}</p>
                  <p className="truncate text-caption text-neutral-600">{member.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  )
}

function AboutSection() {
  const [open, setOpen] = useState(false)
  return (
    <section id="sobre-nos" aria-labelledby="sobre-title" className={cn(CONTAINER, 'flex scroll-mt-28 flex-col gap-8')}>
      <h2 id="sobre-title" className="title-h2 text-neutral-900">
        Sobre nós
      </h2>
      <div className="flex flex-col gap-8 md:flex-row md:items-stretch md:gap-12">
        <div className="flex flex-col gap-6 md:w-[450px] md:shrink-0">
          {ABOUT_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="body-medium text-neutral-900">
              {paragraph}
            </p>
          ))}
        </div>
        <img
          src={`${import.meta.env.BASE_URL}assets/89b41.png`}
          alt="Professor conduzindo uma aula para estudantes em uma sala de aula"
          loading="lazy"
          className="aspect-[543/438] w-full min-w-0 flex-1 rounded-[8px] object-cover md:aspect-auto md:min-h-[438px]"
        />
      </div>
      <div className="flex justify-center">
        <Button variant="secondary" size="lg" onClick={() => setOpen(true)}>
          Saiba mais
        </Button>
      </div>
      <AboutModal open={open} onClose={() => setOpen(false)} />
    </section>
  )
}

/* ------------------------------------------------------------------ */

export default function HomePage() {
  const location = useLocation()

  // Scroll suave para #sobre-nos / #duvidas, inclusive ao clicar novamente no mesmo link.
  useEffect(() => {
    if (!location.hash) return
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    const timer = window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    return () => window.clearTimeout(timer)
  }, [location.key, location.hash])

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <HeroShapes />
      <PublicHeader links={HOME_LINKS} />
      <main className="relative z-10 flex flex-1 flex-col gap-20 pb-24 md:gap-[88px] md:pb-[120px]">
        <Hero />
        <ActivitiesCarousel />
        <AboutSection />
        <section id="duvidas" aria-labelledby="duvidas-title" className={cn(CONTAINER, 'flex scroll-mt-28 flex-col gap-8')}>
          <h2 id="duvidas-title" className="title-h2 text-neutral-900">
            Dúvidas frequentes
          </h2>
          <FaqAccordion defaultOpen={0} />
        </section>
      </main>
      <div className="relative z-10">
        <PublicFooter />
      </div>
    </div>
  )
}
