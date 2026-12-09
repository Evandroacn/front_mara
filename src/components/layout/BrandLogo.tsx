import { cn } from '@/lib/cn'

export interface BrandLogoProps {
  /** Altura da marca em px (padrão oficial: 56px -> largura proporcional 41px). */
  height?: number
  /** `navy` (padrão, #141C4C) ou `white` para fundos escuros. */
  tone?: 'navy' | 'white'
  /** Exibe o nome do projeto ao lado da marca. */
  withWordmark?: boolean
  className?: string
  title?: string
}

/** Marca geométrica oficial do projeto na proporção exata 41x56. */
export function BrandMark({
  height = 56,
  tone = 'navy',
  title = 'Pensamento Computacional nas Escolas',
  className,
}: Omit<BrandLogoProps, 'withWordmark'>) {
  const width = Math.round((height * 41) / 56)
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 41 56"
      role="img"
      aria-label={title}
      className={cn('shrink-0', tone === 'navy' ? 'text-brand-mark' : 'text-white', className)}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      {/* Bloco superior esquerdo */}
      <rect x="0" y="0" width="13" height="24.5" />
      {/* Bloco superior direito com canto inferior esquerdo arredondado */}
      <path d="M18.5 0H41V24.5H30A11.5 11.5 0 0 1 18.5 13Z" />
      {/* Bloco inferior esquerdo com canto inferior direito arredondado */}
      <path d="M0 30.5H23.5V44.5A11.5 11.5 0 0 1 12 56H0Z" />
      {/* Bloco inferior direito */}
      <rect x="29.5" y="30.5" width="11.5" height="25.5" />
    </svg>
  )
}

export default function BrandLogo({ height = 56, tone = 'navy', withWordmark, className, title }: BrandLogoProps) {
  if (!withWordmark) return <BrandMark height={height} tone={tone} title={title} className={className} />

  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <BrandMark height={height} tone={tone} title={title} />
      <span
        className={cn(
          'flex flex-col font-display text-[13px] leading-[15px] font-semibold tracking-[0.2px]',
          tone === 'navy' ? 'text-primary-600' : 'text-white',
        )}
      >
        <span>Pensamento Computacional</span>
        <span className={tone === 'navy' ? 'text-primary-500' : 'text-white/70'}>nas Escolas</span>
      </span>
    </span>
  )
}
