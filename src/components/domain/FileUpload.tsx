import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Download, FileArchive, FileText, Image as ImageIcon, ImagePlus, RefreshCw, Trash2, Upload } from 'lucide-react'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import { cn } from '@/lib/cn'
import { fileExtension, formatBytes } from '@/lib/format'
import { ICON_STROKE } from '@/lib/icons'

export const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'pdf', 'docx', 'zip'] as const
export const MAX_FILE_BYTES = 25 * 1024 * 1024
export const MAX_TOTAL_BYTES = 100 * 1024 * 1024

export interface UploadedFile {
  id: string
  name: string
  sizeBytes: number
  url?: string
  file?: File
}

/* ------------------------------------------------------------------ */
/* AttachmentListItem                                                  */
/* ------------------------------------------------------------------ */

export function iconForFile(name: string) {
  const ext = fileExtension(name)
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return ImageIcon
  if (['zip', 'rar', '7z'].includes(ext)) return FileArchive
  return FileText
}

export interface AttachmentListItemProps {
  name: string
  sizeBytes?: number
  /** `edit` exibe lixeira para remover; `download` exibe botão de download individual. */
  mode?: 'edit' | 'download'
  onRemove?: () => void
  onDownload?: () => void
  className?: string
}

export function AttachmentListItem({ name, sizeBytes, mode = 'edit', onRemove, onDownload, className }: AttachmentListItemProps) {
  const Icon = iconForFile(name)
  return (
    <div
      className={cn(
        'relative flex h-14 w-full items-center gap-3 rounded-t-[4px] bg-primary-200 pr-1 pl-4 animate-pop-in',
        'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-primary-600',
        className,
      )}
    >
      <Icon strokeWidth={ICON_STROKE} className="size-5 shrink-0 text-primary-600" aria-hidden />
      <span className="min-w-0 flex-1 truncate body-medium text-primary-600" title={name}>
        {name}
      </span>
      {sizeBytes !== undefined && (
        <span className="shrink-0 text-caption text-primary-600/75">{formatBytes(sizeBytes)}</span>
      )}
      {mode === 'edit' ? (
        <IconButton
          variant="ghost"
          label={`Remover ${name}`}
          icon={<Trash2 strokeWidth={ICON_STROKE} />}
          onClick={onRemove}
          tone="primary"
          intent="danger"
        />
      ) : (
        <IconButton
          variant="ghost"
          label={`Baixar ${name}`}
          icon={<Download strokeWidth={ICON_STROKE} />}
          onClick={onDownload}
          tone="primary"
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* FileUploadDropzone                                                  */
/* ------------------------------------------------------------------ */

export interface FileUploadDropzoneProps {
  files: UploadedFile[]
  onChange: (files: UploadedFile[]) => void
  /** Chamado com cada erro de validação (ex.: para disparar Toast). */
  onError?: (messages: string[]) => void
  maxFileBytes?: number
  maxTotalBytes?: number
  disabled?: boolean
  label?: string
  className?: string
}

const uid = () => Math.random().toString(36).slice(2, 10)

export function FileUploadDropzone({
  files,
  onChange,
  onError,
  maxFileBytes = MAX_FILE_BYTES,
  maxTotalBytes = MAX_TOTAL_BYTES,
  disabled,
  label = 'Arquivos de aula',
  className,
}: FileUploadDropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const used = files.reduce((sum, f) => sum + f.sizeBytes, 0)
  const percent = Math.min(100, (used / maxTotalBytes) * 100)

  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list)
    const accepted: UploadedFile[] = []
    const problems: string[] = []
    let total = used

    for (const file of incoming) {
      const ext = fileExtension(file.name)
      if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
        problems.push(`"${file.name}" não é um formato permitido. Use PNG, JPG, PDF, DOCX ou ZIP.`)
      } else if (file.size > maxFileBytes) {
        problems.push(`"${file.name}" tem ${formatBytes(file.size)} e excede o limite de ${formatBytes(maxFileBytes)} por arquivo.`)
      } else if (total + file.size > maxTotalBytes) {
        problems.push(`"${file.name}" ultrapassaria o limite total de ${formatBytes(maxTotalBytes)} (${formatBytes(total)} já utilizados).`)
      } else if (files.some((f) => f.name === file.name && f.sizeBytes === file.size)) {
        problems.push(`"${file.name}" já foi adicionado.`)
      } else {
        total += file.size
        accepted.push({ id: uid(), name: file.name, sizeBytes: file.size, file, url: URL.createObjectURL(file) })
      }
    }

    setErrors(problems)
    if (problems.length) onError?.(problems)
    if (accepted.length) onChange([...files, ...accepted])
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!disabled && event.dataTransfer.files.length) addFiles(event.dataTransfer.files)
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={`${label}: escolha um arquivo ou arraste e solte aqui`}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex min-h-[165px] cursor-pointer flex-col items-center justify-center gap-3 rounded-[12px] border border-dashed px-6 py-8 text-center',
          'transition-[background-color,border-color,box-shadow] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
          dragging ? 'border-solid border-primary-600 bg-primary-100 shadow-[inset_0_0_0_1px_var(--color-primary-600)]' : 'border-primary-600 hover:bg-primary-100/50',
          disabled && 'cursor-not-allowed border-neutral-300 opacity-60 hover:bg-transparent',
        )}
      >
        <Upload strokeWidth={ICON_STROKE} className={cn('size-6 text-ink transition-transform', dragging && '-translate-y-1')} aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="body-medium text-on-surface">
            {dragging ? 'Solte os arquivos para adicionar' : 'Escolha um arquivo ou arraste e coloque aqui'}
          </p>
          <p className="body-small font-medium text-neutral-400">
            Formatos PNG, JPG, PDF, DOCX e ZIP — até 25 MB por arquivo (máx. 100 MB no total)
          </p>
        </div>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          tabIndex={-1}
          accept=".png,.jpg,.jpeg,.pdf,.docx,.zip"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {/* Indicador de espaço utilizado */}
      <div className="flex flex-col gap-1.5" aria-live="polite">
        <div className="flex items-center justify-between text-caption text-neutral-600">
          <span>
            {formatBytes(used)} / {formatBytes(maxTotalBytes)} utilizados
          </span>
          <span>{files.length} arquivo(s)</span>
        </div>
        <div
          role="progressbar"
          aria-label="Espaço utilizado"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          className="h-1.5 overflow-hidden rounded-full bg-primary-100"
        >
          <div
            className={cn('h-full rounded-full transition-[width] duration-500', percent > 90 ? 'bg-danger-500' : percent > 70 ? 'bg-secondary-500' : 'bg-primary-600')}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {errors.length > 0 && (
        <AlertBanner kind="error" title={errors.length > 1 ? `${errors.length} arquivos não foram adicionados` : 'Arquivo não adicionado'} onDismiss={() => setErrors([])}>
          <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </AlertBanner>
      )}

      {files.length > 0 && (
        <div className="flex flex-col gap-3">
          {files.map((f) => (
            <AttachmentListItem
              key={f.id}
              name={f.name}
              sizeBytes={f.sizeBytes}
              onRemove={() => {
                if (f.url?.startsWith('blob:')) URL.revokeObjectURL(f.url)
                onChange(files.filter((x) => x.id !== f.id))
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* CoverUpload                                                         */
/* ------------------------------------------------------------------ */

export interface CoverUploadProps {
  value?: string
  onChange: (file: File | null, previewUrl: string | null) => void
  maxSizeMb?: number
  label?: ReactNode
  className?: string
}

export function CoverUpload({ value, onChange, maxSizeMb = 5, label = 'Imagem de capa', className }: CoverUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()

  const pick = () => inputRef.current?.click()

  const handle = (file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) return setError('Use uma imagem PNG ou JPG.')
    if (file.size > maxSizeMb * 1024 * 1024) return setError(`A capa deve ter até ${maxSizeMb} MB.`)
    setError(undefined)
    onChange(file, URL.createObjectURL(file))
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <span className="body-small font-medium text-neutral-800">{label}</span>
      {value ? (
        <div className="group relative aspect-[16/7] w-full overflow-hidden rounded-[12px] border border-primary-600 bg-primary-600">
          <img src={value} alt="Pré-visualização da capa" className="size-full object-cover" />
          <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-black/50 via-transparent to-transparent p-3 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <Button size="sm" variant="secondary" leftIcon={<RefreshCw strokeWidth={ICON_STROKE} />} onClick={pick}>
              Trocar
            </Button>
            <Button size="sm" variant="destructive" leftIcon={<Trash2 strokeWidth={ICON_STROKE} />} onClick={() => onChange(null, null)}>
              Remover
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          className={cn(
            'flex aspect-[16/7] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[12px] border border-dashed px-6 text-center',
            'transition-colors duration-200 outline-none hover:bg-primary-100/60 focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
            error ? 'border-danger-500 bg-danger-100/40' : 'border-primary-600',
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <ImagePlus strokeWidth={ICON_STROKE} className="size-6" />
          </span>
          <span className="body-medium text-on-surface">Adicionar imagem de capa — PNG ou JPG</span>
          <span className="text-caption text-neutral-400">Proporção recomendada 16:9 · até {maxSizeMb} MB</span>
        </button>
      )}
      {error && <p role="alert" className="px-1 text-caption text-danger-500">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          handle(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
