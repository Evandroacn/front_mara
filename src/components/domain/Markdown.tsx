import { Fragment, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Bold, Code, Eye, Heading1, Heading2, ImagePlus, Italic, Link as LinkIcon, List, ListOrdered, PenLine } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

/* ================================================================== */
/* MarkdownRenderer — parser próprio que gera elementos React.         */
/* Nunca usa dangerouslySetInnerHTML; URLs passam por lista segura.    */
/* ================================================================== */

function safeUrl(raw: string, kind: 'link' | 'image'): string | null {
  const url = raw.trim()
  if (/^(https?:|mailto:)/i.test(url) || /^[/#]/.test(url)) return url
  if (kind === 'image' && (/^blob:/i.test(url) || /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(url))) return url
  return null
}

const INLINE =
  /(`[^`\n]+`)|(!\[[^\]\n]*\]\([^)\s]+\))|(\[[^\]\n]+\]\([^)\s]+\))|(\*\*[^*\n]+\*\*)|(__[^_\n]+__)|(\*[^*\s][^*\n]*\*)|(_[^_\s][^_\n]*_)/g

function renderInline(text: string, keyPrefix = 'i'): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  let i = 0
  INLINE.lastIndex = 0
  const regex = new RegExp(INLINE.source, 'g')

  while ((match = regex.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const token = match[0]
    const key = `${keyPrefix}-${i++}`

    if (match[1]) {
      nodes.push(
        <code key={key} className="rounded-[4px] bg-primary-100 px-1.5 py-0.5 font-mono text-[0.88em] text-primary-600">
          {token.slice(1, -1)}
        </code>,
      )
    } else if (match[2]) {
      const [, alt, src] = /!\[([^\]]*)\]\(([^)]+)\)/.exec(token)!
      const url = safeUrl(src, 'image')
      nodes.push(
        url ? (
          <span key={key} className="my-3 block">
            <img src={url} alt={alt} loading="lazy" className="block max-h-[420px] w-auto max-w-full rounded-[10px] border border-neutral-200" />
            {alt && <span className="mt-1.5 block text-caption text-neutral-600">{alt}</span>}
          </span>
        ) : (
          <span key={key}>{alt}</span>
        ),
      )
    } else if (match[3]) {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(token)!
      const url = safeUrl(href, 'link')
      const external = url ? /^https?:/i.test(url) : false
      nodes.push(
        url ? (
          <a
            key={key}
            href={url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="font-medium text-primary-500 underline decoration-primary-300 underline-offset-[3px] hover:text-primary-600 hover:decoration-primary-600"
          >
            {renderInline(label, key)}
          </a>
        ) : (
          <span key={key}>{label}</span>
        ),
      )
    } else if (match[4] || match[5]) {
      nodes.push(
        <strong key={key} className="font-bold text-neutral-800">
          {renderInline(token.slice(2, -2), key)}
        </strong>,
      )
    } else {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key)}
        </em>,
      )
    }
    last = match.index + token.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

type Block =
  | { type: 'h'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'p'; lines: string[] }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'code'; lang?: string; code: string }
  | { type: 'quote'; lines: string[] }
  | { type: 'hr' }

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (/^\s*```/.test(line)) {
      const lang = line.trim().slice(3).trim() || undefined
      const code: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++])
      i++
      blocks.push({ type: 'code', lang, code: code.join('\n') })
      continue
    }
    const heading = /^(#{1,4})\s+(.+)$/.exec(line)
    if (heading) {
      blocks.push({ type: 'h', level: heading[1].length as 1 | 2 | 3 | 4, text: heading[2].trim() })
      i++
      continue
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ type: 'hr' })
      i++
      continue
    }
    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line)
      const pattern = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/
      const items: string[] = []
      while (i < lines.length && pattern.test(lines[i])) items.push(lines[i++].replace(pattern, ''))
      blocks.push({ type: ordered ? 'ol' : 'ul', items })
      continue
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''))
      blocks.push({ type: 'quote', lines: quote })
      continue
    }
    if (!line.trim()) {
      i++
      continue
    }
    const paragraph: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*```|\s*[-*+]\s|\s*\d+[.)]\s|\s*>)/.test(lines[i])) {
      paragraph.push(lines[i++])
    }
    blocks.push({ type: 'p', lines: paragraph })
  }
  return blocks
}

const withBreaks = (lines: string[], key: string) =>
  lines.map((l, idx) => (
    <Fragment key={`${key}-${idx}`}>
      {idx > 0 && <br />}
      {renderInline(l, `${key}-${idx}`)}
    </Fragment>
  ))

export interface MarkdownRendererProps {
  source: string
  className?: string
  /** Texto exibido quando não há conteúdo. */
  emptyText?: string
}

export function MarkdownRenderer({ source, className, emptyText = 'Nada para visualizar ainda.' }: MarkdownRendererProps) {
  const blocks = parseMarkdown(source)
  if (!blocks.length) return <p className="body-small text-neutral-400 italic">{emptyText}</p>

  return (
    <div className={cn('flex flex-col gap-3 body-medium text-neutral-800', className)}>
      {blocks.map((block, index) => {
        const key = `b${index}`
        switch (block.type) {
          case 'h': {
            // h1 → title-h2 · h2 → title-h3 · h3 → title-h4 · h4 → subtitle-h3
            const styles = { 1: 'title-h2', 2: 'title-h3', 3: 'title-h4', 4: 'subtitle-h3 font-semibold' } as const
            const Tag = (['h2', 'h3', 'h4', 'h5'] as const)[block.level - 1]
            return (
              <Tag key={key} className={cn(styles[block.level], 'mt-2 text-primary-600 first:mt-0')}>
                {renderInline(block.text, key)}
              </Tag>
            )
          }
          case 'p':
            return <p key={key}>{withBreaks(block.lines, key)}</p>
          case 'ul':
            return (
              <ul key={key} className="flex list-disc flex-col gap-1 pl-6 marker:text-secondary-600">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={key} className="flex list-decimal flex-col gap-1 pl-6 marker:font-medium marker:text-primary-500">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ol>
            )
          case 'code':
            return (
              <pre key={key} className="overflow-x-auto rounded-[10px] bg-primary-800 p-4 font-mono text-[13px] leading-[20px] text-primary-100">
                <code>{block.code}</code>
              </pre>
            )
          case 'quote':
            return (
              <blockquote key={key} className="border-l-4 border-secondary-500 bg-secondary-300/20 py-2 pr-3 pl-4 text-neutral-600 italic">
                {withBreaks(block.lines, key)}
              </blockquote>
            )
          case 'hr':
            return <hr key={key} className="my-2 border-neutral-200" />
        }
      })}
    </div>
  )
}

/* ================================================================== */
/* MarkdownEditor                                                      */
/* ================================================================== */

export interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  label?: string
  required?: boolean
  placeholder?: string
  helperText?: string
  error?: string
  minRows?: number
  className?: string
}

type Tool = { id: string; label: string; shortcut?: string; icon: typeof Bold; run: () => void }

export function MarkdownEditor({
  value,
  onChange,
  label,
  required,
  placeholder = 'Escreva usando Markdown…',
  helperText = 'Suporta títulos, negrito, itálico, listas, links, código e imagens.',
  error,
  minRows = 10,
  className,
}: MarkdownEditorProps) {
  const id = useId()
  const ref = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<'write' | 'preview'>('write')

  /** Aplica a edição e restaura a seleção na próxima renderização. */
  const apply = (next: string, selStart: number, selEnd: number) => {
    onChange(next)
    requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      el.focus()
      el.setSelectionRange(selStart, selEnd)
    })
  }

  const wrap = (before: string, after: string, placeholderText: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const selected = value.slice(s, e) || placeholderText
    const next = value.slice(0, s) + before + selected + after + value.slice(e)
    apply(next, s + before.length, s + before.length + selected.length)
  }

  const prefixLines = (prefix: (index: number) => string) => {
    const el = ref.current
    if (!el) return
    const start = value.lastIndexOf('\n', el.selectionStart - 1) + 1
    const endBreak = value.indexOf('\n', el.selectionEnd)
    const end = endBreak === -1 ? value.length : endBreak
    const block = value.slice(start, end)
    const updated = block
      .split('\n')
      .map((line, index) => prefix(index) + line.replace(/^(#{1,4}\s|[-*+]\s|\d+[.)]\s)/, ''))
      .join('\n')
    const next = value.slice(0, start) + updated + value.slice(end)
    apply(next, start, start + updated.length)
  }

  const insertAtCursor = (text: string) => {
    const el = ref.current
    const s = el?.selectionStart ?? value.length
    const e = el?.selectionEnd ?? value.length
    const needsBreak = s > 0 && value[s - 1] !== '\n'
    const insert = (needsBreak ? '\n' : '') + text + '\n'
    apply(value.slice(0, s) + insert + value.slice(e), s + insert.length, s + insert.length)
  }

  const insertLink = () => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const label = value.slice(s, e) || 'texto do link'
    const urlText = 'https://'
    const snippet = `[${label}](${urlText})`
    const next = value.slice(0, s) + snippet + value.slice(e)
    const urlStart = s + label.length + 3
    apply(next, urlStart, urlStart + urlText.length)
  }

  const insertCode = () => {
    const el = ref.current
    if (!el) return
    const selected = value.slice(el.selectionStart, el.selectionEnd)
    if (selected.includes('\n')) wrap('```\n', '\n```', '')
    else wrap('`', '`', 'código')
  }

  const tools: Tool[] = [
    { id: 'h1', label: 'Título 1', icon: Heading1, run: () => prefixLines(() => '# ') },
    { id: 'h2', label: 'Título 2', icon: Heading2, run: () => prefixLines(() => '## ') },
    { id: 'bold', label: 'Negrito', shortcut: 'Ctrl+B', icon: Bold, run: () => wrap('**', '**', 'texto em negrito') },
    { id: 'italic', label: 'Itálico', shortcut: 'Ctrl+I', icon: Italic, run: () => wrap('_', '_', 'texto em itálico') },
    { id: 'ul', label: 'Lista', icon: List, run: () => prefixLines(() => '- ') },
    { id: 'ol', label: 'Lista numerada', icon: ListOrdered, run: () => prefixLines((i) => `${i + 1}. `) },
    { id: 'link', label: 'Link', shortcut: 'Ctrl+K', icon: LinkIcon, run: insertLink },
    { id: 'code', label: 'Código', icon: Code, run: insertCode },
    { id: 'image', label: 'Inserir imagem', icon: ImagePlus, run: () => fileRef.current?.click() },
  ]

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(event.ctrlKey || event.metaKey)) return
    const map: Record<string, string> = { b: 'bold', i: 'italic', k: 'link' }
    const tool = tools.find((t) => t.id === map[event.key.toLowerCase()])
    if (tool) {
      event.preventDefault()
      tool.run()
    }
  }

  const tabButton = (key: 'write' | 'preview', text: string, Icon: typeof Eye) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === key}
      onClick={() => setTab(key)}
      className={cn(
        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 body-small font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-300',
        tab === key ? 'bg-white text-primary-600 shadow-medium' : 'text-neutral-600 hover:text-primary-600',
      )}
    >
      <Icon strokeWidth={ICON_STROKE} className="size-4" />
      {text}
    </button>
  )

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="body-small font-medium text-neutral-800">
          {label}
          {required && <span className="ml-0.5 text-danger-500">*</span>}
        </label>
      )}
      <div
        className={cn(
          'overflow-hidden rounded-[12px] border bg-white transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_3px_rgb(145_158_197/0.35)]',
          error ? 'border-danger-500' : 'border-neutral-300 focus-within:border-primary-600',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-100 px-2 py-1.5">
          <div role="toolbar" aria-label="Formatação" className="flex flex-wrap items-center gap-0.5">
            {tools.map((tool, index) => (
              <Fragment key={tool.id}>
                {(index === 2 || index === 4 || index === 6) && <span aria-hidden className="mx-1 h-5 w-px bg-neutral-300" />}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={tool.run}
                  disabled={tab === 'preview'}
                  aria-label={tool.label}
                  title={tool.shortcut ? `${tool.label} (${tool.shortcut})` : tool.label}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-neutral-600 transition-colors outline-none hover:bg-primary-600/10 hover:text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  <tool.icon strokeWidth={ICON_STROKE} className="size-[18px]" />
                </button>
              </Fragment>
            ))}
          </div>
          <div role="tablist" aria-label="Modo do editor" className="flex rounded-[10px] bg-primary-100 p-0.5">
            {tabButton('write', 'Escrever', PenLine)}
            {tabButton('preview', 'Prévia rápida', Eye)}
          </div>
        </div>

        {tab === 'write' ? (
          <textarea
            ref={ref}
            id={id}
            value={value}
            rows={minRows}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-invalid={error ? true : undefined}
            className="block w-full resize-y bg-white px-4 py-3 body-medium text-neutral-800 outline-none placeholder:text-neutral-400"
          />
        ) : (
          <div className="max-h-[480px] min-h-[220px] overflow-y-auto px-5 py-4">
            <MarkdownRenderer source={value} />
          </div>
        )}
      </div>
      <p className={cn('px-1 text-caption', error ? 'text-danger-500' : 'text-neutral-600')}>{error ?? helperText}</p>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) insertAtCursor(`![${file.name.replace(/\.[^.]+$/, '')}](${URL.createObjectURL(file)})`)
          e.target.value = ''
        }}
      />
    </div>
  )
}
