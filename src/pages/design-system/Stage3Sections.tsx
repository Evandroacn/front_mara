import { useState } from 'react'
import { CheckCheck } from 'lucide-react'
import { Button, FilterChip, useToast } from '@/components/ui'
import { ConfirmModal, type ConfirmKind } from '@/components/overlays'
import {
  ActivityCard,
  AttachmentListItem,
  CoverUpload,
  FaqAccordion,
  FileUploadDropzone,
  HistoryTimelineItem,
  InviteTable,
  InviteTableRow,
  MarkdownEditor,
  MaterialListInput,
  MemberCard,
  NotificationItem,
  ReviewCommentBox,
  type ActivityActionId,
  type HistoryKind,
  type UploadedFile,
} from '@/components/domain'
import { activities, invites as mockInvites, users } from '@/services/mockDb'
import { daysFromNow } from '@/services/http'
import type { Activity, AppNotification, Invite, SessionRole, User } from '@/types'
import { ICON_STROKE } from '@/lib/icons'
import { Panel, Section } from './Showcase'

const byId = (id: string) => activities.find((a) => a.id === id)!

const ACTION_TO_CONFIRM: Partial<Record<ActivityActionId, ConfirmKind>> = {
  archive: 'archive',
  unpublish: 'unpublish',
  reactivate: 'reactivate',
  delete: 'delete',
}

const SAMPLE_MARKDOWN = `# Caça ao Tesouro dos Algoritmos

Nesta atividade **desplugada**, os estudantes escrevem _instruções precisas_ para que outro grupo encontre o tesouro.

## Passo a passo
1. Divida a turma em grupos de 4.
2. Cada grupo esconde um objeto no pátio.
3. Os grupos trocam os roteiros e executam os comandos.

- Materiais: papel, fita crepe e caixa surpresa
- Duração: \`50 min\`

> Dica: peça que os estudantes depurem o algoritmo quando o tesouro não for encontrado.

Saiba mais na [BNCC Computação](https://basenacionalcomum.mec.gov.br/).`

const HISTORY_DEMO: { kind: HistoryKind; actorName: string; at: string; field?: string; summary?: string }[] = [
  { kind: 'comentario', actorName: 'Profa. Mara Franklin Bonates', at: daysFromNow(-0.2), field: 'Duração', summary: 'A duração de 150 min parece longa para os Anos Finais. Sugiro dividir em duas aulas.' },
  { kind: 'edicao', actorName: 'Francisco Ulisses Silva', at: daysFromNow(-1), field: 'Materiais', summary: 'Adicionou "Projetor" e removeu "Caixa de som".' },
  { kind: 'despublicacao', actorName: 'Profa. Mara Franklin Bonates', at: daysFromNow(-4), summary: 'Retirada do catálogo para atualização dos anexos.' },
  { kind: 'arquivamento', actorName: 'Profa. Mara Franklin Bonates', at: daysFromNow(-12) },
  { kind: 'reativacao', actorName: 'Profa. Mara Franklin Bonates', at: daysFromNow(-15), summary: 'Reativada como rascunho.' },
  { kind: 'exclusao', actorName: 'Profa. Mara Franklin Bonates', at: daysFromNow(-30), summary: 'Versão duplicada removida (exclusão lógica).' },
]

const NOTIFICATIONS_DEMO: AppNotification[] = [
  { id: 'd1', userId: 'demo', kind: 'warning', event: 'submetida', title: 'Atividade submetida para revisão', message: 'Francisco Ulisses Silva enviou "Animações no Scratch: Ciclo da Água".', read: false, createdAt: daysFromNow(-0.05) },
  { id: 'd2', userId: 'demo', kind: 'error', event: 'devolvida', title: 'Devolvida com comentários', message: '"Detetives da Informação: Fake News" precisa de ajustes em 2 campos.', read: false, createdAt: daysFromNow(-0.8) },
  { id: 'd3', userId: 'demo', kind: 'info', event: 'editada', title: 'Atividade editada', message: 'Maria Jéssica Rocha atualizou os materiais de "Pixel Art e Representação Binária".', read: false, createdAt: daysFromNow(-1.4) },
  { id: 'd4', userId: 'demo', kind: 'success', event: 'publicada', title: 'Atividade publicada', message: '"Caça ao Tesouro dos Algoritmos" já está disponível no catálogo.', read: true, createdAt: daysFromNow(-3) },
  { id: 'd5', userId: 'demo', kind: 'info', event: 'criada', title: 'Novo rascunho criado', message: 'Ana Beatriz Moreira criou "Padrões com Blocos Lógicos".', read: true, createdAt: daysFromNow(-5) },
  { id: 'd6', userId: 'demo', kind: 'info', event: 'arquivada', title: 'Atividade arquivada', message: '"Robô Humano em Sala" foi movida para Arquivadas.', read: true, createdAt: daysFromNow(-9) },
]

