import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ExternalLink, Eye, Lock, Plus, Save, Send, X } from 'lucide-react'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import ActivityDetailContent from '@/components/domain/ActivityDetailContent'
import { CoverUpload, FileUploadDropzone, type UploadedFile } from '@/components/domain/FileUpload'
import { MarkdownEditor } from '@/components/domain/Markdown'
import MaterialListInput from '@/components/domain/MaterialListInput'
import { ReviewCommentBox } from '@/components/domain/ReviewAndHistory'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import MultiSelectInput from '@/components/ui/MultiSelectInput'
import SelectInput, { type SelectOption } from '@/components/ui/SelectInput'
import Textarea from '@/components/ui/Textarea'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService } from '@/services/activitiesService'
import { ApiError } from '@/services/http'
import type { Activity, ActivityInput, ActivityType, SchoolLevel } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

const MODALITY_OPTIONS: SelectOption[] = [
  { value: 'Desplugada', label: 'Desplugada (sem computador)' },
  { value: 'Plugada', label: 'Plugada (com computador/dispositivos)' },
]

const DURATION_OPTIONS: SelectOption[] = [
  { value: '50', label: '1 aula (50 min)' },
  { value: '100', label: '2 aulas (100 min)' },
  { value: '150', label: '3 aulas (150 min)' },
  { value: '200', label: '4+ aulas (200+ min)' },
]

const SEQUENCE_OPTIONS: SelectOption[] = [
  { value: 'Aula única', label: 'Aula única' },
  { value: '2 encontros', label: 'Sequência de 2 encontros' },
  { value: '3 encontros', label: 'Sequência de 3 encontros' },
  { value: '4+ encontros', label: 'Sequência de 4+ encontros' },
]

const SCHOOL_LEVEL_OPTIONS: SelectOption[] = [
  { value: 'Educação Infantil', label: 'Educação Infantil' },
  { value: 'Anos Iniciais', label: 'Fundamental — Anos Iniciais' },
  { value: 'Anos Finais', label: 'Fundamental — Anos Finais' },
  { value: 'Ensino Médio', label: 'Ensino Médio' },
]

const SUBJECT_OPTIONS: SelectOption[] = [
  { value: 'Matemática', label: 'Matemática' },
  { value: 'Português', label: 'Português' },
  { value: 'Ciências', label: 'Ciências' },
  { value: 'História', label: 'História' },
  { value: 'Geografia', label: 'Geografia' },
  { value: 'Artes', label: 'Artes' },
  { value: 'Computação', label: 'Computação' },
  { value: 'Interdisciplinar', label: 'Interdisciplinar' },
]

const STANDARD_PILLARS = ['Decomposição', 'Abstração', 'Reconhecimento', 'Algoritmos'] as const

const RELATED_CONTENTS_OPTIONS: SelectOption[] = [
  { value: 'Números Binários', label: 'Números Binários' },
  { value: 'Equação de 2º grau', label: 'Equação de 2º grau' },
  { value: 'Sequências e Padrões', label: 'Sequências e Padrões' },
  { value: 'Lógica Proposicional', label: 'Lógica Proposicional' },
  { value: 'Frações', label: 'Frações' },
  { value: 'Matrizes', label: 'Matrizes' },
  { value: 'Estruturas Condicionais', label: 'Estruturas Condicionais' },
  { value: 'Laços de Repetição', label: 'Laços de Repetição' },
  { value: 'Interpretação de Texto', label: 'Interpretação de Texto' },
  { value: 'Programação em Blocos', label: 'Programação em Blocos' },
]

interface FormErrors {
  title?: string
  summary?: string
  type?: string
  durationMinutes?: string
  sequence?: string
  schoolLevel?: string
  subject?: string
  pillars?: string
  customPillar?: string
  description?: string
}

const REVIEW_HELPER = 'Obrigatório para envio à revisão'

function splitLeadColon(text: string): { lead?: string; body: string } {
  const idx = text.indexOf(':')
  if (idx > 0 && idx < 65) {
    return { lead: text.slice(0, idx + 1), body: text.slice(idx + 1).trim() }
  }
  return { body: text }
}

