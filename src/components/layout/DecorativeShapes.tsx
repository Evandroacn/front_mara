import { cn } from '@/lib/cn'

const STAR_SRC = `${import.meta.env.BASE_URL}assets/63d0b.svg`

export function BrandStar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none aspect-square select-none', className)}
      style={{
        WebkitMaskImage: `url("${STAR_SRC}")`,
        maskImage: `url("${STAR_SRC}")`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  )
}

/** Estrela da identidade visual em bege suave, fixa atrás do conteúdo das telas internas. */
export default function DecorativeShapes({ fixed = true, className }: { fixed?: boolean; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none inset-0 z-0 overflow-hidden', fixed ? 'fixed' : 'absolute', className)}
    >
      <BrandStar className="absolute top-1/2 left-1/2 w-[1120px] max-w-none -translate-x-[38%] -translate-y-[48%] bg-beige opacity-65 lg:w-[1420px]" />
    </div>
  )
}