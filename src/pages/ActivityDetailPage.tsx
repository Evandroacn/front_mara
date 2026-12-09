import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardCheck, Clock, FileX2, Pencil } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import ActivityDetailContent from '@/components/domain/ActivityDetailContent'
import { HistoryTimelineItem, historyEntryToItem } from '@/components/domain/ReviewAndHistory'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService } from '@/services/activitiesService'
import type { Activity, ActivityHistoryEntry, Attachment } from '@/types'
import { ICON_STROKE } from '@/lib/icons'

const PUBLIC_LINKS = [
  { label: 'Sobre nós', to: '/#sobre-nos' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

function triggerBrowserDownload(url: string, fileName: string) {
  if (!url || url.startsWith('/mock/')) return
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener noreferrer'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function DetailSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <div className="h-10 w-36 animate-pulse rounded-[10px] bg-primary-100" />
      <div className="flex flex-col gap-5 rounded-[16px] border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="h-[240px] animate-pulse rounded-[10px] bg-primary-200" />
        <div className="flex gap-2">
          <div className="h-6 w-24 animate-pulse rounded-[10px] bg-primary-100" />
          <div className="h-6 w-24 animate-pulse rounded-[10px] bg-primary-100" />
        </div>
        <div className="h-9 w-2/3 animate-pulse rounded bg-primary-100" />
        <div className="h-5 w-full animate-pulse rounded bg-primary-100" />
      </div>
    </div>
  )
}

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin } = useAuth()
  const toast = useToast()

  const [activity, setActivity] = useState<Activity | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [downloadingAll, setDownloadingAll] = useState(false)

  // Modal de Histórico (S020)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyItems, setHistoryItems] = useState<ActivityHistoryEntry[] | null>(null)
  const [historyError, setHistoryError] = useState(false)

  const loadActivity = useCallback(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }
    setLoading(true)
    setNotFound(false)
    activitiesService
      .getById(id)
      .then((data) => {
        // Visitante deslogado só pode ver atividades publicadas e não arquivadas.
        if (!isAuthenticated && (data.status !== 'publicada' || Boolean(data.deletedAt))) {
          setActivity(null)
          setNotFound(true)
        } else {
          setActivity(data)
        }
      })
      .catch(() => {
        setActivity(null)
        setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [id, isAuthenticated])

  useEffect(loadActivity, [loadActivity])

  const openHistory = () => {
    if (!activity) return
    setHistoryOpen(true)
    setHistoryError(false)
    setHistoryItems(null)
    activitiesService
      .getHistory(activity.id)
      .then((entries) => {
        const sorted = [...entries].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
        setHistoryItems(sorted)
      })
      .catch(() => setHistoryError(true))
  }

  const handleDownloadAttachment = async (attachment: Attachment) => {
    if (!activity) return
    try {
      const result = await activitiesService.downloadAttachment(activity.id, attachment.id)
      triggerBrowserDownload(result.url, result.fileName)
      toast.success('Download iniciado', `Baixando "${result.fileName}".`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Tente novamente em instantes.'
      toast.error('Arquivo corrompido ou indisponível para download', message)
    }
  }

  const handleDownloadAll = async () => {
    if (!activity) return
    setDownloadingAll(true)
    try {
      const result = await activitiesService.downloadAllZip(activity.id)
      triggerBrowserDownload(result.url, result.fileName)
      toast.success('Pacote .zip pronto', `Download de "${result.fileName}" iniciado.`)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível compactar os anexos.'
      toast.error('Arquivo corrompido ou indisponível para download', message)
    } finally {
      setDownloadingAll(false)
    }
  }

  const backPath = isAuthenticated ? '/painel' : '/catalogo'

  const content = loading ? (
    <DetailSkeleton />
  ) : notFound || !activity ? (
    <div className="flex flex-col items-center justify-center gap-4 rounded-[16px] border border-neutral-200 bg-white px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
        <FileX2 strokeWidth={ICON_STROKE} className="size-7" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="title-h4 text-primary-800">Atividade indisponível</h1>
        <p className="body-small text-neutral-600">
          Esta atividade não existe, foi arquivada ou ainda não está publicada no catálogo.
        </p>
      </div>
      <Button variant="primary" leftIcon={<ArrowLeft strokeWidth={ICON_STROKE} />} onClick={() => navigate(backPath)}>
        {isAuthenticated ? 'Voltar ao painel' : 'Voltar ao catálogo'}
      </Button>
    </div>
  ) : (
    <>
      <ActivityDetailContent
        activity={activity}
        showStatus={isAuthenticated}
        onDownloadAttachment={handleDownloadAttachment}
        onDownloadAll={handleDownloadAll}
        downloadingAll={downloadingAll}
        headerActions={
          <>
            <div className="flex items-center gap-3">
              <IconButton
                label={isAuthenticated ? 'Voltar ao painel' : 'Voltar ao catálogo'}
                icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
                size="lg"
                onClick={() => navigate(backPath)}
              />
              <span className="body-small font-medium text-neutral-600">
                {isAuthenticated ? 'Painel de Atividades' : 'Catálogo de Recursos'}
              </span>
            </div>

            {isAuthenticated && (
              <div className="flex flex-wrap items-center gap-2.5">
                <IconButton
                  label="Histórico de alterações"
                  icon={<Clock strokeWidth={ICON_STROKE} />}
                  size="lg"
                  onClick={openHistory}
                />

                {(activity.status === 'rascunho' || activity.status === 'devolvida') && (
                  <Button
                    variant="secondary"
                    size="md"
                    leftIcon={<Pencil strokeWidth={ICON_STROKE} />}
                    onClick={() => navigate(`/painel/atividade/${activity.id}/editar`)}
                  >
                    Editar atividade
                  </Button>
                )}

                {activity.status === 'em_revisao' && isAdmin && (
                  <Button
                    variant="primary"
                    size="md"
                    leftIcon={<ClipboardCheck strokeWidth={ICON_STROKE} />}
                    onClick={() => navigate(`/painel/atividade/${activity.id}/revisar`)}
                  >
                    Revisar atividade
                  </Button>
                )}
              </div>
            )}
          </>
        }
      />

      {/* Modal de Histórico de Alterações (somente leitura / imutável) */}
      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        size="lg"
        title="Histórico de alterações"
        description={`Registro cronológico imutável de "${activity.title}".`}
        footer={<Button onClick={() => setHistoryOpen(false)}>Fechar</Button>}
      >
        {historyError ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar o histórico"
            action={
              <Button size="sm" variant="outline" onClick={openHistory}>
                Tentar novamente
              </Button>
            }
          >
            Tente novamente em instantes.
          </AlertBanner>
        ) : historyItems === null ? (
          <div className="flex flex-col gap-4 py-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={`hist-skel-${i}`} className="flex gap-3">
                <div className="size-9 animate-pulse rounded-full bg-primary-100" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-4 w-48 animate-pulse rounded bg-primary-100" />
                  <div className="h-3 w-32 animate-pulse rounded bg-primary-100" />
                </div>
              </div>
            ))}
          </div>
        ) : historyItems.length === 0 ? (
          <p className="py-6 text-center body-medium text-neutral-600">Nenhuma alteração registrada ainda.</p>
        ) : (
          <ol className="py-2" aria-label="Linha do tempo de alterações">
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
    </>
  )

  if (isAuthenticated) {
    return (
      <InternalPageLayout>
        <div className="mx-auto w-full max-w-[960px] pb-12">{content}</div>
      </InternalPageLayout>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <PublicHeader links={PUBLIC_LINKS} />
      <main className="mx-auto w-full max-w-[960px] flex-1 px-5 pt-32 pb-24 sm:px-8 sm:pt-36 md:pt-40 lg:px-0">
        {content}
      </main>
      <PublicFooter />
    </div>
  )
}