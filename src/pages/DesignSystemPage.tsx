import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Clock,
  Download,
  Lock,
  Mail,
  MoreVertical,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react'
import {
  AlertBanner,
  Avatar,
  AvatarUpload,
  Badge,
  Button,
  FilterChip,
  IconButton,
  MultiSelectInput,
  PasswordInput,
  SearchBar,
  SelectInput,
  StatusDot,
  Tag,
  TextInput,
  Textarea,
  useToast,
  TYPOGRAPHY_SCALE,
  Typography,
  type ButtonVariant,
  type StatusTone,
} from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { activitiesService, catalogOptions } from '@/services'
import { ICON_STROKE } from '@/lib/icons'
import { cn } from '@/lib/cn'
import { Panel, Section, StateCell, StateGrid } from './design-system/Showcase'
import { LayoutSection, OverlaysSection, TabsSection } from './design-system/Stage2Sections'
import { DomainSection } from './design-system/Stage3Sections'

const NAV = [
  { id: 'typography', label: 'Tipografia' },
  { id: 'tokens', label: 'Cores' },
  { id: 'button', label: 'Button' },
  { id: 'icon-button', label: 'IconButton' },
  { id: 'inputs', label: 'Campos de texto' },
  { id: 'selects', label: 'Select & MultiSelect' },
  { id: 'search', label: 'SearchBar' },
  { id: 'chips', label: 'FilterChip' },
  { id: 'tags', label: 'Tag, Badge & StatusDot' },
  { id: 'avatar', label: 'Avatar & Upload' },
  { id: 'feedback', label: 'Toast & AlertBanner' },
  { id: 'layout', label: 'Layout & navegação' },
  { id: 'tabs', label: 'Status & Step tabs' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'domain', label: 'Componentes de Domínio' },
]

const icon = (Icon: typeof Bell) => <Icon strokeWidth={ICON_STROKE} />

