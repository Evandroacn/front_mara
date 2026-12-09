import { useEffect, useId, useRef, useState } from 'react'
import { CircleAlert, Pencil, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface AvatarUploadProps {
  /** URL inicial da foto. */
  value?: string
  onChange?: (file: File, previewUrl: string) => void
  /** Tamanho máximo em MB (padrão: 5). */
  maxSizeMb?: number
  disabled?: boolean
  label?: string
  className?: string
}

const ACCEPTED = ['image/png', 'image/jpeg']

export default function AvatarUpload({
  value,
  onChange,
  maxSizeMb = 5,
  disabled,
  label = 'Alterar foto de perfil',
  className,
}: AvatarUploadProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | undefined>(value)
  const [error, setError] = useState<string>()
  const objectUrl = useRef<string | null>(null)

  useEffect(() => setPreview(value), [value])
  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
  }, [])

  const handleFile = (file?: File) => {
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setError('Use uma imagem .png ou .jpg.')
      return
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`A imagem deve ter até ${maxSizeMb} MB.`)
      return
    }
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    const url = URL.createObjectURL(file)
    objectUrl.current = url
    setError(undefined)
    setPreview(url)
    onChange?.(file, url)
  }

  return (
    <div className={cn('inline-flex flex-col items-center gap-2', className)}>
      <div
        className={cn(
          'relative size-[112px] shrink-0 rounded-full border-4 border-solid bg-primary-100',
          error ? 'border-danger-500' : 'border-primary-500',
          disabled && 'opacity-60',
        )}
      >
        <div className="absolute inset-0 overflow-hidden rounded-full">
          {preview ? (
            <img src={preview} alt="Pré-visualização da foto de perfil" className="size-full object-cover" />
          ) : (
            <User
              strokeWidth={ICON_STROKE}
              aria-hidden
              className="absolute top-[18%] left-1/2 size-[84%] -translate-x-1/2 text-primary-500"
            />
          )}
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          aria-label={label}
          title={label}
          className={cn(
            'absolute -right-1 -bottom-1 flex size-10 cursor-pointer items-center justify-center rounded-full bg-secondary-500 p-2 text-on-secondary',
            'transition-[background-color,color,scale,box-shadow] duration-150 outline-none',
            'hover:bg-secondary-600 hover:text-neutral-100 hover:shadow-hover active:scale-95',
            'focus-visible:ring-[3px] focus-visible:ring-primary-300 focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-600',
          )}
        >
          <Pencil strokeWidth={ICON_STROKE} className="size-4" />
        </button>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          className="sr-only"
          tabIndex={-1}
          disabled={disabled}
          onChange={(e) => {
            handleFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p role="alert" className="flex items-center gap-1 text-caption text-danger-500">
          <CircleAlert strokeWidth={ICON_STROKE} className="size-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
