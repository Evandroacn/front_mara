import { useEffect, useState, type ReactNode } from 'react'
import { MonitorSmartphone, Puzzle } from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandLogo'
import type { ActivityType } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

/** Capa do card: foto com fallback automático ou placeholder azul-marinho com a marca em baixa opacidade. */
export default function ActivityCover({
  src,
  type,
  alt,
  children,
  className,
}: {
  src?: string
  type?: ActivityType
  alt?: string
  children?: ReactNode
  className?: string
}) {
  const [imgFailed, setImgFailed] = useState(false)
  useEffect(() => {
    setImgFailed(false)
  }, [src])

  const showImage = Boolean(src) && !imgFailed
  const TypeIcon = type === 'Plugada' ? MonitorSmartphone : Puzzle

  return (
    <div className={cn('relative h-[174px] w-full rounded-[10px] bg-primary-600', className)}>
      <div className="absolute inset-0 overflow-hidden rounded-[10px]">
        {showImage ? (
          <img
            src={src}
            alt={alt ?? ''}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
          />
        ) : (
          <div aria-hidden className="absolute inset-0">
            <BrandMark
              height={150}
              tone="white"
              className="absolute -right-6 -bottom-6 opacity-[0.07]"
              title=""
            />
            <div className="absolute -top-10 -left-10 size-40 rounded-full bg-primary-500/40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-14 items-center justify-center rounded-[16px] bg-white/10 text-primary-100 ring-1 ring-white/15">
                <TypeIcon strokeWidth={ICON_STROKE} className="size-7" />
              </span>
            </div>
          </div>
        )}
        {showImage && children && (
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50"
          />
        )}
      </div>
      {children}
    </div>
  )
}