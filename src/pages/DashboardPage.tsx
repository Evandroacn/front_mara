import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Archive,
  Check,
  LayoutGrid,
  MessageSquareWarning,
  PencilLine,
  Plus,
  RotateCcw,
  SearchCheck,
  SearchX,
} from 'lucide-react'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import StatusTabBar, { type StatusTab } from '@/components/layout/StatusTabBar'
import ActivityCard from '@/components/domain/ActivityCard'
import NotificationsBell from '@/components/domain/NotificationsBell'
import { HistoryTimelineItem, historyEntryToItem } from '@/components/domain/ReviewAndHistory'
import type { ActivityActionId } from '@/components/domain/activityActions'
import ConfirmModal, { type ConfirmKind } from '@/components/overlays/ConfirmModal'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import FilterChip from '@/components/ui/FilterChip'
import SearchBar from '@/components/ui/SearchBar'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService } from '@/services/activitiesService'
import type { Activity, ActivityHistoryEntry, ActivityStatus, ActivityType } from '@/types'
import { ICON_STROKE } from '@/lib/icons'

type PanelTab = 'todas' | ActivityStatus

type QuickChipDef =
  | { id: string; label: string; group: 'type'; value: ActivityType }
  | { id: string; label: string; group: 'duration'; value: number }
  | { id: string; label: string; group: 'subject'; value: string }
  | { id: string; label: string; group: 'pillar'; value: string }

const QUICK_CHIPS: QuickChipDef[] = [
  { id: 'type-desplugada', label: 'Desplugada', group: 'type', value: 'Desplugada' },
  { id: 'sub-mat', label: 'Matemática', group: 'subject', value: 'Matemática' },
  { id: 'type-plugada', label: 'Plugada', group: 'type', value: 'Plugada' },
  { id: 'dur-50', label: '1 aula (50 min)', group: 'duration', value: 50 },
  { id: 'dur-100', label: '2 aulas (100 min)', group: 'duration', value: 100 },
  { id: 'sub-port', label: 'Português', group: 'subject', value: 'Português' },
  { id: 'pil-alg', label: 'Algoritmos', group: 'pillar', value: 'Algoritmos' },
  { id: 'pil-abs', label: 'Abstração', group: 'pillar', value: 'Abstração' },
]

const BOLSISTA_VISIBLE_STATUSES: ActivityStatus[] = ['rascunho', 'em_revisao', 'devolvida', 'publicada']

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

