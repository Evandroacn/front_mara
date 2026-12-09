import { useState } from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps {
  name?: string
  src?: string
  size?: AvatarSize
  /** Anel de destaque (ex.: usuário atual). */
  ring?: boolean
  /** `primary` (padrão), `light` (fundo claro sobre cabeçalhos escuros) ou `muted` (ex-bolsista). */
  tone?: 'primary' | 'light' | 'muted'
  className?: string
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-[12px]',
  md: 'size-10 text-[14px]',
  lg: 'size-14 text-[18px]',
  xl: 'size-[112px] text-[34px]',
}

const TITLES = /^(profa?\.?|prof\.?|dra?\.?|sr\.?|sra\.?)$/i

/** Extrai as iniciais (primeiro e último nome), ignorando títulos como "Profa.". */
export function getInitials(name = ''): string {
  const parts = name.trim().split(/\s+/).filter((p) => p && !TITLES.test(p))
  if (!parts.length) return ''
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const toneClasses = {
  primary: 'bg-primary-100 text-primary-600',
  light: 'bg-neutral-100 text-primary-600',
  muted: 'bg-neutral-100 text-neutral-600',
}

export default function Avatar({ name, src, size = 'md', ring, tone = 'primary', className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const initials = getInitials(name)
  const showImage = src && !failed

  return (
    <span
      role="img"
      aria-label={name ?? 'Usuário'}
      title={name}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-semibold select-none',
        toneClasses[tone],
        ring && 'ring-2 ring-primary-500 ring-offset-2 ring-offset-surface',
        sizeClasses[size],
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : initials ? (
        <span aria-hidden>{initials}</span>
      ) : (
        <User strokeWidth={ICON_STROKE} className="size-[60%] opacity-80" aria-hidden />
      )}
    </span>
  )
}
