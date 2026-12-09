import { cn } from '@/lib/cn'

/** Formas geométricas em bege suave, derivadas da marca, fixas atrás do conteúdo. */
export default function DecorativeShapes({ fixed = true, className }: { fixed?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none inset-0 z-0 overflow-hidden', fixed ? 'fixed' : 'absolute', className)}>
      <svg className="absolute -top-24 -right-40 w-[620px] max-w-none text-beige opacity-60 sm:-right-24" viewBox="0 0 569 229" fill="currentColor">
        <path d="M0 0H569V229H305A305 109 0 0 1 0 120Z" />
      </svg>
      <svg className="absolute -bottom-28 -left-48 w-[560px] max-w-none text-beige opacity-55 md:left-24" viewBox="0 0 603 229" fill="currentColor">
        <path d="M0 0H603V114A283 115 0 0 1 320 229H0Z" />
      </svg>
      <div className="absolute top-[42%] -right-16 size-56 rounded-[40px] bg-beige opacity-35" />
      <div className="absolute top-[18%] left-[38%] hidden size-24 rounded-full border-[14px] border-beige opacity-50 lg:block" />
    </div>
  )
}