interface PendingConfirm {
  kind: ConfirmKind
  action: 'unpublish' | 'archive' | 'reactivate' | 'delete'
  activity: Activity
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user, isAdmin, session } = useAuth()
  const toast = useToast()

  const [activeTab, setActiveTab] = useState<PanelTab>('rascunho')
  const [search, setSearch] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<ActivityType[]>([])
  const [selectedDurations, setSelectedDurations] = useState<number[]>([])
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [selectedPillars, setSelectedPillars] = useState<string[]>([])

  const [allActivities, setAllActivities] = useState<Activity[]>([])
  const [items, setItems] = useState<Activity[] | null>(null)
  const [error, setError] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null)

  // Modal de Histórico aberto pelo menu ⋮ do card
  const [historyActivity, setHistoryActivity] = useState<Activity | null>(null)
  const [historyItems, setHistoryItems] = useState<ActivityHistoryEntry[] | null>(null)

  useEffect(() => {
    if (!isAdmin && activeTab === 'arquivada') setActiveTab('rascunho')
  }, [isAdmin, activeTab])

  const hasAnyFilter =
    Boolean(search.trim()) ||
    selectedTypes.length > 0 ||
    selectedDurations.length > 0 ||
    selectedSubjects.length > 0 ||
    selectedPillars.length > 0

  const loadCounts = useCallback(() => {
    activitiesService
      .listInternal()
      .then(({ items: all }) => setAllActivities(all))
      .catch(() => {})
  }, [])

  const loadFiltered = useCallback(() => {
    setError(false)
    setItems(null)

    const statuses: ActivityStatus[] | undefined =
      activeTab === 'todas' ? (isAdmin ? undefined : BOLSISTA_VISIBLE_STATUSES) : [activeTab]

    activitiesService
      .listInternal({
        search: search.trim() || undefined,
        types: selectedTypes.length ? selectedTypes : undefined,
        durationMinutes: selectedDurations.length ? selectedDurations : undefined,
        subjects: selectedSubjects.length ? selectedSubjects : undefined,
        pillars: selectedPillars.length ? selectedPillars : undefined,
        statuses,
      })
      .then(({ items: data }) => setItems(data))
      .catch(() => setError(true))
  }, [activeTab, isAdmin, search, selectedTypes, selectedDurations, selectedSubjects, selectedPillars])

  useEffect(() => {
    loadCounts()
  }, [loadCounts])

  useEffect(() => {
    const timer = window.setTimeout(loadFiltered, search ? 180 : 0)
    return () => window.clearTimeout(timer)
  }, [loadFiltered, search])

  const counts = useMemo(() => {
    const visible = isAdmin ? allActivities : allActivities.filter((a) => a.status !== 'arquivada')
    return {
      todas: visible.length,
      rascunho: allActivities.filter((a) => a.status === 'rascunho').length,
      em_revisao: allActivities.filter((a) => a.status === 'em_revisao').length,
      devolvida: allActivities.filter((a) => a.status === 'devolvida').length,
      publicada: allActivities.filter((a) => a.status === 'publicada').length,
      arquivada: allActivities.filter((a) => a.status === 'arquivada').length,
    }
  }, [allActivities, isAdmin])

  const tabs = useMemo<StatusTab[]>(() => {
    const base: StatusTab[] = [
      { id: 'todas', label: 'Todas', icon: LayoutGrid, count: counts.todas },
      { id: 'rascunho', label: 'Rascunhos', icon: PencilLine, count: counts.rascunho },
      { id: 'em_revisao', label: 'Em revisão', icon: SearchCheck, count: counts.em_revisao },
      { id: 'devolvida', label: 'Devolvidas', icon: MessageSquareWarning, count: counts.devolvida },
      { id: 'publicada', label: 'Publicadas', icon: Check, count: counts.publicada },
    ]
    if (isAdmin) {
      base.push({ id: 'arquivada', label: 'Arquivadas', icon: Archive, count: counts.arquivada })
    }
    return base
  }, [counts, isAdmin])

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

  const openHistoryFor = (activity: Activity) => {
    setHistoryActivity(activity)
    setHistoryItems(null)
    activitiesService
      .getHistory(activity.id)
      .then((entries) => setHistoryItems([...entries].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())))
      .catch(() => setHistoryItems([]))
  }

  const handleCardAction = (action: ActivityActionId, activity: Activity) => {
    switch (action as string) {
      case 'history':
      case 'historico':
        openHistoryFor(activity)
        break
      case 'unpublish':
      case 'despublicar':
        setPendingConfirm({ kind: 'unpublish', action: 'unpublish', activity })
        break
      case 'archive':
      case 'arquivar':
        setPendingConfirm({ kind: 'archive', action: 'archive', activity })
        break
      case 'reactivate':
      case 'reativar':
        setPendingConfirm({ kind: 'custom', action: 'reactivate', activity })
        break
      case 'delete':
      case 'excluir':
        setPendingConfirm({ kind: 'delete', action: 'delete', activity })
        break
      case 'edit':
      case 'editar':
        navigate(`/painel/atividade/${activity.id}/editar`)
        break
      case 'review':
      case 'revisar':
        navigate(`/painel/atividade/${activity.id}/revisar`)
        break
      default:
        navigate(`/atividade/${activity.id}`)
    }
  }

  const executeConfirm = async () => {
    if (!pendingConfirm || !user) return
    const actor = { id: user.id, name: user.name }
    const { action, activity } = pendingConfirm

    try {
      if (action === 'unpublish') {
        await activitiesService.unpublish(activity.id, actor)
        toast.success('Atividade despublicada', `"${activity.title}" voltou para Rascunhos.`)
      } else if (action === 'archive') {
        await activitiesService.archive(activity.id, actor)
        toast.success('Atividade arquivada', `"${activity.title}" foi movida para Arquivadas.`)
      } else if (action === 'reactivate') {
        await activitiesService.reactivate(activity.id, actor)
        toast.success('Atividade reativada', `"${activity.title}" voltou para Rascunhos.`)
      } else if (action === 'delete') {
        await activitiesService.softDelete(activity.id, actor)
        toast.success('Atividade excluída', `"${activity.title}" foi removida das listagens.`)
      }
      loadCounts()
      loadFiltered()
    } catch (err) {
      toast.error('Erro ao executar ação', err instanceof Error ? err.message : 'Tente novamente.')
      throw err
    }
  }

  return (
    <InternalPageLayout>
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 pb-12">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="title-h2 text-neutral-900">Painel de Atividades</h1>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Pesquise por..."
              label="Pesquisar atividades no painel"
              className="sm:w-[260px] lg:w-[290px]"
            />

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                leftIcon={<Plus strokeWidth={ICON_STROKE} />}
                onClick={() => navigate('/painel/atividade/nova')}
                className="flex-1 sm:flex-none"
              >
                Nova Atividade
              </Button>
              <NotificationsBell />
            </div>
          </div>
        </header>

        <StatusTabBar
          tabs={tabs}
          value={activeTab}
          onChange={(id) => setActiveTab(id as PanelTab)}
          label="Etapas das atividades"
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

        {error ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar as atividades"
            action={
              <Button size="sm" variant="outline" onClick={loadFiltered}>
                Tentar novamente
              </Button>
            }
          >
            Tente novamente em instantes.
          </AlertBanner>
        ) : items === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={`panel-skel-${index}`} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[16px] border border-neutral-200 bg-white px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <SearchX strokeWidth={ICON_STROKE} className="size-7" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="title-h4 text-primary-800">
                {hasAnyFilter ? 'Nenhuma atividade encontrada com estes termos' : 'Nenhuma atividade nesta etapa'}
              </h2>
              <p className="body-small text-neutral-600">
                {hasAnyFilter
                  ? 'Tente ajustar sua busca ou remover alguns filtros aplicados.'
                  : 'Quando houver atividades com este status, elas aparecerão listadas aqui.'}
              </p>
            </div>
            {hasAnyFilter ? (
              <Button variant="outline" leftIcon={<RotateCcw strokeWidth={ICON_STROKE} />} onClick={clearAllFilters}>
                Limpar filtros
              </Button>
            ) : (
              activeTab === 'rascunho' && (
                <Button variant="primary" leftIcon={<Plus strokeWidth={ICON_STROKE} />} onClick={() => navigate('/painel/atividade/nova')}>
                  Criar nova atividade
                </Button>
              )
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Lista de atividades">
            {items.map((activity) => {
              const cardVariant = activity.status === 'em_revisao' ? 'review' : 'internal'
              return (
                <li key={activity.id} className="h-full">
                  <ActivityCard
                    activity={activity}
                    variant={cardVariant}
                    viewerRole={session}
                    onAction={handleCardAction}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Modal de Histórico de Alterações (aberto pelo menu ⋮ do card) */}
      <Modal
        open={Boolean(historyActivity)}
        onClose={() => setHistoryActivity(null)}
        size="lg"
        title="Histórico de alterações"
        description={`Registro cronológico imutável de "${historyActivity?.title ?? ''}".`}
        footer={<Button onClick={() => setHistoryActivity(null)}>Fechar</Button>}
      >
        {historyItems === null ? (
          <div className="flex flex-col gap-3 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`dash-hist-${i}`} className="h-14 animate-pulse rounded bg-primary-100" />
            ))}
          </div>
        ) : historyItems.length === 0 ? (
          <p className="py-6 text-center body-medium text-neutral-600">Nenhuma alteração registrada ainda.</p>
        ) : (
          <ol className="py-2">
            {historyItems.map((entry, idx) => (
              <HistoryTimelineItem
                key={entry.id}
                {...historyEntryToItem(entry)}
                isLast={idx === historyItems.length - 1}
              />
            ))}
          </ol>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(pendingConfirm)}
        onClose={() => setPendingConfirm(null)}
        onConfirm={executeConfirm}
        kind={pendingConfirm?.kind ?? 'custom'}
        subject={pendingConfirm?.activity.title ?? ''}
        title={pendingConfirm?.action === 'reactivate' ? 'Reativar atividade?' : undefined}
        description={
          pendingConfirm?.action === 'reactivate' ? (
            <>
              "<strong className="font-medium text-on-surface">{pendingConfirm.activity.title}</strong>" voltará para a
              aba Rascunhos e poderá ser editada e submetida novamente.
            </>
          ) : undefined
        }
        confirmLabel={pendingConfirm?.action === 'reactivate' ? 'Reativar' : undefined}
        tone={pendingConfirm?.action === 'reactivate' ? 'primary' : undefined}
      />
    </InternalPageLayout>
  )
}