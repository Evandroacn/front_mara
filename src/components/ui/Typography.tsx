import { createElement, type ElementType, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type TypographyVariant =
  | 'title-h1'
  | 'title-h2'
  | 'title-h3'
  | 'title-h4'
  | 'subtitle-h1'
  | 'subtitle-h2'
  | 'subtitle-h3'
  | 'subtitle-h4'
  | 'body-large'
  | 'body-medium'
  | 'body-small'
  | 'text-button'
  | 'text-caption'

export interface TypographySpec {
  variant: TypographyVariant
  family: 'Sora' | 'DM Sans'
  weight: 400 | 500 | 600 | 700
  weightName: string
  size: number
  lineHeight: number
  tracking: string
  /** Ajuste aplicado abaixo de 768px, quando houver. */
  mobile?: { size: number; lineHeight: number }
  group: 'Títulos' | 'Subtítulos' | 'Corpo de texto' | 'Controles e legendas'
}

/** Fonte única de verdade da escala tipográfica (espelha as classes em index.css). */
export const TYPOGRAPHY_SCALE: TypographySpec[] = [
  { variant: 'title-h1', family: 'Sora', weight: 700, weightName: 'Bold', size: 48, lineHeight: 56, tracking: '0.0036em', mobile: { size: 34, lineHeight: 42 }, group: 'Títulos' },
  { variant: 'title-h2', family: 'Sora', weight: 700, weightName: 'Bold', size: 40, lineHeight: 48, tracking: '0.0036em', mobile: { size: 28, lineHeight: 36 }, group: 'Títulos' },
  { variant: 'title-h3', family: 'Sora', weight: 700, weightName: 'Bold', size: 32, lineHeight: 40, tracking: '0.0036em', group: 'Títulos' },
  { variant: 'title-h4', family: 'Sora', weight: 600, weightName: 'Semibold', size: 24, lineHeight: 32, tracking: '0.0036em', group: 'Títulos' },
  { variant: 'subtitle-h1', family: 'Sora', weight: 500, weightName: 'Medium', size: 24, lineHeight: 36, tracking: '0', group: 'Subtítulos' },
  { variant: 'subtitle-h2', family: 'Sora', weight: 400, weightName: 'Regular', size: 24, lineHeight: 36, tracking: '0', group: 'Subtítulos' },
  { variant: 'subtitle-h3', family: 'Sora', weight: 500, weightName: 'Medium', size: 18, lineHeight: 30, tracking: '0', group: 'Subtítulos' },
  { variant: 'subtitle-h4', family: 'Sora', weight: 400, weightName: 'Regular', size: 18, lineHeight: 30, tracking: '0', group: 'Subtítulos' },
  { variant: 'body-large', family: 'DM Sans', weight: 500, weightName: 'Medium', size: 16, lineHeight: 24, tracking: '0', group: 'Corpo de texto' },
  { variant: 'body-medium', family: 'DM Sans', weight: 400, weightName: 'Regular', size: 16, lineHeight: 24, tracking: '0', group: 'Corpo de texto' },
  { variant: 'body-small', family: 'DM Sans', weight: 400, weightName: 'Regular', size: 14, lineHeight: 20, tracking: '0', group: 'Corpo de texto' },
  { variant: 'text-button', family: 'Sora', weight: 600, weightName: 'Semibold', size: 16, lineHeight: 20, tracking: '0', group: 'Controles e legendas' },
  { variant: 'text-caption', family: 'DM Sans', weight: 400, weightName: 'Regular', size: 12, lineHeight: 16, tracking: '0', group: 'Controles e legendas' },
]

const DEFAULT_ELEMENT: Record<TypographyVariant, ElementType> = {
  'title-h1': 'h1',
  'title-h2': 'h2',
  'title-h3': 'h3',
  'title-h4': 'h4',
  'subtitle-h1': 'p',
  'subtitle-h2': 'p',
  'subtitle-h3': 'p',
  'subtitle-h4': 'p',
  'body-large': 'p',
  'body-medium': 'p',
  'body-small': 'p',
  'text-button': 'span',
  'text-caption': 'span',
}

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant
  /** Elemento HTML renderizado (padrão semântico por variante). */
  as?: ElementType
  children?: ReactNode
}

/** Aplica um estilo da escala oficial. Ex.: <Typography variant="title-h2" as="h1">…</Typography> */
export default function Typography({ variant = 'body-medium', as, className, children, ...rest }: TypographyProps) {
  return createElement(as ?? DEFAULT_ELEMENT[variant], { className: cn(variant, className), ...rest }, children)
}