export function DomainSection() {
  const toast = useToast()
  const [role, setRole] = useState<SessionRole>('admin')
  const [confirm, setConfirm] = useState<{ kind: ConfirmKind; subject: string } | null>(null)

  // Cards
  const internalSamples: Activity[] = [byId('atv_005'), byId('atv_004'), byId('atv_002'), byId('atv_006')]
  const handleAction = (action: ActivityActionId, activity: Activity) => {
    const kind = ACTION_TO_CONFIRM[action]
    if (kind) setConfirm({ kind, subject: activity.title })
    else toast.info(`Ação: ${action}`, activity.title)
  }

  // Members
  const [members, setMembers] = useState<User[]>(() => [users[0], users[1], users[3]].map((u) => ({ ...u })))
  const [memberConfirm, setMemberConfirm] = useState<{ member: User; kind: 'deactivate' | 'reactivate' } | null>(null)

  // Notifications
  const [notifications, setNotifications] = useState(NOTIFICATIONS_DEMO)
  const unread = notifications.filter((n) => !n.read).length

  // Invites
  const [inviteList, setInviteList] = useState<Invite[]>(() => [
    ...mockInvites.map((i) => ({ ...i })),
    { id: 'inv_demo', name: 'Francisco Ulisses Silva', email: 'ulisses.silva@gmail.com', role: 'bolsista', status: 'pendente', token: 't', invitedByName: 'Profa. Mara Franklin Bonates', sentAt: daysFromNow(-1), expiresAt: daysFromNow(6) },
  ])
  const [busyInvite, setBusyInvite] = useState<string | null>(null)
  const runInvite = async (invite: Invite, action: 'resend' | 'cancel') => {
    setBusyInvite(invite.id)
    await new Promise((r) => setTimeout(r, 700))
    setBusyInvite(null)
    if (action === 'resend') {
      setInviteList((list) => list.map((i) => (i.id === invite.id ? { ...i, status: 'pendente', sentAt: new Date().toISOString() } : i)))
      toast.success('Convite reenviado', invite.email)
    } else {
      setInviteList((list) => list.filter((i) => i.id !== invite.id))
      toast.info('Convite cancelado', invite.email)
    }
  }

  // Uploads
  const [cover, setCover] = useState<string | undefined>('/images/covers/atividade-plugada.png')
  const [files, setFiles] = useState<UploadedFile[]>([
    { id: 'f1', name: 'plano de aula.pdf', sizeBytes: 2_516_582 },
    { id: 'f2', name: 'apresentação.pdf', sizeBytes: 8_808_038 },
    { id: 'f3', name: 'código.zip', sizeBytes: 1_153_434 },
  ])

  // Materials & markdown & review
  const [materials, setMaterials] = useState(['Computador', 'Projetor'])
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN)
  const [comment, setComment] = useState('Inclua as referências das notícias utilizadas na atividade.')

  return (
    <Section
      id="domain"
      index="13"
      title="Componentes de Domínio"
      description="Blocos de negócio do catálogo, construídos com os primitivos e overlays. Alterne o papel para conferir as permissões dos menus ⋮."
    >
      {/* ActivityCard */}
      <Panel title="ActivityCard · public" hint="Com foto e com placeholder azul-marinho">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <ActivityCard activity={byId('atv_001')} variant="public" onOpen={(a) => toast.info('Abrir atividade', a.title)} />
          <ActivityCard activity={byId('atv_002')} variant="public" onOpen={(a) => toast.info('Abrir atividade', a.title)} />
          <ActivityCard activity={byId('atv_003')} variant="public" onOpen={(a) => toast.info('Abrir atividade', a.title)} />
        </div>
      </Panel>

      <Panel title="ActivityCard · internal" hint="Ações do ⋮ mudam por status e papel">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-body-medium text-[13px] font-medium text-neutral-600">Visualizar como:</span>
          <FilterChip label="Admin (Orientadora)" selected={role === 'admin'} onToggle={() => setRole('admin')} />
          <FilterChip label="Bolsista" selected={role === 'bolsista'} onToggle={() => setRole('bolsista')} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {internalSamples.map((activity) => (
            <div key={activity.id} className="flex flex-col gap-2">
              <span className="font-caption text-[11px] tracking-[0.6px] text-neutral-400 uppercase">{activity.status.replace('_', ' ')}</span>
              <ActivityCard
                activity={activity}
                variant="internal"
                viewerRole={role}
                onAction={handleAction}
                onOpen={(a) => toast.info('Abrir', a.title)}
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="ActivityCard · review" hint={`Botão muda para ${role === 'admin' ? '"Revisar"' : '"Visualizar"'} conforme o papel`}>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <ActivityCard activity={byId('atv_003')} variant="review" viewerRole={role} onOpen={(a) => toast.info('Revisão', a.title)} />
          <ActivityCard
            activity={{ ...byId('atv_005'), status: 'em_revisao', submittedAt: daysFromNow(-1) }}
            variant="review"
            viewerRole={role}
            onOpen={(a) => toast.info('Revisão', a.title)}
          />
        </div>
      </Panel>

      {/* MemberCard */}
      <Panel title="MemberCard" hint="Orientadora sem ⋮ · Bolsista → Desativar · Ex-bolsista → Reativar">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              onDeactivate={(m) => setMemberConfirm({ member: m, kind: 'deactivate' })}
              onReactivate={(m) => setMemberConfirm({ member: m, kind: 'reactivate' })}
            />
          ))}
        </div>
      </Panel>

      {/* Notifications */}
      <Panel title="NotificationItem" hint={`${unread} não lida(s) — clique para marcar como lida`}>
        <div className="mb-4 flex justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<CheckCheck strokeWidth={ICON_STROKE} />}
            disabled={!unread}
            onClick={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}
          >
            Marcar todas como lidas
          </Button>
          <Button size="sm" variant="outline" onClick={() => setNotifications(NOTIFICATIONS_DEMO)}>
            Restaurar
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              onMarkAsRead={(item) => setNotifications((list) => list.map((x) => (x.id === item.id ? { ...x, read: true } : x)))}
              onOpen={(item) => toast.info('Navegaria para a atividade', item.title)}
            />
          ))}
        </div>
      </Panel>

      {/* Invites */}
      <Panel title="InviteTableRow" hint="Tabela no desktop · cards empilhados no mobile">
        <InviteTable>
          {inviteList.map((invite) => (
            <InviteTableRow
              key={invite.id}
              invite={invite}
              busy={busyInvite === invite.id}
              onResend={(i) => runInvite(i, 'resend')}
              onCancel={(i) => runInvite(i, 'cancel')}
            />
          ))}
        </InviteTable>
      </Panel>

      {/* Uploads */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="CoverUpload">
          <CoverUpload value={cover} onChange={(_, url) => setCover(url ?? undefined)} />
        </Panel>
        <Panel title="AttachmentListItem · download" hint="Modo somente leitura (página pública)">
          <div className="flex flex-col gap-3">
            <AttachmentListItem mode="download" name="roteiro-caca-ao-tesouro.pdf" sizeBytes={482_000} onDownload={() => toast.info('Download iniciado', 'roteiro-caca-ao-tesouro.pdf')} />
            <AttachmentListItem mode="download" name="malhas-pixel-art.png" sizeBytes={1_240_000} onDownload={() => toast.info('Download iniciado', 'malhas-pixel-art.png')} />
            <AttachmentListItem mode="download" name="projeto-scratch.zip" sizeBytes={3_870_000} onDownload={() => toast.info('Download iniciado', 'projeto-scratch.zip')} />
          </div>
        </Panel>
      </div>
      <Panel title="FileUploadDropzone" hint="Teste com .exe ou arquivos > 25 MB para ver a validação">
        <FileUploadDropzone files={files} onChange={setFiles} onError={(errs) => toast.error('Falha no upload', errs[0])} />
      </Panel>

      {/* Materials */}
      <Panel title="MaterialListInput" hint="Enter ou + adiciona · lixeira remove">
        <MaterialListInput value={materials} onChange={setMaterials} className="max-w-xl" />
      </Panel>

      {/* Markdown */}
      <Panel title="MarkdownEditor & MarkdownRenderer" hint="Selecione um trecho e use a toolbar ou Ctrl+B / Ctrl+I / Ctrl+K">
        <MarkdownEditor label="Plano de aula" required value={markdown} onChange={setMarkdown} />
      </Panel>

      {/* FAQ */}
      <Panel title="FaqAccordion" hint="4 perguntas padrão sobre o projeto">
        <FaqAccordion />
      </Panel>

      {/* Review & History */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="ReviewCommentBox">
          <div className="flex flex-col gap-4">
            <ReviewCommentBox mode="editable" fieldLabel="Referências" value={comment} onChange={setComment} onRemove={() => setComment('')} />
            <ReviewCommentBox
              mode="readonly"
              fieldLabel="Duração estimada"
              reviewerName="Profa. Mara Franklin Bonates"
              createdAt="2025-04-28T09:00:00.000Z"
              comment="Ajustar a duração estimada: 100 min não comporta a etapa de discussão final."
            />
          </div>
        </Panel>
        <Panel title="HistoryTimelineItem">
          <ol className="flex flex-col">
            {HISTORY_DEMO.map((entry, i) => (
              <HistoryTimelineItem key={i} {...entry} isLast={i === HISTORY_DEMO.length - 1} />
            ))}
          </ol>
        </Panel>
      </div>

      <ConfirmModal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        kind={confirm?.kind}
        subject={confirm?.subject}
        confirmationText={confirm?.kind === 'delete' ? 'EXCLUIR' : undefined}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 700))
          toast.success('Ação concluída', confirm?.subject)
        }}
      />
      <ConfirmModal
        open={memberConfirm !== null}
        onClose={() => setMemberConfirm(null)}
        kind={memberConfirm?.kind}
        subject={memberConfirm?.member.name}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 700))
          const target = memberConfirm!
          setMembers((list) =>
            list.map((m) =>
              m.id === target.member.id
                ? { ...m, role: target.kind === 'deactivate' ? 'ex-bolsista' : 'bolsista', active: target.kind !== 'deactivate' }
                : m,
            ),
          )
          toast.success(target.kind === 'deactivate' ? 'Bolsista desativado' : 'Bolsista reativado', target.member.name)
        }}
      />
    </Section>
  )
}