export default function DesignSystemPage() {
  const { session, user } = useAuth()
  const [activeSection, setActiveSection] = useState(NAV[0].id)

  // Destaca a seção visível na navegação.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveSection(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const sessionLabel = session === 'admin' ? 'Orientadora' : session === 'bolsista' ? 'Bolsista' : 'Visitante'

  return (
    <div className="min-h-dvh bg-surface">
      {/* Cabeçalho */}
      <header className="relative overflow-hidden bg-primary-600 text-neutral-100">
        <div aria-hidden className="absolute -top-24 -right-24 size-80 rounded-full bg-primary-500/60" />
        <div aria-hidden className="absolute right-40 -bottom-16 size-40 rounded-full border-[18px] border-secondary-500/80" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 sm:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-secondary-500 px-3 py-1 text-caption font-semibold text-on-secondary">Etapas 1–3</span>
            <span className="font-caption text-[13px] text-primary-300">Projeto de Extensão UFC · Instituto UFC Virtual</span>
          </div>
          <div className="max-w-3xl">
            <h1 className="title-h1">
              Design System
            </h1>
            <p className="mt-3 subtitle-h4 text-primary-100/90">
              Catálogo de Recursos — Pensamento Computacional e Mídias Digitais nas Escolas. Componentes primitivos com todos os estados para teste
              de interação.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5">
              <Avatar name={user?.name} size="sm" />
              <span className="font-body text-[14px]">
                Sessão: <strong className="font-body-medium font-medium">{sessionLabel}</strong>
                {user && <span className="hidden text-primary-300 sm:inline"> · {user.name}</span>}
              </span>
            </div>
            <Link to="/catalogo" className="font-body-medium text-[14px] font-medium text-secondary-300 underline-offset-4 hover:underline">
              Ver rotas mapeadas →
            </Link>
          </div>
        </div>
      </header>

      {/* Navegação mobile */}
      <nav aria-label="Seções" className="sticky top-0 z-20 border-b border-neutral-200 bg-surface/95 backdrop-blur lg:hidden">
        <div className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none]">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 font-body-medium text-[13px] font-medium whitespace-nowrap transition-colors',
                activeSection === item.id ? 'border-primary-600 bg-primary-600 text-neutral-100' : 'border-neutral-300 text-neutral-600',
              )}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:py-14">
        {/* Navegação desktop */}
        <nav aria-label="Seções" className="hidden lg:block">
          <ol className="sticky top-8 flex flex-col gap-0.5">
            {NAV.map((item, i) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={cn(
                    'flex items-center gap-3 rounded-[10px] px-3 py-2 font-body text-[14px] transition-colors',
                    activeSection === item.id ? 'bg-primary-100 font-body-medium font-medium text-primary-600' : 'text-neutral-600 hover:text-primary-600',
                  )}
                >
                  <span className={cn('font-caption text-[11px]', activeSection === item.id ? 'text-secondary-600' : 'text-neutral-400')}>
                    {String(i).padStart(2, '0')}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="flex min-w-0 flex-col gap-10">
          <TypographySection />
          <TokensSection />
          <ButtonSection />
          <IconButtonSection />
          <InputsSection />
          <SelectsSection />
          <SearchSection />
          <ChipsSection />
          <TagsSection />
          <AvatarSection />
          <FeedbackSection />
          <LayoutSection />
          <TabsSection />
          <OverlaysSection />
          <DomainSection />
          <p className="pb-16 font-caption text-[12px] text-neutral-400">
            Ícones: lucide-react · strokeWidth {ICON_STROKE}. Dados mockados em <code>src/services/</code>.
          </p>
        </main>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

const TYPO_SAMPLE = 'Pensamento computacional nas escolas públicas do Ceará'

function TypographySection() {
  const groups = Array.from(new Set(TYPOGRAPHY_SCALE.map((t) => t.group)))
  return (
    <Section
      id="typography"
      index="Aa"
      title="Tipografia"
      description="Sora para títulos, subtítulos e botões; DM Sans para textos, campos, labels e legendas. Use as classes utilitárias (ex.: title-h2) ou o componente <Typography variant>."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { name: 'Sora', role: 'Display · títulos, subtítulos e botões', className: 'font-display' },
          { name: 'DM Sans', role: 'Corpo · textos, inputs, labels e legendas', className: 'font-body' },
        ].map((f) => (
          <div key={f.name} className="flex items-end justify-between gap-4 rounded-[16px] bg-primary-600 p-6 text-neutral-100">
            <div>
              <p className="text-caption text-primary-300">{f.role}</p>
              <p className={cn(f.className, 'mt-1 text-[32px] leading-[40px] font-semibold')}>{f.name}</p>
              <p className="mt-1 text-caption text-primary-300">400 · 500 · 600 · 700</p>
            </div>
            <span aria-hidden className={cn(f.className, 'text-[72px] leading-none font-bold text-secondary-500')}>
              Aa
            </span>
          </div>
        ))}
      </div>
      {groups.map((group) => (
        <Panel key={group} title={group}>
          <div className="flex flex-col divide-y divide-neutral-200">
            {TYPOGRAPHY_SCALE.filter((t) => t.group === group).map((t) => (
              <div key={t.variant} className="grid gap-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[220px_minmax(0,1fr)] md:items-baseline md:gap-6">
                <div className="flex flex-col gap-0.5">
                  <code className="w-fit rounded-[6px] bg-primary-100 px-1.5 py-0.5 text-caption font-semibold text-primary-600">{t.variant}</code>
                  <span className="text-caption text-neutral-600">
                    {t.family} · {t.weightName} ({t.weight}) · {t.size}/{t.lineHeight}px
                    {t.tracking !== '0' && ` · ${t.tracking}`}
                  </span>
                  {t.mobile && (
                    <span className="text-caption text-secondary-600">
                      Mobile: {t.mobile.size}/{t.mobile.lineHeight}px
                    </span>
                  )}
                </div>
                <Typography variant={t.variant} as="p" className="min-w-0 text-primary-800">
                  {TYPO_SAMPLE}
                </Typography>
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </Section>
  )
}

const SWATCHES: { group: string; items: { name: string; hex: string; className: string; dark?: boolean }[] }[] = [
  {
    group: 'Primary · Azul-Marinho',
    items: [
      { name: 'Primary/600', hex: '#182A61', className: 'bg-primary-600', dark: true },
      { name: 'Primary/500', hex: '#384F95', className: 'bg-primary-500', dark: true },
      { name: 'Primary/300', hex: '#919EC5', className: 'bg-primary-300' },
      { name: 'Primary/100', hex: '#E8EBF3', className: 'bg-primary-100' },
    ],
  },
  {
    group: 'Secundary · Amarelo Mostarda',
    items: [
      { name: 'Secundary/600', hex: '#987B25', className: 'bg-secondary-600', dark: true },
      { name: 'Secundary/500', hex: '#D8AF35', className: 'bg-secondary-500' },
      { name: 'Secundary/300', hex: '#ECD79A', className: 'bg-secondary-300' },
    ],
  },
  {
    group: 'Neutral',
    items: [
      { name: 'Neutral/800', hex: '#24262A', className: 'bg-neutral-800', dark: true },
      { name: 'Neutral/600', hex: '#535862', className: 'bg-neutral-600', dark: true },
      { name: 'Neutral/400', hex: '#9FA4AE', className: 'bg-neutral-400' },
      { name: 'Neutral/300', hex: '#BBBEC6', className: 'bg-neutral-300' },
      { name: 'Neutral/100', hex: '#F1F2F3', className: 'bg-neutral-100' },
      { name: 'Surface', hex: '#FBFBF8', className: 'bg-surface' },
    ],
  },
  {
    group: 'Status',
    items: [
      { name: 'Publicada / Aceito', hex: '#508521', className: 'bg-success-500', dark: true },
      { name: 'Em revisão / Pendente', hex: '#D8AF35', className: 'bg-warning-500' },
      { name: 'Devolvida / Erro', hex: '#852221', className: 'bg-danger-600', dark: true },
      { name: 'Criada / Info', hex: '#3366CC', className: 'bg-info-500', dark: true },
      { name: 'Arquivada / Expirado', hex: '#535862', className: 'bg-neutral-600', dark: true },
    ],
  },
]

function TokensSection() {
  return (
    <Section id="tokens" index="00" title="Cores" description="Cores e raios extraídos dos styles do Figma. Grid de espaçamento em múltiplos de 4px/8px.">
      <Panel title="Cores">
        <div className="flex flex-col gap-6">
          {SWATCHES.map((group) => (
            <div key={group.group}>
              <p className="mb-2.5 font-body-medium text-[13px] font-medium text-neutral-600">{group.group}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                {group.items.map((s) => (
                  <div key={s.name} className="overflow-hidden rounded-[12px] border border-neutral-200">
                    <div className={cn('flex h-16 items-end p-2.5', s.className)}>
                      <span className={cn('font-caption text-[11px]', s.dark ? 'text-white/80' : 'text-neutral-800/70')}>{s.hex}</span>
                    </div>
                    <p className="truncate bg-white px-2.5 py-2 font-body text-[12px] text-neutral-800">{s.name}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const BUTTON_VARIANTS: { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'outline', label: 'Outline' },
  { variant: 'ghost', label: 'Ghost' },
  { variant: 'destructive', label: 'Destructive' },
]

function ButtonSection() {
  const toast = useToast()
  const [saving, setSaving] = useState(false)
  const [count, setCount] = useState(0)

  const handleSave = async () => {
    setSaving(true)
    try {
      const { total } = await activitiesService.listPublic()
      toast.success('Rascunho salvo', `Simulação concluída · ${total} atividades publicadas no catálogo.`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Section id="button" index="01" title="Button" description="Cinco variantes, três tamanhos, ícones à esquerda/direita e estados de hover, clique, foco, desabilitado e carregamento.">
      <Panel title="Variantes × estados" hint="Hover e Active forçados para visualização — passe o mouse e clique na coluna Default">
        <div className="overflow-x-auto">
          <div className="grid min-w-[720px] grid-cols-[110px_repeat(5,minmax(0,1fr))] items-center gap-x-4 gap-y-5">
            <span />
            {['Default', 'Hover', 'Active', 'Disabled', 'Loading'].map((s) => (
              <span key={s} className="font-caption text-[11px] tracking-[0.6px] text-neutral-400 uppercase">
                {s}
              </span>
            ))}
            {BUTTON_VARIANTS.map(({ variant, label }) => (
              <Row key={variant} label={label}>
                <Button variant={variant} leftIcon={icon(Clock)} onClick={() => setCount((c) => c + 1)}>
                  Button
                </Button>
                <Button variant={variant} leftIcon={icon(Clock)} data-force="hover">
                  Button
                </Button>
                <Button variant={variant} leftIcon={icon(Clock)} data-force="active">
                  Button
                </Button>
                <Button variant={variant} leftIcon={icon(Clock)} disabled>
                  Button
                </Button>
                <Button variant={variant} isLoading>
                  Button
                </Button>
              </Row>
            ))}
          </div>
        </div>
        <p className="mt-5 font-caption text-[12px] text-neutral-600">Cliques registrados na coluna Default: {count}</p>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Tamanhos">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" leftIcon={icon(Plus)}>
              Pequeno
            </Button>
            <Button size="md" leftIcon={icon(Plus)}>
              Médio
            </Button>
            <Button size="lg" leftIcon={icon(Plus)}>
              Grande
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary">
              Pequeno
            </Button>
            <Button size="md" variant="secondary">
              Médio
            </Button>
            <Button size="lg" variant="secondary">
              Grande
            </Button>
          </div>
        </Panel>
        <Panel title="Em contexto" hint="Clique em Salvar para ver o loading real">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button variant="ghost">Cancelar</Button>
              <Button variant="outline" onClick={handleSave} isLoading={saving} loadingText="Salvando…">
                Salvar rascunho
              </Button>
              <Button variant="secondary" rightIcon={icon(Send)}>
                Enviar para revisão
              </Button>
            </div>
            <Button size="lg" fullWidth rightIcon={icon(ArrowRight)}>
              Entrar (fullWidth)
            </Button>
            <Button variant="destructive" leftIcon={icon(Trash2)} className="self-start">
              Excluir atividade
            </Button>
          </div>
        </Panel>
      </div>
    </Section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="font-body-medium text-[13px] font-medium text-neutral-600">{label}</span>
      {Array.isArray(children) ? children.map((c, i) => <div key={i}>{c}</div>) : children}
    </>
  )
}

/* ------------------------------------------------------------------ */

function IconButtonSection() {
  const [unread, setUnread] = useState(3)
  const [filtersOpen, setFiltersOpen] = useState(false)

  return (
    <Section id="icon-button" index="02" title="IconButton" description="Botões apenas com ícone. Rótulo acessível obrigatório (aria-label + tooltip nativo). Suporta contador ou bolinha de não lidas.">
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Outline" hint="Voltar · Notificações · Histórico · Filtros">
          <StateGrid className="lg:grid-cols-4">
            <StateCell label="Default">
              <IconButton label="Voltar" icon={icon(ArrowLeft)} size="lg" />
            </StateCell>
            <StateCell label="Hover">
              <IconButton label="Histórico" icon={icon(Clock)} size="lg" data-force="hover" />
            </StateCell>
            <StateCell label="Active">
              <IconButton label="Histórico" icon={icon(Clock)} size="lg" data-force="active" />
            </StateCell>
            <StateCell label="Disabled">
              <IconButton label="Histórico" icon={icon(Clock)} size="lg" disabled />
            </StateCell>
            <StateCell label={`Contador (${unread})`}>
              <IconButton
                label="Notificações"
                icon={icon(Bell)}
                badgeCount={unread}
                onClick={() => setUnread((n) => (n > 0 ? n - 1 : 5))}
              />
            </StateCell>
            <StateCell label="Bolinha">
              <IconButton label="Notificações" icon={icon(Bell)} hasUnreadDot />
            </StateCell>
            <StateCell label={filtersOpen ? 'Filtros abertos' : 'Expandir filtros'}>
              <IconButton
                label={filtersOpen ? 'Recolher filtros' : 'Expandir filtros'}
                icon={icon(SlidersHorizontal)}
                aria-expanded={filtersOpen}
                data-force={filtersOpen ? 'active' : undefined}
                onClick={() => setFiltersOpen((o) => !o)}
              />
            </StateCell>
            <StateCell label="Small">
              <IconButton label="Voltar" icon={icon(ArrowLeft)} size="sm" />
            </StateCell>
          </StateGrid>
        </Panel>
        <Panel title="Ghost" hint="Menus de card · Excluir · Fechar · Ações de tabela">
          <StateGrid className="lg:grid-cols-4">
            <StateCell label="Menu">
              <IconButton variant="ghost" label="Mais opções" icon={icon(MoreVertical)} />
            </StateCell>
            <StateCell label="Hover">
              <IconButton variant="ghost" label="Excluir" icon={icon(Trash2)} data-force="hover" />
            </StateCell>
            <StateCell label="Fechar">
              <IconButton variant="ghost" label="Fechar" icon={icon(X)} />
            </StateCell>
            <StateCell label="Disabled">
              <IconButton variant="ghost" label="Excluir" icon={icon(Trash2)} disabled />
            </StateCell>
            <StateCell label="Tabela de convites" className="col-span-2 lg:col-span-4">
              <div className="flex items-center gap-1 rounded-[12px] border border-neutral-200 px-3 py-1.5">
                <span className="mr-auto pr-4 font-body text-[14px] text-neutral-800">lucas.ferreira@alu.ufc.br</span>
                <IconButton variant="ghost" size="sm" label="Reenviar convite" icon={icon(RotateCcw)} />
                <IconButton variant="ghost" size="sm" label="Cancelar convite" icon={icon(XCircle)} />
                <IconButton variant="ghost" size="sm" label="Editar" icon={icon(Pencil)} />
              </div>
            </StateCell>
          </StateGrid>
        </Panel>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

function InputsSection() {
  const [code, setCode] = useState('')
  const [codeTouched, setCodeTouched] = useState(false)
  const [password, setPassword] = useState('')
  const codeError = codeTouched && !/^\d{6}$/.test(code) ? 'Informe exatamente 6 dígitos numéricos' : undefined
  const passwordError = password && password.length < 6 ? 'A senha deve ter ao menos 6 caracteres' : undefined

  return (
    <Section
      id="inputs"
      index="03"
      title="TextInput, PasswordInput & Textarea"
      description="Fundo azulado suave, borda inferior, label acima com asterisco de obrigatório e texto de apoio. A borda engrossa no foco."
    >
      <Panel title="TextInput · estados">
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2 xl:grid-cols-3">
          <TextInput label="Nome" required placeholder="Nome" helperText="Campo obrigatório" />
          <TextInput label="Título da atividade" defaultValue="Caça ao Tesouro dos Algoritmos" helperText="Clique para ver o foco" />
          <TextInput label="E-mail institucional" leftIcon={icon(Mail)} placeholder="nome@alu.ufc.br" type="email" />
          <TextInput label="E-mail" required defaultValue="ulisses.silva@" error="Informe um e-mail válido" />
          <TextInput label="Disciplina" placeholder="Indisponível" disabled helperText="Campo desabilitado" />
          <TextInput label="E-mail do convite" readOnly value="lucas.ferreira@alu.ufc.br" helperText="Definido pelo convite — não pode ser alterado" />
        </div>
      </Panel>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Validação interativa" hint="Saia do campo para validar">
          <div className="flex flex-col gap-7">
            <TextInput
              label="Código de verificação"
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              onBlur={() => setCodeTouched(true)}
              helperText="6 dígitos numéricos"
              error={codeError}
            />
            <PasswordInput
              label="Senha"
              required
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Mínimo de 6 caracteres"
              error={passwordError}
            />
          </div>
        </Panel>
        <Panel title="PasswordInput · estados" hint="Eye / EyeOff alterna a visibilidade">
          <div className="flex flex-col gap-7">
            <PasswordInput label="Senha atual" showLockIcon defaultValue="ufc2025" />
            <PasswordInput label="Nova senha" defaultValue="123" error="Senha muito curta" />
            <PasswordInput label="Confirmar senha" disabled placeholder="Desabilitado" />
          </div>
        </Panel>
      </div>
      <Panel title="Textarea">
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
          <Textarea label="Descrição" required maxLength={280} placeholder="Descreva a atividade…" helperText="Resumo exibido no card do catálogo" />
          <Textarea label="Comentários da revisão" rows={4} error="Descreva os ajustes solicitados" />
          <Textarea label="Observações" disabled rows={3} placeholder="Desabilitado" />
          <Textarea label="Nota da orientadora" readOnly rows={3} value="Incluir referências das notícias utilizadas e ajustar a duração estimada." />
        </div>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const LEVEL_OPTIONS = catalogOptions.schoolLevels.map((l) => ({ value: l, label: l }))
const SUBJECT_OPTIONS = catalogOptions.subjects.map((s) => ({ value: s, label: s }))
const BNCC_OPTIONS = catalogOptions.bnccCodes.map((c) => ({ value: c, label: c }))
const CONTENT_OPTIONS = catalogOptions.relatedContents.map((c) => ({ value: c, label: c }))

function SelectsSection() {
  const [level, setLevel] = useState<string | null>(null)
  const [subject, setSubject] = useState<string | null>('Matemática')
  const [bncc, setBncc] = useState<string[]>(['EF06MA04', 'EF69AR35'])
  const [contents, setContents] = useState<string[]>(['Algoritmos'])

  return (
    <Section
      id="selects"
      index="04"
      title="SelectInput & MultiSelectInput"
      description="Navegação por teclado (↑ ↓ Home End Enter Esc e digitação para buscar). No MultiSelect, os itens viram chips azul-marinho removíveis."
    >
      <Panel title="SelectInput">
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2 xl:grid-cols-4">
          <SelectInput label="Etapa de ensino" required options={LEVEL_OPTIONS} value={level} onChange={setLevel} helperText="Campo obrigatório" />
          <SelectInput label="Disciplina" options={SUBJECT_OPTIONS} value={subject} onChange={setSubject} />
          <SelectInput label="Tipo" options={[{ value: 'd', label: 'Desplugada' }]} value={null} error="Selecione um tipo" />
          <SelectInput label="Papel" options={[{ value: 'b', label: 'Bolsista' }]} value="b" disabled />
        </div>
      </Panel>
      <Panel title="MultiSelectInput" hint="Backspace remove o último chip">
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-2">
          <MultiSelectInput
            label="Códigos da BNCC"
            required
            options={BNCC_OPTIONS}
            value={bncc}
            onChange={setBncc}
            placeholder="Busque por código"
            error={bncc.length === 0 ? 'Selecione ao menos um código' : undefined}
          />
          <MultiSelectInput label="Conteúdos relacionados" options={CONTENT_OPTIONS} value={contents} onChange={setContents} maxSelected={4} />
          <MultiSelectInput label="Disciplinas" options={SUBJECT_OPTIONS} value={['Arte']} onChange={() => {}} disabled />
        </div>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

function SearchSection() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [results, setResults] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  const search = async (value: string) => {
    setSubmitted(value)
    setLoading(true)
    const { total } = await activitiesService.listPublic({ search: value })
    setResults(total)
    setLoading(false)
  }

  return (
    <Section id="search" index="05" title="SearchBar" description="Campo arredondado com lupa. O botão X aparece automaticamente quando há texto e limpa com 1 clique (ou Esc).">
      <Panel title="Interativo" hint="Pressione Enter para buscar nas atividades mockadas">
        <div className="flex flex-col gap-4">
          <SearchBar value={query} onChange={setQuery} onSearch={search} placeholder="Pesquise por atividade, conteúdo ou código BNCC..." className="max-w-xl" />
          <p className="font-caption text-[13px] text-neutral-600" aria-live="polite">
            {loading
              ? 'Buscando…'
              : submitted === null
                ? 'Experimente: "binário", "algoritmos" ou "EF06MA04".'
                : `${results} atividade(s) publicada(s) para "${submitted || 'todas'}".`}
          </p>
        </div>
      </Panel>
      <Panel title="Estados">
        <StateGrid className="sm:grid-cols-1 lg:grid-cols-3">
          <StateCell label="Default" className="w-full">
            <SearchBar />
          </StateCell>
          <StateCell label="Com texto" className="w-full">
            <SearchBar defaultValue="Pixel art" />
          </StateCell>
          <StateCell label="Disabled" className="w-full">
            <SearchBar disabled />
          </StateCell>
        </StateGrid>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const CHIP_GROUPS = [
  { label: 'Tipo', items: ['Desplugada', 'Plugada'] },
  { label: 'Etapa', items: ['Educação Infantil', 'Anos Iniciais', 'Anos Finais', 'Ensino Médio'] },
  { label: 'Disciplina', items: ['Matemática', 'Ciências', 'Língua Portuguesa', 'Arte'] },
]

function ChipsSection() {
  const [active, setActive] = useState<string[]>(['Desplugada', 'Anos Finais'])
  const toggle = (item: string) => setActive((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]))

  return (
    <Section id="chips" index="06" title="FilterChip" description="Inativo com borda fina; ativo preenchido em amarelo mostarda com ícone Check. Alterna ao clicar com transição suave.">
      <Panel title="Filtros do catálogo" hint={`${active.length} filtro(s) ativo(s)`}>
        <div className="flex flex-col gap-5">
          {CHIP_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
              <span className="w-20 shrink-0 font-body-medium text-[13px] font-medium text-neutral-600">{group.label}</span>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <FilterChip key={item} label={item} selected={active.includes(item)} onToggle={() => toggle(item)} />
                ))}
              </div>
            </div>
          ))}
          <div className="flex justify-end border-t border-neutral-200 pt-4">
            <Button variant="ghost" size="sm" leftIcon={icon(X)} disabled={!active.length} onClick={() => setActive([])}>
              Limpar filtros
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title="Estados">
        <StateGrid className="lg:grid-cols-5">
          <StateCell label="Inativo">
            <FilterChip label="Plugada" />
          </StateCell>
          <StateCell label="Inativo · hover">
            <FilterChip label="Plugada" data-force="hover" />
          </StateCell>
          <StateCell label="Ativo">
            <FilterChip label="Desplugada" selected />
          </StateCell>
          <StateCell label="Ativo · hover">
            <FilterChip label="Desplugada" selected data-force="hover" />
          </StateCell>
          <StateCell label="Disabled">
            <FilterChip label="Plugada" disabled />
          </StateCell>
        </StateGrid>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const DOTS: { tone: StatusTone; label: string }[] = [
  { tone: 'success', label: 'Publicada / Aceito' },
  { tone: 'warning', label: 'Em revisão / Pendente' },
  { tone: 'danger', label: 'Devolvida / Erro' },
  { tone: 'info', label: 'Criada / Info' },
  { tone: 'muted', label: 'Arquivada / Expirado' },
]

function TagsSection() {
  return (
    <Section id="tags" index="07" title="Tag, Badge & StatusDot" description="Tags para metadados dos cards, badges para papéis e status, e indicadores circulares para notificações e tabelas.">
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Tag" hint="Usada nos cards de atividade">
          <div className="flex flex-wrap gap-2">
            <Tag>Desplugada</Tag>
            <Tag>Matemática</Tag>
            <Tag>Anos Finais</Tag>
            <Tag tone="subtle">EF06MA04</Tag>
            <Tag tone="subtle" icon={icon(Clock)}>
              50 min
            </Tag>
          </div>
        </Panel>
        <Panel title="Badge · papéis">
          <div className="flex flex-wrap gap-2">
            <Badge variant="orientadora" />
            <Badge variant="bolsista" />
            <Badge variant="ex-bolsista" />
          </div>
        </Panel>
      </div>
      <Panel title="Badge · status">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="rascunho" />
            <Badge variant="em_revisao" />
            <Badge variant="devolvida" />
            <Badge variant="publicada" />
            <Badge variant="arquivada" />
            <Badge variant="ajustes_solicitados" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="pendente" />
            <Badge variant="aceito" />
            <Badge variant="expirado" />
            <Badge variant="publicada" count={12} />
          </div>
        </div>
      </Panel>
      <Panel title="StatusDot">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {DOTS.map((d) => (
              <span key={d.tone} className="inline-flex items-center gap-2 font-body text-[14px] text-neutral-800">
                <StatusDot tone={d.tone} />
                {d.label}
              </span>
            ))}
          </div>
          <div className="flex items-start gap-3 rounded-[12px] bg-primary-100/60 p-3.5">
            <StatusDot tone="brand" pulse label="Não lida" className="mt-1.5" />
            <div className="min-w-0">
              <p className="font-body-medium text-[14px] font-medium text-primary-600">Nova atividade em revisão</p>
              <p className="font-body text-[13px] text-neutral-600">Francisco Ulisses Silva enviou "Animações no Scratch: Ciclo da Água".</p>
            </div>
          </div>
        </div>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

function AvatarSection() {
  const toast = useToast()
  const [fileName, setFileName] = useState<string>()

  return (
    <Section id="avatar" index="08" title="Avatar & AvatarUpload" description="Foto ou iniciais em círculo. O upload aceita .png/.jpg e mostra a pré-visualização instantaneamente.">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Avatar">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end gap-4">
              <Avatar name="Profa. Mara Franklin Bonates" size="xs" />
              <Avatar name="Profa. Mara Franklin Bonates" size="sm" />
              <Avatar name="Profa. Mara Franklin Bonates" size="md" />
              <Avatar name="Profa. Mara Franklin Bonates" size="lg" ring />
              <Avatar size="lg" />
            </div>
            <ul className="flex flex-col divide-y divide-neutral-200">
              {[
                { name: 'Profa. Mara Franklin Bonates', role: 'orientadora' as const },
                { name: 'Francisco Ulisses Silva', role: 'bolsista' as const },
                { name: 'Maria Jéssica Rocha', role: 'bolsista' as const },
                { name: 'Davi Lima Cavalcante', role: 'ex-bolsista' as const },
              ].map((m) => (
                <li key={m.name} className="flex items-center gap-3 py-2.5">
                  <Avatar name={m.name} size="md" />
                  <span className="min-w-0 flex-1 truncate font-body text-[14px] text-neutral-800">{m.name}</span>
                  <Badge variant={m.role} />
                </li>
              ))}
            </ul>
          </div>
        </Panel>
        <Panel title="AvatarUpload" hint="Clique no lápis para escolher uma imagem">
          <div className="flex flex-col items-center gap-4 py-4 sm:flex-row sm:items-start sm:gap-8">
            <AvatarUpload
              onChange={(file) => {
                setFileName(file.name)
                toast.success('Foto atualizada', file.name)
              }}
            />
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <p className="font-display text-[16px] font-semibold text-primary-600">Foto de perfil</p>
              <p className="max-w-60 text-center font-body text-[13px] leading-[20px] text-neutral-600 sm:text-left">
                PNG ou JPG até 5 MB. {fileName ? `Selecionado: ${fileName}` : 'Nenhuma imagem selecionada.'}
              </p>
              <div className="mt-2 flex items-center gap-4">
                <span className="font-caption text-[11px] tracking-[0.6px] text-neutral-400 uppercase">Disabled</span>
                <AvatarUpload disabled className="origin-left scale-75" />
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

function FeedbackSection() {
  const toast = useToast()
  const [showExpired, setShowExpired] = useState(true)
  const [resending, setResending] = useState(false)

  const resend = async () => {
    setResending(true)
    await new Promise((r) => setTimeout(r, 900))
    setResending(false)
    setShowExpired(false)
    toast.success('Convite reenviado', 'pedro.alves@alu.ufc.br receberá um novo link válido por 7 dias.')
  }

  return (
    <Section id="feedback" index="09" title="Toast & AlertBanner" description="Toasts flutuantes com fechamento automático (pausa ao passar o mouse) e manual; banners inline para avisos persistentes.">
      <Panel title="Toast" hint="Fecha sozinho em 5s">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={() => toast.success('Atividade publicada', '"Caça ao Tesouro dos Algoritmos" já está no catálogo.')}>
            Sucesso
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.error('Não foi possível salvar', 'Verifique sua conexão e tente novamente.')}>
            Erro
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.warning('Sessão expirando', 'Salve seu rascunho para não perder alterações.')}>
            Aviso
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.info('Convite enviado', 'lucas.ferreira@alu.ufc.br receberá o link por e-mail.')}>
            Info
          </Button>
          <Button variant="ghost" size="sm" onClick={() => toast.toast({ kind: 'info', title: 'Toast persistente', description: 'Este só fecha manualmente.', duration: 0 })}>
            Persistente
          </Button>
        </div>
      </Panel>
      <Panel title="AlertBanner">
        <div className="flex flex-col gap-3">
          {showExpired ? (
            <AlertBanner
              kind="warning"
              title="Convite expirado"
              action={
                <Button size="sm" variant="secondary" leftIcon={icon(RotateCcw)} isLoading={resending} onClick={resend}>
                  Reenviar convite
                </Button>
              }
            >
              O convite para pedro.alves@alu.ufc.br expirou em 17/01/2025.
            </AlertBanner>
          ) : (
            <Button variant="ghost" size="sm" className="self-start" onClick={() => setShowExpired(true)}>
              Restaurar alerta de convite
            </Button>
          )}
          <AlertBanner kind="info" title="Atividade em edição" icon={<Lock strokeWidth={ICON_STROKE} />}>
            Maria Jéssica Rocha está editando esta atividade. Você poderá editar quando ela terminar.
          </AlertBanner>
          <AlertBanner kind="error" title="Limite de upload excedido" icon={<Upload strokeWidth={ICON_STROKE} />} onDismiss={() => toast.info('Alerta fechado')}>
            "video-aula-scratch.mp4" tem 48 MB. O limite por arquivo é de 10 MB.
          </AlertBanner>
          <AlertBanner
            kind="success"
            title="Anexos prontos"
            action={
              <Button size="sm" variant="outline" leftIcon={icon(Download)}>
                Baixar .zip
              </Button>
            }
          >
            2 arquivos disponíveis para download.
          </AlertBanner>
        </div>
      </Panel>
    </Section>
  )
}
