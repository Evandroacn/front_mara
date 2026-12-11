import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, RotateCcw, SearchX } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import ActivityCard from '@/components/domain/ActivityCard'
import ActivityFiltersBar, {
  EMPTY_ACTIVITY_FILTERS,
  hasAnyActivityFilter,
  type ActivityFiltersState,
} from '@/components/domain/ActivityFiltersBar'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import SearchBar from '@/components/ui/SearchBar'
import { activitiesService } from '@/services/activitiesService'
import type { Activity } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

const PUBLIC_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

const CONTAINER = 'mx-auto w-full max-w-[1040px] px-5 sm:px-8 lg:px-0'

function applyExtraFilters(list: Activity[], filters: ActivityFiltersState): Activity[] {
  return list.filter((activity) => {
    if (
      filters.schoolLevels.length > 0 &&
      !activity.schoolLevels.some((level) => filters.schoolLevels.includes(level))
    ) {
      return false
    }
    if (filters.sequences.length > 0) {
      const seq = (activity.sequence ?? '').toLowerCase()
      const matched = filters.sequences.some((selected) => seq.includes(selected.toLowerCase()))
      if (!matched) return false
    }
    if (filters.bnccCodes.length > 0) {
      const codes = activity.bnccCodes.map((c) => c.toLowerCase())
      const matched = filters.bnccCodes.some((selected) =>
        codes.some((code) => code.includes(selected.toLowerCase())),
      )
      if (!matched) return false
    }
    return true
  })
}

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

export default function CatalogPage() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<ActivityFiltersState>(EMPTY_ACTIVITY_FILTERS)
  const [items, setItems] = useState<Activity[] | null>(null)
  const [error, setError] = useState(false)

  const hasAnyFilter = hasAnyActivityFilter(filters, search)

  const loadActivities = useCallback(() => {
    setError(false)
    setItems(null)
    activitiesService
      .listPublic({
        search: search.trim() || undefined,
        types: filters.types.length ? filters.types : undefined,
        schoolLevels: filters.schoolLevels.length ? filters.schoolLevels : undefined,
        durationMinutes: filters.durationMinutes.length ? filters.durationMinutes : undefined,
        subjects: filters.subjects.length ? filters.subjects : undefined,
        pillars: filters.pillars.length ? filters.pillars : undefined,
      })
      .then(({ items: data }) => {
        const published = data.filter((a) => a.status === 'publicada' && !a.deletedAt)
        setItems(applyExtraFilters(published, filters))
      })
      .catch(() => setError(true))
  }, [search, filters])

  useEffect(() => {
    const timer = window.setTimeout(loadActivities, search ? 180 : 0)
    return () => window.clearTimeout(timer)
  }, [loadActivities, search])

  const clearAllFilters = () => {
    setSearch('')
    setFilters(EMPTY_ACTIVITY_FILTERS)
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <PublicHeader links={PUBLIC_LINKS} />

      <main className={cn(CONTAINER, 'flex flex-1 flex-col gap-6 pt-32 pb-24 sm:pt-36 md:pt-40')}>
        <div className="flex items-center gap-4">
          <IconButton
            label="Voltar para a página inicial"
            icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
            size="lg"
            onClick={() => navigate('/')}
          />
          <h1 className="title-h2 text-neutral-900">Nossas atividades</h1>
        </div>

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Pesquise por título, descrição, tags ou conteúdo do plano de aula..."
          label="Pesquisar atividades no catálogo"
        />

        <ActivityFiltersBar
          value={filters}
          onChange={setFilters}
          hasSearch={Boolean(search.trim())}
          onClearAll={clearAllFilters}
        />

        {items !== null && !error && (
          <p className="body-small text-neutral-600" aria-live="polite">
            {items.length === 1 ? '1 atividade encontrada' : `${items.length} atividades encontradas`}
          </p>
        )}

        {error ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar o catálogo"
            action={
              <Button size="sm" variant="outline" onClick={loadActivities}>
                Tentar novamente
              </Button>
            }
          >
            Ocorreu um problema ao buscar as atividades publicadas. Tente novamente.
          </AlertBanner>
        ) : items === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={`catalog-skeleton-${index}`} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[16px] border border-neutral-200 bg-white px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <SearchX strokeWidth={ICON_STROKE} className="size-7" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="title-h4 text-primary-800">Nenhuma atividade encontrada com estes termos</h2>
              <p className="body-small text-neutral-600">
                Tente remover alguns filtros ou buscar por outra palavra-chave.
              </p>
            </div>
            {hasAnyFilter && (
              <Button variant="outline" leftIcon={<RotateCcw strokeWidth={ICON_STROKE} />} onClick={clearAllFilters}>
                Limpar filtros
              </Button>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Atividades do catálogo">
            {items.map((activity) => (
              <li key={activity.id} className="h-full">
                <div
                  role="presentation"
                  onClick={() => navigate(`/atividade/${activity.id}`)}
                  className="h-full cursor-pointer"
                >
                  <ActivityCard activity={activity} variant="public" onOpen={() => {}} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}