export default function ActivityEditorPage() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const [loading, setLoading] = useState(isEditing)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [lockMessage, setLockMessage] = useState<string | null>(null)
  const [existing, setExisting] = useState<Activity | null>(null)

  // Cabeçalho e metadados
  const [coverUrl, setCoverUrl] = useState<string | undefined>()
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [type, setType] = useState<ActivityType | ''>('')
  const [durationMinutes, setDurationMinutes] = useState('')
  const [sequence, setSequence] = useState('')
  const [schoolLevel, setSchoolLevel] = useState<SchoolLevel | ''>('')
  const [subject, setSubject] = useState('')

  // Objetivos pedagógicos
  const [objectives, setObjectives] = useState<string[]>([])
  const [objectiveInput, setObjectiveInput] = useState('')

  // Corpo e anexos
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [materials, setMaterials] = useState<string[]>([])

  // Pilares, BNCC e conteúdos
  const [pillars, setPillars] = useState<string[]>([])
  const [otherPillarSelected, setOtherPillarSelected] = useState(false)
  const [customPillar, setCustomPillar] = useState('')
  const [bnccCodes, setBnccCodes] = useState<string[]>([])
  const [bnccInput, setBnccInput] = useState('')
  const [relatedContents, setRelatedContents] = useState<string[]>([])

  // Controle de estado
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [validationSummary, setValidationSummary] = useState<string[]>([])
  const [savingDraft, setSavingDraft] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Modais
  const [previewOpen, setPreviewOpen] = useState(false)
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false)

  const lockAcquiredRef = useRef(false)
  const isLocked = Boolean(lockMessage)

  useEffect(() => {
    if (!isEditing || !id || !user) return
    let active = true
    const actor = { id: user.id, name: user.name }

    setLoading(true)
    setLoadError(null)
    setLockMessage(null)

    activitiesService
      .getById(id)
      .then(async (data) => {
        if (!active) return
        if (!['rascunho', 'devolvida'].includes(data.status)) {
          toast.info('Esta atividade não está aberta para edição.')
          navigate(`/atividade/${data.id}`, { replace: true })
          return
        }

        setExisting(data)
        setCoverUrl(data.coverUrl)
        setTitle(data.title)
        setSummary(data.summary)
        setType(data.type)
        setDurationMinutes(String(data.durationMinutes || 50))
        setSequence(data.sequence ?? 'Aula única')
        setSchoolLevel(data.schoolLevels[0] ?? '')
        setSubject(data.subjects[0] ?? '')
        setObjectives(data.objectives ?? [])

        const loadedPillars = data.pillars?.length ? data.pillars : ['Algoritmos']
        const standard = loadedPillars.filter((p) => (STANDARD_PILLARS as readonly string[]).includes(p))
        const extras = loadedPillars.filter((p) => !(STANDARD_PILLARS as readonly string[]).includes(p))
        setPillars(standard)
        if (extras.length > 0) {
          setOtherPillarSelected(true)
          setCustomPillar(extras.join(', '))
        } else {
          setOtherPillarSelected(false)
          setCustomPillar('')
        }

        setBnccCodes(data.bnccCodes)
        setRelatedContents(data.relatedContents)
        setDescription(data.description)
        setMaterials(data.materials)
        setFiles(
          data.attachments.map((att) => ({
            id: att.id,
            name: att.name,
            sizeBytes: att.sizeBytes,
            url: att.url,
          })),
        )
        setDirty(false)

        try {
          await activitiesService.acquireEditLock(id, actor)
          if (active) lockAcquiredRef.current = true
        } catch (err) {
          if (active && err instanceof ApiError && err.code === 'ACTIVITY_LOCKED') {
            setLockMessage(`${err.message} A edição está temporariamente bloqueada até que seja liberada.`)
          }
        }
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Não foi possível carregar a atividade.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      if (lockAcquiredRef.current && id && user) {
        lockAcquiredRef.current = false
        activitiesService.releaseEditLock(id, { id: user.id, name: user.name }).catch(() => {})
      }
    }
  }, [id, isEditing, user, navigate, toast])

  const effectivePillars = useMemo(() => {
    const customList = otherPillarSelected
      ? customPillar
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
      : []
    return Array.from(new Set([...pillars, ...customList]))
  }, [pillars, otherPillarSelected, customPillar])

  const markDirty = () => {
    if (!dirty) setDirty(true)
  }

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const togglePillar = (pillar: string) => {
    if (isLocked) return
    markDirty()
    clearFieldError('pillars')
    setPillars((prev) => (prev.includes(pillar) ? prev.filter((p) => p !== pillar) : [...prev, pillar]))
  }

  const toggleOtherPillar = () => {
    if (isLocked) return
    markDirty()
    clearFieldError('pillars')
    clearFieldError('customPillar')
    setOtherPillarSelected((prev) => {
      if (prev) setCustomPillar('')
      return !prev
    })
  }

  const handleAddObjective = () => {
    const text = objectiveInput.trim()
    if (!text) return
    setObjectives((prev) => [...prev, text])
    setObjectiveInput('')
    markDirty()
  }

  const handleRemoveObjective = (index: number) => {
    setObjectives((prev) => prev.filter((_, i) => i !== index))
    markDirty()
  }

  const handleAddBnccCode = () => {
    const formatted = bnccInput.trim().toUpperCase()
    if (!formatted) return
    if (!bnccCodes.includes(formatted)) {
      setBnccCodes((prev) => [...prev, formatted])
      markDirty()
    }
    setBnccInput('')
  }

  const handleRemoveBnccCode = (code: string) => {
    setBnccCodes((prev) => prev.filter((item) => item !== code))
    markDirty()
  }

  const buildPayload = (): ActivityInput & { objectives?: string[] } => ({
    title: title.trim() || 'Rascunho sem título',
    summary: summary.trim(),
    description,
    type: (type || 'Desplugada') as ActivityType,
    durationMinutes: Number(durationMinutes) || 50,
    sequence: sequence || undefined,
    schoolLevels: schoolLevel ? [schoolLevel] : [],
    subjects: subject ? [subject] : [],
    pillars: effectivePillars,
    objectives,
    bnccCodes,
    relatedContents,
    coverUrl,
    materials,
  })

  const syncNewAttachments = async (activityId: string, actor: { id: string; name: string }) => {
    const newFiles = files.filter((f) => Boolean(f.file))
    for (const item of newFiles) {
      if (item.file) {
        await activitiesService.uploadAttachment(activityId, item.file, actor)
      }
    }
  }

  /** Salvar rascunho: permitido a qualquer momento, mesmo com campos em branco. */
  const handleSaveDraft = async () => {
    if (!user || isLocked) return
    const actor = { id: user.id, name: user.name }
    setSavingDraft(true)
    try {
      const payload = buildPayload()
      let saved: Activity
      if (existing) {
        saved = await activitiesService.updateActivity(existing.id, payload, actor)
      } else {
        saved = await activitiesService.createDraft(payload, actor)
      }
      await syncNewAttachments(saved.id, actor)
      setExisting(saved)
      setDirty(false)
      toast.success('Rascunho salvo!', 'Você pode continuar editando quando quiser.')
      if (!isEditing) {
        navigate(`/painel/atividade/${saved.id}/editar`, { replace: true })
      }
    } catch (err) {
      toast.error('Erro ao salvar rascunho', err instanceof Error ? err.message : 'Tente novamente.')
    } finally {
      setSavingDraft(false)
    }
  }

  const validateForSubmit = (): boolean => {
    const next: FormErrors = {}
    const missing: string[] = []

    if (!title.trim()) {
      next.title = 'Informe o título da atividade.'
      missing.push('Título da Atividade')
    }
    if (!summary.trim()) {
      next.summary = 'Escreva um resumo pedagógico breve.'
      missing.push('Resumo Pedagógico')
    }
    if (!type) {
      next.type = 'Selecione a modalidade.'
      missing.push('Modalidade')
    }
    if (!subject) {
      next.subject = 'Selecione a matéria principal.'
      missing.push('Matéria Principal')
    }
    if (!schoolLevel) {
      next.schoolLevel = 'Selecione o nível escolar.'
      missing.push('Nível Escolar')
    }
    if (!sequence) {
      next.sequence = 'Selecione a sequência didática.'
      missing.push('Sequência Didática')
    }
    if (!durationMinutes) {
      next.durationMinutes = 'Selecione o tempo por aula.'
      missing.push('Tempo por aula')
    }
    if (!description.trim()) {
      next.description = 'Preencha o passo a passo da aula em Markdown antes de submeter.'
      missing.push('Passo a Passo da Aula')
    }
    if (otherPillarSelected && !customPillar.trim()) {
      next.customPillar = 'Informe o pilar personalizado ou desmarque a opção "Outro".'
      missing.push('Outro pilar')
    }
    if (effectivePillars.length === 0) {
      next.pillars = 'Selecione pelo menos um pilar do Pensamento Computacional.'
      missing.push('Pilares do Pensamento Computacional')
    }

    setErrors(next)
    setValidationSummary(missing)
    return missing.length === 0
  }

  const handleSubmitForReview = async () => {
    if (!user || isLocked) return
    if (!validateForSubmit()) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      toast.warning('Campos obrigatórios pendentes', 'Preencha os itens destacados antes de enviar para revisão.')
      return
    }

    const actor = { id: user.id, name: user.name }
    setSubmitting(true)
    try {
      const payload = buildPayload()
      let saved: Activity
      if (existing) {
        saved = await activitiesService.updateActivity(existing.id, payload, actor)
      } else {
        saved = await activitiesService.createDraft(payload, actor)
      }
      await syncNewAttachments(saved.id, actor)
      await activitiesService.submitForReview(saved.id, actor)
      setDirty(false)
      toast.success('Atividade enviada para revisão!', 'A coordenação foi notificada para avaliar o material.')
      navigate('/painel', { replace: true })
    } catch (err) {
      toast.error('Não foi possível submeter', err instanceof Error ? err.message : 'Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelClick = () => {
    if (dirty) setCancelConfirmOpen(true)
    else navigate('/painel')
  }

  const previewActivity = useMemo<Partial<Activity>>(
    () => ({
      title: title.trim(),
      summary: summary.trim(),
      description,
      type: (type || undefined) as ActivityType | undefined,
      durationMinutes: Number(durationMinutes) || undefined,
      sequence: sequence || undefined,
      schoolLevels: schoolLevel ? [schoolLevel] : [],
      subjects: subject ? [subject] : [],
      pillars: effectivePillars,
      objectives,
      bnccCodes,
      relatedContents,
      coverUrl,
      materials,
      status: existing?.status ?? 'rascunho',
      authorName: existing?.authorName ?? user?.name,
      attachments: files.map((f) => ({
        id: f.id,
        name: f.name,
        sizeBytes: f.sizeBytes,
        mimeType: f.file?.type ?? 'application/octet-stream',
        url: f.url ?? '',
        uploadedAt: new Date().toISOString(),
      })),
    }),
    [
      title,
      summary,
      description,
      type,
      durationMinutes,
      sequence,
      schoolLevel,
      subject,
      effectivePillars,
      objectives,
      bnccCodes,
      relatedContents,
      coverUrl,
      materials,
      existing,
      user,
      files,
    ],
  )

  const reviewReviewer = existing?.reviewedByName ?? 'Profa. Mara Franklin Bonates'
  const reviewDate = existing?.reviewedAt ?? existing?.updatedAt ?? new Date().toISOString()
  const fieldComments = existing?.status === 'devolvida' ? existing.fieldComments : undefined

  return (
    <InternalPageLayout maxWidth={1160}>
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-6 pb-12">
        {/* Barra superior de ações */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <IconButton
              label="Voltar ao painel"
              icon={<ArrowLeft strokeWidth={ICON_STROKE} />}
              size="lg"
              onClick={handleCancelClick}
            />
            <h1 className="title-h2 text-neutral-900">{isEditing ? 'Editar Atividade' : 'Nova Atividade'}</h1>
            {existing && <Badge variant={existing.status} />}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="lg"
              leftIcon={<Eye strokeWidth={ICON_STROKE} />}
              onClick={() => setPreviewOpen(true)}
            >
              Visualizar Preview
            </Button>
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Send strokeWidth={ICON_STROKE} />}
              isLoading={submitting}
              disabled={isLocked || savingDraft}
              onClick={handleSubmitForReview}
            >
              Submeter para revisão
            </Button>
          </div>
        </header>

        {/* Alertas globais */}
        {lockMessage && (
          <AlertBanner kind="warning" title="Edição bloqueada temporariamente">
            <span className="inline-flex items-center gap-1.5">
              <Lock strokeWidth={ICON_STROKE} className="size-4 shrink-0" aria-hidden />
              {lockMessage}
            </span>
          </AlertBanner>
        )}

        {existing?.status === 'devolvida' && existing.reviewNotes && (
          <ReviewCommentBox
            mode="readonly"
            comment={existing.reviewNotes}
            reviewerName={reviewReviewer}
            createdAt={reviewDate}
          />
        )}

        {validationSummary.length > 0 && (
          <AlertBanner
            kind="error"
            title="Preencha os campos obrigatórios antes de submeter para revisão"
            onDismiss={() => setValidationSummary([])}
          >
            Pendências: {validationSummary.join(', ')}.
          </AlertBanner>
        )}

        {/* Canvas unificado espelhando a tela de visualização */}
        {loading ? (
          <div className="flex flex-col gap-6 rounded-[16px] border border-neutral-200 bg-white p-6 sm:p-9" aria-busy="true">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="h-[260px] animate-pulse rounded-[12px] bg-primary-100" />
              <div className="flex flex-col gap-4">
                <div className="h-14 animate-pulse rounded bg-primary-100" />
                <div className="h-28 animate-pulse rounded bg-primary-100" />
              </div>
            </div>
            <div className="h-32 animate-pulse rounded-[12px] bg-primary-100/60" />
            <div className="h-64 animate-pulse rounded-[12px] bg-primary-100/40" />
          </div>
        ) : loadError ? (
          <AlertBanner
            kind="error"
            title="Não foi possível abrir a atividade"
            action={
              <Button size="sm" variant="primary" onClick={() => navigate('/painel')}>
                Voltar ao painel
              </Button>
            }
          >
            {loadError}
          </AlertBanner>
        ) : (
          <div className="overflow-hidden rounded-[16px] border border-primary-600/25 bg-white shadow-medium">
            {/* 1. CABEÇALHO DA ATIVIDADE (espelha Capa + Título + Resumo + Tags do topo) */}
            <section className="flex flex-col gap-7 p-6 sm:p-9">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-stretch lg:gap-9">
                <div className={cn('flex flex-col lg:pb-6', isLocked && 'pointer-events-none opacity-60')}>
                  <CoverUpload
                    value={coverUrl}
                    className="flex flex-1 flex-col [&>button]:min-h-[240px] [&>button]:flex-1 [&>button]:aspect-auto [&>div]:min-h-[240px] [&>div]:flex-1 [&>div]:aspect-auto"
                    onChange={(_file, url) => {
                      setCoverUrl(url ?? undefined)
                      markDirty()
                    }}
                  />
                </div>

                <div className="flex flex-col justify-between gap-5">
                  <TextInput
                    label="Título da Atividade"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Ex: Receita de Bolo com Algoritmo"
                    value={title}
                    error={errors.title}
                    disabled={isLocked}
                    onChange={(e) => {
                      setTitle(e.target.value)
                      markDirty()
                      clearFieldError('title')
                    }}
                  />

                  <Textarea
                    label="Resumo Pedagógico"
                    required
                    rows={4}
                    maxLength={280}
                    helperText={REVIEW_HELPER}
                    placeholder="Escreva um resumo breve de até 3 linhas (aparece no card do catálogo e abaixo do título)"
                    value={summary}
                    error={errors.summary}
                    disabled={isLocked}
                    onChange={(e) => {
                      setSummary(e.target.value)
                      markDirty()
                      clearFieldError('summary')
                    }}
                  />
                </div>
              </div>

              {fieldComments?.informacoes_iniciais && (
                <ReviewCommentBox
                  mode="readonly"
                  fieldLabel="Informações Iniciais"
                  comment={fieldComments.informacoes_iniciais}
                  reviewerName={reviewReviewer}
                  createdAt={reviewDate}
                />
              )}

              {/* Etiquetas que aparecem acima do título na página publicada */}
              <div className="flex flex-col gap-4 border-t border-neutral-200 pt-6">
                <div className="flex flex-col gap-0.5">
                  <h2 className="body-small font-semibold text-neutral-900">Classificação e Aplicação</h2>
                  <p className="text-caption text-neutral-600">
                    Esses campos geram as tags exibidas no topo da atividade e nos cards do catálogo.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <SelectInput
                    label="Modalidade"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Selecione a modalidade"
                    options={MODALITY_OPTIONS}
                    value={type}
                    error={errors.type}
                    disabled={isLocked}
                    onChange={(val) => {
                      setType(val as ActivityType)
                      markDirty()
                      clearFieldError('type')
                    }}
                  />

                  <SelectInput
                    label="Matéria Principal"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Selecione a matéria"
                    options={SUBJECT_OPTIONS}
                    value={subject}
                    error={errors.subject}
                    disabled={isLocked}
                    onChange={(val) => {
                      setSubject(val)
                      markDirty()
                      clearFieldError('subject')
                    }}
                  />

                  <SelectInput
                    label="Nível Escolar"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Selecione o nível"
                    options={SCHOOL_LEVEL_OPTIONS}
                    value={schoolLevel}
                    error={errors.schoolLevel}
                    disabled={isLocked}
                    onChange={(val) => {
                      setSchoolLevel(val as SchoolLevel)
                      markDirty()
                      clearFieldError('schoolLevel')
                    }}
                  />

                  <SelectInput
                    label="Sequência Didática"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Selecione a sequência"
                    options={SEQUENCE_OPTIONS}
                    value={sequence}
                    error={errors.sequence}
                    disabled={isLocked}
                    onChange={(val) => {
                      setSequence(val)
                      markDirty()
                      clearFieldError('sequence')
                    }}
                  />

                  <SelectInput
                    label="Tempo por aula"
                    required
                    helperText={REVIEW_HELPER}
                    placeholder="Selecione a duração"
                    options={DURATION_OPTIONS}
                    value={durationMinutes}
                    error={errors.durationMinutes}
                    disabled={isLocked}
                    onChange={(val) => {
                      setDurationMinutes(val)
                      markDirty()
                      clearFieldError('durationMinutes')
                    }}
                  />
                </div>

                {fieldComments?.parametros && (
                  <ReviewCommentBox
                    mode="readonly"
                    fieldLabel="Parâmetros de Aplicação"
                    comment={fieldComments.parametros}
                    reviewerName={reviewReviewer}
                    createdAt={reviewDate}
                  />
                )}
              </div>
            </section>

            {/* 2. FAIXA DE OBJETIVOS PEDAGÓGICOS (espelha a 1ª faixa azul-marinho) */}
            <section className="flex flex-col gap-5 border-y border-primary-200/80 bg-primary-100/35 px-6 py-7 sm:px-9 sm:py-8">
              <div className="flex flex-col gap-1">
                <h2 className="text-[20px] font-bold tracking-[-0.01em] text-primary-900">Objetivos Pedagógicos</h2>
                <p className="body-small text-neutral-600">
                  Exibidos em destaque logo abaixo do cabeçalho. Use <strong className="font-medium text-neutral-800">Título: descrição</strong> para destacar o início em negrito.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <TextInput
                    label="Novo objetivo"
                    placeholder="Ex: Compreender algoritmos: Identificar como instruções ordenadas resolvem problemas do cotidiano."
                    value={objectiveInput}
                    disabled={isLocked}
                    onChange={(e) => setObjectiveInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddObjective()
                      }
                    }}
                  />
                </div>
                <Button
                  variant="outline"
                  size="md"
                  disabled={isLocked || !objectiveInput.trim()}
                  leftIcon={<Plus strokeWidth={ICON_STROKE} />}
                  onClick={handleAddObjective}
                  className="h-[48px] bg-white"
                >
                  Adicionar
                </Button>
              </div>

              {objectives.length > 0 && (
                <ol className="flex flex-col gap-2.5">
                  {objectives.map((item, index) => {
                    const { lead, body } = splitLeadColon(item)
                    return (
                      <li
                        key={`${item}-${index}`}
                        className="flex items-start justify-between gap-3 rounded-[10px] border border-primary-200/80 bg-white px-4 py-3"
                      >
                        <p className="body-small leading-relaxed text-neutral-800">
                          <span className="font-semibold text-primary-800">{index + 1}. </span>
                          {lead && <strong className="font-semibold text-neutral-900">{lead} </strong>}
                          <span>{body}</span>
                        </p>
                        {!isLocked && (
                          <button
                            type="button"
                            aria-label={`Remover objetivo ${index + 1}`}
                            onClick={() => handleRemoveObjective(index)}
                            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900"
                          >
                            <X strokeWidth={ICON_STROKE} className="size-4" />
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>

            {/* 3. CORPO EM 2 COLUNAS (espelha Passo a Passo à esquerda + Anexos e Materiais na direita) */}
            <section className="px-6 py-8 sm:px-9 sm:py-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-9">
                {/* Coluna esquerda — Passo a Passo da Aula (Markdown) */}
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-[20px] font-bold tracking-[-0.01em] text-neutral-900">
                      Passo a Passo da Aula <span className="text-danger-500">*</span>
                    </h2>
                    <p className="body-small text-neutral-600">
                      Este conteúdo em Markdown é exatamente o que aparece no planejamento da aula.
                    </p>
                  </div>

                  <div className={cn(isLocked && 'pointer-events-none opacity-60')}>
                    <MarkdownEditor
                      label="Conteúdo do Passo a Passo (Markdown)"
                      required
                      minRows={16}
                      helperText={`${REVIEW_HELPER} • Suporta títulos, negrito, itálico, listas, links, código e imagens.`}
                      placeholder="Ex: ## 1. Introdução&#10;Comece provocando a curiosidade da turma..."
                      value={description}
                      error={errors.description}
                      onChange={(val) => {
                        setDescription(val)
                        markDirty()
                        clearFieldError('description')
                      }}
                    />
                  </div>

                  {fieldComments?.plano_de_aula && (
                    <ReviewCommentBox
                      mode="readonly"
                      fieldLabel="Plano de Aula"
                      comment={fieldComments.plano_de_aula}
                      reviewerName={reviewReviewer}
                      createdAt={reviewDate}
                    />
                  )}
                </div>

                {/* Coluna direita — Cards de Arquivos anexos + Materiais Necessários */}
                <aside className="flex flex-col gap-5">
                  <div className="flex flex-col gap-3 rounded-[12px] border border-primary-600/30 bg-neutral-100/50 p-5">
                    <div className="flex flex-col gap-0.5">
                      <h3 className="subtitle-h3 text-neutral-900">Arquivos anexos</h3>
                      <p className="text-caption text-neutral-600">
                        PDFs, slides ou fichas para o professor baixar na barra lateral.
                      </p>
                    </div>
                    <FileUploadDropzone
                      files={files}
                      disabled={isLocked}
                      onChange={(nextFiles) => {
                        setFiles(nextFiles)
                        markDirty()
                      }}
                      onError={(messages) => toast.error('Erro no upload', messages[0])}
                    />
                  </div>

                  <div className="flex flex-col gap-3 rounded-[12px] border border-primary-600/30 bg-neutral-100/50 p-5">
                    <div className="flex flex-col gap-0.5">
                      <h3 className="subtitle-h3 text-neutral-900">Materiais Necessários</h3>
                      <p className="text-caption text-neutral-600">
                        Aparecem como checklist interativo para o professor se organizar.
                      </p>
                    </div>
                    <div className={cn(isLocked && 'pointer-events-none opacity-60')}>
                      <MaterialListInput
                        label="Lista de materiais"
                        placeholder="Ex: Papel quadriculado (1 folha por aluno)"
                        value={materials}
                        onChange={(next) => {
                          setMaterials(next)
                          markDirty()
                        }}
                      />
                    </div>
                  </div>

                  {fieldComments?.arquivos_e_materiais && (
                    <ReviewCommentBox
                      mode="readonly"
                      fieldLabel="Arquivos e Materiais"
                      comment={fieldComments.arquivos_e_materiais}
                      reviewerName={reviewReviewer}
                      createdAt={reviewDate}
                    />
                  )}
                </aside>
              </div>
            </section>

            {/* 4. FAIXA FINAL DE FUNDAMENTOS (espelha a 2ª faixa azul: Pilares, BNCC e Conteúdos) */}
            <section className="flex flex-col gap-6 border-t border-primary-200/80 bg-primary-100/35 px-6 py-8 sm:px-9 sm:py-9">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-[20px] font-bold tracking-[-0.01em] text-primary-900">
                  Pilares, BNCC e Conteúdos Relacionados
                </h2>
                <p className="body-small text-neutral-600">
                  Exibidos no bloco azul de fechamento logo abaixo do passo a passo da aula.
                </p>
              </div>

              {/* Pilares do Pensamento Computacional */}
              <div className="flex flex-col gap-2.5">
                <span className="body-small font-medium text-neutral-800">
                  Pilares do Pensamento Computacional <span className="text-danger-500">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {STANDARD_PILLARS.map((pillar) => {
                    const selected = pillars.includes(pillar)
                    return (
                      <button
                        key={pillar}
                        type="button"
                        aria-pressed={selected}
                        disabled={isLocked}
                        onClick={() => togglePillar(pillar)}
                        className={cn(
                          'inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-3 body-small font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-300',
                          selected
                            ? 'border-secondary-500 bg-secondary-500 font-semibold text-on-secondary'
                            : 'border-neutral-300 bg-white text-neutral-800 hover:border-primary-400',
                          isLocked && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        {selected && <Check strokeWidth={ICON_STROKE} className="size-4 shrink-0" aria-hidden />}
                        <span className="truncate">{pillar}</span>
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    aria-pressed={otherPillarSelected}
                    disabled={isLocked}
                    onClick={toggleOtherPillar}
                    className={cn(
                      'col-span-2 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-3 body-small font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-300 sm:col-span-1',
                      otherPillarSelected
                        ? 'border-secondary-500 bg-secondary-500 font-semibold text-on-secondary'
                        : 'border-neutral-300 bg-white text-neutral-800 hover:border-primary-400',
                      isLocked && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    {otherPillarSelected ? (
                      <Check strokeWidth={ICON_STROKE} className="size-4 shrink-0" aria-hidden />
                    ) : (
                      <Plus strokeWidth={ICON_STROKE} className="size-4 shrink-0" aria-hidden />
                    )}
                    <span>Outro</span>
                  </button>
                </div>

                {otherPillarSelected && (
                  <div className="pt-1 animate-pop-in">
                    <TextInput
                      label="Qual outro pilar?"
                      required
                      placeholder="Digite o pilar personalizado (separe por vírgula se houver mais de um)"
                      helperText="Campo obrigatório enquanto a opção Outro estiver marcada"
                      value={customPillar}
                      error={errors.customPillar}
                      disabled={isLocked}
                      onChange={(e) => {
                        setCustomPillar(e.target.value)
                        markDirty()
                        clearFieldError('customPillar')
                        clearFieldError('pillars')
                      }}
                    />
                  </div>
                )}

                <p className={cn('px-1 text-caption', errors.pillars ? 'text-danger-500' : 'text-neutral-600')}>
                  {errors.pillars ?? REVIEW_HELPER}
                </p>
              </div>

              {/* Códigos da BNCC + Conteúdos Relacionados */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <TextInput
                        label="Códigos da BNCC"
                        placeholder="Ex: EF06CO02"
                        value={bnccInput}
                        disabled={isLocked}
                        onChange={(e) => setBnccInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleAddBnccCode()
                          }
                        }}
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="md"
                      disabled={isLocked || !bnccInput.trim()}
                      leftIcon={<Plus strokeWidth={ICON_STROKE} />}
                      onClick={handleAddBnccCode}
                      className="h-[48px] bg-white"
                    >
                      Adicionar
                    </Button>
                  </div>

                  {bnccCodes.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {bnccCodes.map((code) => (
                        <span
                          key={code}
                          className="inline-flex items-center gap-1.5 rounded-[8px] bg-secondary-500 px-2.5 py-1 text-caption font-semibold text-on-secondary"
                        >
                          <span>{code}</span>
                          {!isLocked && (
                            <button
                              type="button"
                              aria-label={`Remover código ${code}`}
                              onClick={() => handleRemoveBnccCode(code)}
                              className="flex size-4 cursor-pointer items-center justify-center rounded-full hover:bg-black/10"
                            >
                              <X strokeWidth={2} className="size-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-caption text-neutral-600">
                    <span>Consultar códigos:</span>
                    <a
                      href="https://www.gov.br/mec/pt-br/cne/base-nacional-comum-curricular-bncc"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary-600 underline-offset-4 hover:underline"
                    >
                      BNCC Oficial (MEC)
                      <ExternalLink strokeWidth={ICON_STROKE} className="size-3" aria-hidden />
                    </a>
                    <a
                      href="https://www.gov.br/mec/pt-br/escolas-conectadas/arquivos/BNCCComputaoCompletodiagramado.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary-600 underline-offset-4 hover:underline"
                    >
                      BNCC Computação (PDF)
                      <ExternalLink strokeWidth={ICON_STROKE} className="size-3" aria-hidden />
                    </a>
                  </div>
                </div>

                <MultiSelectInput
                  label="Conteúdos Relacionados"
                  placeholder="Selecione os conteúdos"
                  options={RELATED_CONTENTS_OPTIONS}
                  value={relatedContents}
                  disabled={isLocked}
                  onChange={(vals) => {
                    setRelatedContents(vals)
                    markDirty()
                  }}
                />
              </div>

              {fieldComments?.conteudo && (
                <ReviewCommentBox
                  mode="readonly"
                  fieldLabel="Conteúdo"
                  comment={fieldComments.conteudo}
                  reviewerName={reviewReviewer}
                  createdAt={reviewDate}
                />
              )}
            </section>

            {/* Rodapé do editor */}
            <footer className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-neutral-200 bg-white px-6 py-5 sm:flex-row sm:items-center sm:px-9">
              <Button
                variant="ghost"
                size="lg"
                disabled={savingDraft || submitting}
                onClick={handleCancelClick}
              >
                Cancelar
              </Button>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<Save strokeWidth={ICON_STROKE} />}
                  isLoading={savingDraft}
                  disabled={isLocked || submitting}
                  onClick={handleSaveDraft}
                >
                  Salvar rascunho
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<Send strokeWidth={ICON_STROKE} />}
                  isLoading={submitting}
                  disabled={isLocked || savingDraft}
                  onClick={handleSubmitForReview}
                >
                  Submeter para revisão
                </Button>
              </div>
            </footer>
          </div>
        )}
      </div>

      {/* Modal: Visualizar Preview em tempo real */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        size="xl"
        title="Pré-visualização da Atividade"
        description="Esta é a aparência aproximada de como o plano de aula será exibido ao público final (campos vazios ficam ocultos)."
        footer={<Button onClick={() => setPreviewOpen(false)}>Voltar para edição</Button>}
      >
        <ActivityDetailContent activity={previewActivity} showStatus isPreview />
      </Modal>

      {/* Modal: Descartar alterações */}
      <Modal
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        size="sm"
        title="Descartar alterações não salvas?"
        description="Os dados modificados desde o último salvamento serão perdidos."
        footer={
          <>
            <Button variant="ghost" onClick={() => navigate('/painel')}>
              Descartar e sair
            </Button>
            <Button variant="primary" onClick={() => setCancelConfirmOpen(false)}>
              Cancelar
            </Button>
          </>
        }
      />
    </InternalPageLayout>
  )
}