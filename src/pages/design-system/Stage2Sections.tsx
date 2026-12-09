import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Archive,
  ArrowRight,
  Clock,
  Copy,
  EyeOff,
  MessageSquareText,
  MoreVertical,
  Pencil,
  SearchCheck,
  Settings,
  SquareCheckBig,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { Badge, Button, IconButton, Tag, TextInput, useToast } from '@/components/ui'
import {
  ACTIVITY_STEPS,
  BrandLogo,
  DecorativeShapes,
  InternalSidebar,
  PublicFooter,
  PublicHeader,
  SettingsPopover,
  StatusTabBar,
  StepTabs,
  type StatusTab,
} from '@/components/layout'
import { ConfirmModal, DropdownMenu, Modal, type ConfirmKind, type ModalSize } from '@/components/overlays'
import { invitesService } from '@/services'
import { ApiError } from '@/services/http'
import { useAuth } from '@/contexts/AuthContext'
import { ICON_STROKE } from '@/lib/icons'
import { Panel, Section, StateCell } from './Showcase'

const icon = (Icon: typeof Pencil) => <Icon strokeWidth={ICON_STROKE} />

function PreviewFrame({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[14px] border border-neutral-200 bg-surface ${className}`}>
      {label && (
        <span className="absolute top-2 left-2 z-20 rounded-full bg-white/90 px-2 py-0.5 font-caption text-[10px] tracking-[0.6px] text-neutral-600 uppercase shadow-medium">
          {label}
        </span>
      )}
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function LayoutSection() {
  const toast = useToast()
  const navigate = useNavigate()
  const settingsActions = {
    onEditProfile: () => toast.info('Editar dados pessoais', 'No layout real, abre o modal de perfil.'),
    onChangePassword: () => toast.info('Alterar senha', 'No layout real, abre o modal de troca de senha.'),
    onLogout: () => toast.warning('Sair', 'No layout real, encerra a sessão e volta ao login.'),
  }

  return (
    <Section
      id="layout"
      index="10"
      title="Layout & navegação"
      description="Marca, cabeçalho e rodapé públicos, navegação interna responsiva e layout com formas decorativas."
    >
      <Panel title="BrandLogo" hint="SVG vetorial · #141C4C">
        <div className="flex flex-wrap items-end gap-8">
          <StateCell label="24px">
            <BrandLogo height={24} />
          </StateCell>
          <StateCell label="44px (sidebar)">
            <BrandLogo height={44} />
          </StateCell>
          <StateCell label="Com nome">
            <BrandLogo height={40} withWordmark />
          </StateCell>
          <StateCell label="Fundo escuro">
            <span className="rounded-[12px] bg-primary-900 p-4">
              <BrandLogo height={36} tone="white" withWordmark />
            </span>
          </StateCell>
        </div>
      </Panel>

      <Panel title="PublicHeader" hint="Abaixo de 768px vira menu com ícone Menu/X">
        <PreviewFrame className="px-3 pt-4 pb-6 sm:px-6">
          <PublicHeader position="static" />
          <div className="h-48 md:h-6" />
        </PreviewFrame>
      </Panel>

      <Panel title="PublicFooter" hint="Links da coluna Legal abrem modal somente leitura">
        <PreviewFrame>
          <PublicFooter />
        </PreviewFrame>
      </Panel>

      <Panel title="InternalSidebar" hint="Clique em Configurações para abrir o SettingsPopover">
        <div className="grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)]">
          <PreviewFrame label="Desktop" className="h-[620px] w-fit">
            <InternalSidebar mode="desktop-preview" activeId="atividades" {...settingsActions} />
          </PreviewFrame>
          <div className="flex flex-col gap-5">
            <PreviewFrame label="Mobile (< 768px)" className="mx-auto h-[420px] w-full max-w-[380px]">
              <InternalSidebar mode="mobile-preview" activeId="membros" {...settingsActions} />
            </PreviewFrame>
            <div className="rounded-[14px] border border-dashed border-primary-300 bg-primary-100/50 p-5">
              <p className="font-display text-[15px] font-semibold text-primary-600">InternalPageLayout</p>
              <p className="mt-1 mb-4 font-body text-[14px] leading-[20px] text-neutral-600">
                Sidebar fixa + fundo off-white com formas bege. Os modais de perfil e senha e o Sair funcionam de verdade no layout completo.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" rightIcon={icon(ArrowRight)} onClick={() => navigate('/painel')}>
                  Abrir /painel
                </Button>
                <Button size="sm" variant="outline" onClick={() => navigate('/painel/membros')}>
                  Abrir /painel/membros
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Formas decorativas (InternalPageLayout)">
        <PreviewFrame className="h-56">
          <DecorativeShapes fixed={false} />
          <div className="relative z-10 flex h-full items-center justify-center">
            <span className="rounded-full bg-white px-4 py-2 font-body text-[13px] text-neutral-600 shadow-medium">Conteúdo fica acima, cliques preservados</span>
          </div>
        </PreviewFrame>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const STATUS_TABS: StatusTab[] = [
  { id: 'rascunho', label: 'Rascunhos', icon: Pencil, count: 3 },
  { id: 'em_revisao', label: 'Em revisão', icon: SearchCheck, count: 1 },
  { id: 'devolvida', label: 'Devolvidas', icon: MessageSquareText, count: 1 },
  { id: 'publicada', label: 'Publicadas', icon: SquareCheckBig, count: 12 },
  { id: 'arquivada', label: 'Arquivadas', icon: Archive },
]

export function TabsSection() {
  const [status, setStatus] = useState('rascunho')
  const [step, setStep] = useState('info')
  const stepIndex = ACTIVITY_STEPS.findIndex((s) => s.id === step)
  const steps = ACTIVITY_STEPS.map((s, i) => ({ ...s, completed: i < stepIndex }))
  const activeTab = STATUS_TABS.find((t) => t.id === status)!

  return (
    <Section id="tabs" index="11" title="StatusTabBar & StepTabs" description="Abas de status com contador mostarda ao lado do texto, e abas de etapa do formulário de atividade. Use ← → para navegar.">
      <Panel title="StatusTabBar" hint="Role horizontalmente no mobile">
        <StatusTabBar tabs={STATUS_TABS} value={status} onChange={setStatus} />
        <p className="mt-4 font-caption text-[13px] text-neutral-600" aria-live="polite">
          Exibindo: <strong className="font-caption-medium font-medium text-primary-600">{activeTab.label}</strong>
          {activeTab.count !== undefined && ` · ${activeTab.count} atividade(s)`}
        </p>
      </Panel>
      <Panel title="StepTabs">
        <StepTabs steps={steps} value={step} onChange={setStep} />
        <div className="mt-5 flex items-center justify-between gap-3">
          <Button variant="ghost" disabled={stepIndex === 0} onClick={() => setStep(ACTIVITY_STEPS[stepIndex - 1].id)}>
            Voltar
          </Button>
          <span className="font-caption text-[13px] text-neutral-600">
            Etapa {stepIndex + 1} de {ACTIVITY_STEPS.length}
          </span>
          <Button
            variant="secondary"
            disabled={stepIndex === ACTIVITY_STEPS.length - 1}
            onClick={() => setStep(ACTIVITY_STEPS[stepIndex + 1].id)}
            rightIcon={icon(ArrowRight)}
          >
            Próxima
          </Button>
        </div>
      </Panel>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

const CONFIRM_DEMOS: { kind: ConfirmKind; label: string; subject: string; variant: 'outline' | 'destructive' | 'secondary' }[] = [
  { kind: 'deactivate', label: 'Desativar bolsista', subject: 'Francisco Ulisses Silva', variant: 'outline' },
  { kind: 'reactivate', label: 'Reativar bolsista', subject: 'Davi Lima Cavalcante', variant: 'outline' },
  { kind: 'archive', label: 'Arquivar', subject: 'Robô Humano em Sala', variant: 'outline' },
  { kind: 'unpublish', label: 'Despublicar', subject: 'Pixel Art e Representação Binária', variant: 'outline' },
  { kind: 'delete', label: 'Excluir definitivamente', subject: 'Padrões com Blocos Lógicos', variant: 'destructive' },
]

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [sending, setSending] = useState(false)

  const send = async () => {
    setSending(true)
    setError(undefined)
    try {
      await invitesService.sendInvite(email, user?.name ?? 'Profa. Mara Franklin Bonates')
      toast.success('Convite enviado', `${name || email} receberá o link em breve.`)
      setName('')
      setEmail('')
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao enviar convite')
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Convite de membros"
      titleVariant="title-h3"
      description="Insire o nome e o endereço de e-mail do novo membro para que ele receba um e-mail de convite em breve."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={sending}>
            Cancelar
          </Button>
          <Button onClick={send} isLoading={sending} disabled={!email}>
            Enviar
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <TextInput label="Nome" placeholder="Insira o nome do membro aqui..." value={name} onChange={(e) => setName(e.target.value)} />
        <TextInput
          label="E-mail"
          type="email"
          placeholder="Insira o e-mail do membro aqui..."
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
      </div>
    </Modal>
  )
}

export function OverlaysSection() {
  const toast = useToast()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [sizeOpen, setSizeOpen] = useState<ModalSize | null>(null)
  const [confirm, setConfirm] = useState<(typeof CONFIRM_DEMOS)[number] | null>(null)

  const fakeRequest = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

  return (
    <Section
      id="overlays"
      index="12"
      title="Modal, ConfirmModal & DropdownMenu"
      description="Overlays com foco gerenciado, fechamento por ESC, clique fora e botão X. Corpo do modal rola mantendo cabeçalho e ações fixos."
    >
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Modal">
          <div className="flex flex-col gap-4">
            <Button leftIcon={icon(UserPlus)} onClick={() => setInviteOpen(true)} className="self-start">
              Convite de membros (Figma)
            </Button>
            <div className="flex flex-wrap gap-2">
              {(['sm', 'md', 'lg', 'xl'] as ModalSize[]).map((size) => (
                <Button key={size} size="sm" variant="outline" onClick={() => setSizeOpen(size)}>
                  Tamanho {size}
                </Button>
              ))}
            </div>
          </div>
        </Panel>
        <Panel title="ConfirmModal" hint="Ações críticas">
          <div className="flex flex-wrap gap-2">
            {CONFIRM_DEMOS.map((demo) => (
              <Button key={demo.kind} size="sm" variant={demo.variant} onClick={() => setConfirm(demo)}>
                {demo.label}
              </Button>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="DropdownMenu" hint="Setas ↑ ↓ navegam · ESC ou clique fora fecha">
        <div className="grid gap-8 md:grid-cols-2">
          <StateCell label="Menu de card (sm)">
            <div className="flex w-full max-w-sm items-start justify-between gap-3 rounded-[14px] border border-neutral-200 bg-white p-4">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="font-display text-[15px] font-semibold text-primary-600">Caça ao Tesouro dos Algoritmos</p>
                <div className="flex flex-wrap gap-1.5">
                  <Tag>Desplugada</Tag>
                  <Tag>Anos Iniciais</Tag>
                </div>
                <Badge variant="publicada" className="self-start" />
              </div>
              <DropdownMenu
                size="sm"
                minWidth={210}
                label="Ações da atividade"
                placement="bottom-end"
                trigger={({ open, ...props }) => (
                  <IconButton variant="ghost" label="Mais opções" icon={icon(MoreVertical)} data-force={open ? 'hover' : undefined} {...props} />
                )}
                items={[
                  { id: 'edit', label: 'Editar', icon: icon(Pencil), onSelect: () => toast.info('Editar atividade') },
                  { id: 'dup', label: 'Duplicar', icon: icon(Copy), onSelect: () => toast.info('Atividade duplicada') },
                  { id: 'hist', label: 'Ver histórico', icon: icon(Clock), onSelect: () => toast.info('Histórico da atividade') },
                  {
                    id: 'unpub',
                    label: 'Despublicar',
                    icon: icon(EyeOff),
                    onSelect: () => setConfirm(CONFIRM_DEMOS[3]),
                  },
                  { id: 'arch', label: 'Arquivar', icon: icon(Archive), disabled: true, description: 'Indisponível para publicadas' },
                  { type: 'separator', id: 's1' },
                  { id: 'del', label: 'Excluir', icon: icon(Trash2), variant: 'destructive', onSelect: () => setConfirm(CONFIRM_DEMOS[4]) },
                ]}
              />
            </div>
          </StateCell>
          <StateCell label="SettingsPopover (md · Figma)">
            <SettingsPopover
              placement="bottom-start"
              onEditProfile={() => toast.info('Editar dados pessoais')}
              onChangePassword={() => toast.info('Alterar senha')}
              onLogout={() => toast.warning('Sair')}
              trigger={({ open, ...props }) => (
                <Button variant="outline" leftIcon={icon(Settings)} data-force={open ? 'active' : undefined} {...props}>
                  Configurações
                </Button>
              )}
            />
          </StateCell>
        </div>
        <div className="h-44" aria-hidden />
      </Panel>

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <Modal
        open={sizeOpen !== null}
        onClose={() => setSizeOpen(null)}
        size={sizeOpen ?? 'md'}
        title={`Modal ${sizeOpen?.toUpperCase()}`}
        description="Corpo rolável com cabeçalho e rodapé fixos. Clique fora, pressione ESC ou use o X para fechar."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSizeOpen(null)}>
              Cancelar
            </Button>
            <Button onClick={() => setSizeOpen(null)}>Confirmar</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {Array.from({ length: sizeOpen === 'sm' ? 2 : 8 }, (_, i) => (
            <p key={i} className="font-caption text-[15px] leading-[24px] text-on-surface-variant">
              {i + 1}. O pensamento computacional envolve decomposição, reconhecimento de padrões, abstração e algoritmos. Atividades
              desplugadas permitem trabalhar esses pilares mesmo em escolas sem laboratório de informática.
            </p>
          ))}
        </div>
      </Modal>

      <ConfirmModal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        kind={confirm?.kind}
        subject={confirm?.subject}
        confirmationText={confirm?.kind === 'delete' ? 'EXCLUIR' : undefined}
        onConfirm={async () => {
          await fakeRequest()
          toast.success('Ação concluída', `${confirm?.label}: ${confirm?.subject}`)
        }}
      />
    </Section>
  )
}
