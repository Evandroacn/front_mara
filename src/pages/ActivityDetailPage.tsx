import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Archive, ArrowLeft, ClipboardCheck, FileX2, Pencil } from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import ActivityDetailContent from '@/components/domain/ActivityDetailContent'
import ConfirmModal from '@/components/overlays/ConfirmModal'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService } from '@/services/activitiesService'
import type { Activity, Attachment } from '@/types'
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
      <div className="h-10 w-48 animate-pulse rounded-[10px] bg-primary-100" />
      <div className="flex flex-col gap-5 rounded-[16px] border border-neutral-200 bg-white p-6 sm:p-9">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-[260px] animate-pulse rounded-[10px] bg-primary-200" />
          <div className="flex flex-col gap-4">
            <div className="flex gap-2">
              <div className="h-6 w-20 animate-pulse rounded-[10px] bg-primary-100" />
              <div className="h-6 w-24 animate-pulse rounded-[10px] bg-primary-100" />
            </div>
            <div className="h-10 w-3/4 animate-pulse rounded bg-primary-100" />
            <div className="h-16 w-full animate-pulse rounded bg-primary-100" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const toast = useToast()

  const [activity, setActivity] = useState<Activity | null>(null)
  const [relatedActivities, setRelatedActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [downloadingAll, setDownloadingAll] = useState(false)
  const [confirmAction, setConfirmAction] = useState<'return-to-edit' | 'archive' | null>(null)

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

  useEffect(() => {
    loadActivity()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [loadActivity])

  useEffect(() => {
    if (!id) return
    activitiesService
      .listPublic()
      .then(({ items }) => {
        const others = items.filter((item) => item.id !== id && item.status === 'publicada' && !item.deletedAt)
        setRelatedActivities(others.slice(0, 3))
      })
      .catch(() => setRelatedActivities([]))
  }, [id])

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

  const handleConfirmAction = async () => {
    if (!activity || !user || !confirmAction) return
    const actor = { id: user.id, name: user.name }

    if (confirmAction === 'return-to-edit') {
      await activitiesService.unpublish(activity.id, actor)
      toast.success('Atividade retornada para edição', 'Ela saiu temporariamente do catálogo público.')
      navigate(`/painel/atividade/${activity.id}/editar`, { replace: true })
      return
    }

    if (confirmAction === 'archive') {
      await activitiesService.archive(activity.id, actor)
      toast.success('Atividade arquivada', `"${activity.title}" foi movida para Arquivadas.`)
      navigate('/painel', { replace: true })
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
        Voltar para as atividades
      </Button>
    </div>
  ) : (
    <>
      <ActivityDetailContent
        activity={activity}
        showStatus={false}
        relatedActivities={relatedActivities}
        onSelectRelated={(rel) => navigate(`/atividade/${rel.id}`)}
        onDownloadAttachment={handleDownloadAttachment}
        onDownloadAll={handleDownloadAll}
        downloadingAll={downloadingAll}
        headerActions={
          <>
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="group inline-flex cursor-pointer items-center gap-3 rounded-[10px] py-1 pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
            >
              <span className="flex size-10 items-center justify-center rounded-full border border-primary-600/40 bg-white text-primary-700 transition-colors group-hover:bg-primary-100/50">
                <ArrowLeft strokeWidth={ICON_STROKE} className="size-4" aria-hidden />
              </span>
              <span className="body-small font-medium text-neutral-800">Voltar para as atividades</span>
            </button>

            {isAuthenticated && (
              <div className="flex flex-wrap items-center gap-2.5">
                {activity.status === 'publicada' && isAdmin && (
                  <Button
                    variant="primary"
                    size="md"
                    leftIcon={<Pencil strokeWidth={ICON_STROKE} />}
                    onClick={() => setConfirmAction('return-to-edit')}
                  >
                    Retornar atividade para edição
                  </Button>
                )}

                {(activity.status === 'rascunho' || activity.status === 'devolvida') && (
                  <Button
                    variant="primary"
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

                {isAdmin && activity.status !== 'arquivada' && (
                  <IconButton
                    label="Arquivar atividade"
                    icon={<Archive strokeWidth={ICON_STROKE} />}
                    size="md"
                    onClick={() => setConfirmAction('archive')}
                  />
                )}
              </div>
            )}
          </>
        }
      />

      <ConfirmModal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        kind={confirmAction === 'archive' ? 'archive' : 'custom'}
        subject={activity.title}
        tone="warning"
        title={confirmAction === 'return-to-edit' ? 'Retornar atividade para edição?' : undefined}
        confirmLabel={confirmAction === 'return-to-edit' ? 'Retornar para edição' : undefined}
        description={
          confirmAction === 'return-to-edit' ? (
            <>
              "<strong className="font-medium text-on-surface">{activity.title}</strong>" sairá temporariamente do
              catálogo público e abrirá direto no editor como rascunho.
            </>
          ) : undefined
        }
      />
    </>
  )

  if (isAuthenticated) {
    return (
      <InternalPageLayout maxWidth={1160}>
        <div className="mx-auto w-full max-w-[1080px] pb-12">{content}</div>
      </InternalPageLayout>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-neutral-100">
      <PublicHeader links={PUBLIC_LINKS} />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-5 pt-32 pb-24 sm:px-8 sm:pt-36 md:pt-40 lg:px-0">
        {content}
      </main>
      <PublicFooter />
    </div>
  )
}