import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, RotateCcw, SearchX } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import ActivityCard from '@/components/domain/ActivityCard'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import FilterChip from '@/components/ui/FilterChip'
import IconButton from '@/components/ui/IconButton'
import SearchBar from '@/components/ui/SearchBar'
import { activitiesService } from '@/services/activitiesService'
import type { Activity, ActivityType } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

const PUBLIC_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

const CONTAINER = 'mx-auto w-full max-w-[1040px] px-5 sm:px-8 lg:px-0'

type QuickChipDef =
  | { id: string; label: string; group: 'type'; value: ActivityType }
  | { id: string; label: string; group: 'duration'; value: number }
  | { id: string; label: string; group: 'subject'; value: string }
  | { id: string; label: string; group: 'pillar'; value: string }

const QUICK_CHIPS: QuickChipDef[] = [
  { id: 'type-desplugada', label: 'Desplugada', group: 'type', value: 'Desplugada' },
  { id: 'type-plugada', label: 'Plugada', group: 'type', value: 'Plugada' },
  { id: 'dur-50', label: '1 aula (50 min)', group: 'duration', value: 50 },
  { id: 'dur-100', label: '2 aulas (100 min)', group: 'duration', value: 100 },
  { id: 'sub-mat', label: 'Matemática', group: 'subject', value: 'Matemática' },
  { id: 'sub-port', label: 'Português', group: 'subject', value: 'Português' },
  { id: 'pil-alg', label: 'Algoritmos', group: 'pillar', value: 'Algoritmos' },
  { id: 'pil-abs', label: 'Abstração', group: 'pillar', value: 'Abstração' },
]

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
  const [selectedTypes, setSelectedTypes] = useState<ActivityType[]>([])
  const [selectedDurations, setSelectedDurations] = useState<number[]>([])
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [selectedPillars, setSelectedPillars] = useState<string[]>([])

  const [items, setItems] = useState<Activity[] | null>(null)
  const [error, setError] = useState(false)

  const hasAnyFilter =
    Boolean(search.trim()) ||
    selectedTypes.length > 0 ||
    selectedDurations.length > 0 ||
    selectedSubjects.length > 0 ||
    selectedPillars.length > 0

  const loadActivities = useCallback(() => {
    setError(false)
    setItems(null)
    activitiesService
      .listPublic({
        search: search.trim() || undefined,
        types: selectedTypes.length ? selectedTypes : undefined,
        durationMinutes: selectedDurations.length ? selectedDurations : undefined,
        subjects: selectedSubjects.length ? selectedSubjects : undefined,
        pillars: selectedPillars.length ? selectedPillars : undefined,
      })
      .then(({ items: data }) => setItems(data.filter((a) => a.status === 'publicada' && !a.deletedAt)))
      .catch(() => setError(true))
  }, [search, selectedTypes, selectedDurations, selectedSubjects, selectedPillars])

  useEffect(() => {
    const timer = window.setTimeout(loadActivities, search ? 180 : 0)
    return () => window.clearTimeout(timer)
  }, [loadActivities, search])

  const toggleInList = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

  const isChipSelected = (chip: QuickChipDef) => {
    switch (chip.group) {
      case 'type':
        return selectedTypes.includes(chip.value)
      case 'duration':
        return selectedDurations.includes(chip.value)
      case 'subject':
        return selectedSubjects.includes(chip.value)
      case 'pillar':
        return selectedPillars.includes(chip.value)
    }
  }

  const handleChipToggle = (chip: QuickChipDef) => {
    switch (chip.group) {
      case 'type':
        setSelectedTypes((prev) => toggleInList(prev, chip.value))
        break
      case 'duration':
        setSelectedDurations((prev) => toggleInList(prev, chip.value))
        break
      case 'subject':
        setSelectedSubjects((prev) => toggleInList(prev, chip.value))
        break
      case 'pillar':
        setSelectedPillars((prev) => toggleInList(prev, chip.value))
        break
    }
  }

  const clearAllFilters = () => {
    setSearch('')
    setSelectedTypes([])
    setSelectedDurations([])
    setSelectedSubjects([])
    setSelectedPillars([])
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

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 body-small font-semibold text-neutral-800">Filtro rápido:</span>

          {QUICK_CHIPS.map((chip) => (
            <FilterChip
              key={chip.id}
              label={chip.label}
              selected={isChipSelected(chip)}
              onToggle={() => handleChipToggle(chip)}
            />
          ))}

          {hasAnyFilter && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<RotateCcw strokeWidth={ICON_STROKE} />}
              onClick={clearAllFilters}
              className="ml-auto"
            >
              Limpar filtros
            </Button>
          )}
        </div>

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