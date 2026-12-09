import { useId, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { DEFAULT_FAQ, type FaqItem } from '@/content/faq'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface FaqAccordionProps {
  items?: FaqItem[]
  /** Índice aberto inicialmente (padrão: 0). Use `null` para iniciar tudo fechado. */
  defaultOpen?: number | null
  /** Permite vários itens abertos ao mesmo tempo. */
  allowMultiple?: boolean
  className?: string
}

export default function FaqAccordion({ items = DEFAULT_FAQ, defaultOpen = 0, allowMultiple = false, className }: FaqAccordionProps) {
  const baseId = useId()
  const [open, setOpen] = useState<number[]>(defaultOpen === null ? [] : [defaultOpen])

  const toggle = (index: number) =>
    setOpen((current) =>
      current.includes(index) ? current.filter((i) => i !== index) : allowMultiple ? [...current, index] : [index],
    )

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-[16px]', className)}>
      {items.map((item, index) => {
        const isOpen = open.includes(index)
        const headerId = `${baseId}-h${index}`
        const panelId = `${baseId}-p${index}`
        return (
          <div
            key={item.question}
            className={cn(
              'border-b border-divider/25 transition-colors duration-300 last:border-b-0',
              isOpen ? 'bg-primary-200' : 'bg-primary-100 hover:bg-[#dfe3ee]',
            )}
          >
            <h3 className="m-0">
              <button
                id={headerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="group flex w-full cursor-pointer items-center gap-4 px-5 pt-6 pb-6 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-primary-300 sm:gap-8 sm:px-10 sm:pt-10 sm:pb-10 lg:gap-[52px] lg:px-[60px] lg:pt-[52px] lg:pb-[52px]"
                style={{ paddingBottom: isOpen ? 0 : undefined }}
              >
                <span className="title-h4 w-10 shrink-0 text-primary-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="subtitle-h3 min-w-0 flex-1 text-black">
                  {item.question}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-[12px] border-[1.5px] border-solid border-primary-600 transition-[background-color,color,rotate] duration-300 sm:size-14',
                    isOpen ? 'bg-primary-600 text-white' : 'bg-transparent text-primary-600 group-hover:bg-primary-600/10',
                  )}
                >
                  {isOpen ? <X strokeWidth={ICON_STROKE} className="size-5" /> : <Plus strokeWidth={ICON_STROKE} className="size-5" />}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out', isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
            >
              <div className="overflow-hidden">
                <p className="body-medium pr-5 pb-6 pl-[76px] text-ink-strong sm:pr-24 sm:pb-10 sm:pl-[112px] lg:pr-[136px] lg:pb-[52px] lg:pl-[152px]">
                  <span className="block pt-3 sm:pt-4">{item.answer}</span>
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
