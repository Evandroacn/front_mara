import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Plus, SearchX, User, UserX } from 'lucide-react'
import InternalPageLayout from '@/components/layout/InternalPageLayout'
import StatusTabBar, { type StatusTab } from '@/components/layout/StatusTabBar'
import InviteTableRow, { InviteTable } from '@/components/domain/InviteTableRow'
import MemberCard from '@/components/domain/MemberCard'
import NotificationsBell from '@/components/domain/NotificationsBell'
import ConfirmModal from '@/components/overlays/ConfirmModal'
import Modal from '@/components/overlays/Modal'
import AlertBanner from '@/components/ui/AlertBanner'
import Button from '@/components/ui/Button'
import SearchBar from '@/components/ui/SearchBar'
import TextInput from '@/components/ui/TextInput'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { invitesService } from '@/services/invitesService'
import { membersService } from '@/services/membersService'
import type { Invite, User as MemberUser } from '@/types'
import { ICON_STROKE } from '@/lib/icons'

type MembersTab = 'ativos' | 'ex-membros' | 'convites'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function MemberSkeleton() {
  return (
    <div aria-hidden className="flex h-[320px] flex-col gap-5 rounded-[10px] border-[1.5px] border-primary-200 bg-neutral-100 p-[17px]">
      <div className="h-[174px] animate-pulse rounded-[10px] bg-primary-200" />
      <div className="mx-auto h-5 w-40 animate-pulse rounded bg-primary-100" />
      <div className="mx-auto h-4 w-48 animate-pulse rounded bg-primary-100" />
    </div>
  )
}

export default function MembersPage() {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const toast = useToast()

  const [activeTab, setActiveTab] = useState<MembersTab>('ativos')
  const [search, setSearch] = useState('')

  // Membros
  const [members, setMembers] = useState<MemberUser[] | null>(null)
  const [membersError, setMembersError] = useState(false)

  // Convites
  const [invites, setInvites] = useState<Invite[] | null>(null)
  const [invitesError, setInvitesError] = useState(false)
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null)

  // Modal de envio de convite
  const [inviteModalOpen, setInviteModalOpen] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteFieldErrors, setInviteFieldErrors] = useState<{ name?: string; email?: string }>({})
  const [inviteSubmitError, setInviteSubmitError] = useState<string | null>(null)
  const [sendingInvite, setSendingInvite] = useState(false)
  const [lastCreatedToken, setLastCreatedToken] = useState<string | null>(null)

  // Confirmações
  const [memberToToggle, setMemberToToggle] = useState<{ member: MemberUser; kind: 'deactivate' | 'reactivate' } | null>(null)
  const [inviteToCancel, setInviteToCancel] = useState<Invite | null>(null)

  // Se o perfil mudar para bolsista enquanto estiver na aba de convites, volta para Membros ativos.
  useEffect(() => {
    if (!isAdmin && activeTab === 'convites') setActiveTab('ativos')
  }, [isAdmin, activeTab])

  const loadMembers = useCallback(() => {
    setMembersError(false)
    setMembers(null)
    membersService
      .listMembers({
        search: search.trim() || undefined,
        active: activeTab === 'ativos',
      })
      .then((list) => {
        // Mantém a Orientadora sempre em primeiro lugar na aba Membros ativos.
        const sorted = [...list].sort((a, b) => (a.role === 'admin' ? -1 : b.role === 'admin' ? 1 : a.name.localeCompare(b.name)))
        setMembers(sorted)
      })
      .catch(() => setMembersError(true))
  }, [activeTab, search])

  const loadInvites = useCallback(() => {
    if (!isAdmin) return
    setInvitesError(false)
    setInvites(null)
    invitesService
      .listInvites()
      .then(setInvites)
      .catch(() => setInvitesError(true))
  }, [isAdmin])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (activeTab === 'convites') loadInvites()
      else loadMembers()
    }, search ? 180 : 0)
    return () => window.clearTimeout(timer)
  }, [activeTab, loadMembers, loadInvites, search])

  const filteredInvites = useMemo(() => {
    if (!invites) return null
    const q = search.trim().toLowerCase()
    if (!q) return invites
    return invites.filter(
      (inv) => inv.email.toLowerCase().includes(q) || (inv.name && inv.name.toLowerCase().includes(q)),
    )
  }, [invites, search])

  const tabs = useMemo<StatusTab[]>(() => {
    const list: StatusTab[] = [
      { id: 'ativos', label: 'Membros ativos', icon: User },
      { id: 'ex-membros', label: 'Ex-membros', icon: UserX },
    ]
    if (isAdmin) {
      list.push({ id: 'convites', label: 'Gerenciar Convites', icon: Mail })
    }
    return list
  }, [isAdmin])

  const handleConfirmToggleMember = async () => {
    if (!memberToToggle) return
    try {
      const updated = await membersService.toggleMemberStatus(memberToToggle.member.id)
      toast.success(
        memberToToggle.kind === 'deactivate' ? 'Membro desativado' : 'Membro reativado',
        memberToToggle.kind === 'deactivate'
          ? `${updated.name} foi movido(a) para Ex-membros e teve o acesso bloqueado.`
          : `${updated.name} voltou para Membros ativos com acesso liberado.`,
      )
      loadMembers()
    } catch (err) {
      toast.error('Erro ao atualizar membro', err instanceof Error ? err.message : 'Tente novamente.')
      throw err
    }
  }

  const openInviteModal = () => {
    setInviteName('')
    setInviteEmail('')
    setInviteFieldErrors({})
    setInviteSubmitError(null)
    setInviteModalOpen(true)
  }

  const handleSendInvite = async (event: FormEvent) => {
    event.preventDefault()
    if (!user) return

    const errors: { name?: string; email?: string } = {}
    if (!inviteName.trim()) errors.name = 'Informe o nome do novo membro.'
    if (!inviteEmail.trim()) errors.email = 'Informe o e-mail do novo membro.'
    else if (!EMAIL_REGEX.test(inviteEmail.trim())) errors.email = 'Informe um endereço de e-mail válido.'

    setInviteFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setInviteSubmitError(null)
    setSendingInvite(true)
    try {
      const created = await invitesService.sendInvite(inviteEmail.trim(), user.name, 'bolsista', inviteName.trim())
      setInviteModalOpen(false)
      setLastCreatedToken(created.token)
      toast.success('Convite enviado!', `Link válido por 3 dias enviado para ${created.email}.`)
      if (activeTab === 'convites') loadInvites()
    } catch (err) {
      setInviteSubmitError(err instanceof Error ? err.message : 'Não foi possível enviar o convite.')
    } finally {
      setSendingInvite(false)
    }
  }

  const handleResendInvite = async (invite: Invite) => {
    setBusyInviteId(invite.id)
    try {
      const updated = await invitesService.resendInvite(invite.id)
      setLastCreatedToken(updated.token)
      toast.success('Convite reenviado', `Novo link válido por 3 dias gerado para ${updated.email}.`)
      loadInvites()
    } catch (err) {
      toast.error('Erro ao reenviar convite', err instanceof Error ? err.message : 'Tente novamente.')
    } finally {
      setBusyInviteId(null)
    }
  }

  const handleConfirmCancelInvite = async () => {
    if (!inviteToCancel) return
    setBusyInviteId(inviteToCancel.id)
    try {
      await invitesService.cancelInvite(inviteToCancel.id)
      toast.info('Convite cancelado', `O link de ${inviteToCancel.email} foi invalidado e marcado como Expirado.`)
      loadInvites()
    } catch (err) {
      toast.error('Erro ao cancelar convite', err instanceof Error ? err.message : 'Tente novamente.')
      throw err
    } finally {
      setBusyInviteId(null)
    }
  }

  return (
    <InternalPageLayout>
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 pb-12">
        {/* Cabeçalho */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="title-h2 text-neutral-900">Membros do Projeto</h1>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Pesquise por..."
              label="Pesquisar membros ou convites"
              className="sm:w-[250px] lg:w-[280px]"
            />

            <div className="flex items-center gap-3">
              {isAdmin && (
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<Plus strokeWidth={ICON_STROKE} />}
                  onClick={openInviteModal}
                  className="flex-1 sm:flex-none"
                >
                  Convidar Novo Membro
                </Button>
              )}
              <NotificationsBell />
            </div>
          </div>
        </header>

        {/* Barra de abas centralizada */}
        <div className="mx-auto w-full max-w-[660px]">
          <StatusTabBar
            tabs={tabs}
            value={activeTab}
            onChange={(id) => setActiveTab(id as MembersTab)}
            label="Seções de membros"
          />
        </div>

        {/* Banner opcional de atalho para testar o link do último convite gerado (ambiente mock) */}
        {isAdmin && lastCreatedToken && (
          <AlertBanner
            kind="info"
            title="Convite gerado no ambiente de demonstração"
            onDismiss={() => setLastCreatedToken(null)}
            action={
              <Button size="sm" variant="outline" onClick={() => navigate(`/cadastro/${lastCreatedToken}`)}>
                Abrir link de cadastro
              </Button>
            }
          >
            Link simulado criado: <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono">/cadastro/{lastCreatedToken}</code>
          </AlertBanner>
        )}

        {/* Conteúdo da aba ativa */}
        {activeTab === 'convites' && isAdmin ? (
          invitesError ? (
            <AlertBanner
              kind="error"
              title="Não foi possível carregar os convites"
              action={
                <Button size="sm" variant="outline" onClick={loadInvites}>
                  Tentar novamente
                </Button>
              }
            >
              Tente novamente em instantes.
            </AlertBanner>
          ) : filteredInvites === null ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={`inv-skel-${i}`} className="h-16 animate-pulse rounded-[12px] bg-primary-100" />
              ))}
            </div>
          ) : filteredInvites.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-[16px] border border-neutral-200 bg-white px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                <Mail strokeWidth={ICON_STROKE} className="size-7" aria-hidden />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="title-h4 text-primary-800">Nenhum convite encontrado</h2>
                <p className="body-small text-neutral-600">
                  {search.trim()
                    ? 'Nenhum convite corresponde ao termo pesquisado.'
                    : 'Envie o primeiro convite clicando em "+ Convidar Novo Membro".'}
                </p>
              </div>
            </div>
          ) : (
            <InviteTable>
              {filteredInvites.map((invite) => (
                <InviteTableRow
                  key={invite.id}
                  invite={invite}
                  busy={busyInviteId === invite.id}
                  onResend={handleResendInvite}
                  onCancel={(inv) => setInviteToCancel(inv)}
                />
              ))}
            </InviteTable>
          )
        ) : membersError ? (
          <AlertBanner
            kind="error"
            title="Não foi possível carregar os membros"
            action={
              <Button size="sm" variant="outline" onClick={loadMembers}>
                Tentar novamente
              </Button>
            }
          >
            Tente novamente em instantes.
          </AlertBanner>
        ) : members === null ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <MemberSkeleton key={`mem-skel-${index}`} />
            ))}
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[16px] border border-neutral-200 bg-white px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-primary-600">
              <SearchX strokeWidth={ICON_STROKE} className="size-7" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="title-h4 text-primary-800">
                {search.trim()
                  ? 'Nenhum membro encontrado'
                  : activeTab === 'ativos'
                    ? 'Nenhum membro ativo'
                    : 'Nenhum ex-membro registrado'}
              </h2>
              <p className="body-small text-neutral-600">
                {search.trim()
                  ? 'Tente buscar por outro nome ou e-mail.'
                  : 'Quando houver bolsistas nesta categoria, eles aparecerão aqui.'}
              </p>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Lista de membros">
            {members.map((member) => (
              <li key={member.id}>
                <MemberCard
                  member={member}
                  canManage={isAdmin}
                  onDeactivate={(m) => setMemberToToggle({ member: m, kind: 'deactivate' })}
                  onReactivate={(m) => setMemberToToggle({ member: m, kind: 'reactivate' })}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modal: Convite de membros */}
      <Modal
        open={inviteModalOpen}
        onClose={() => !sendingInvite && setInviteModalOpen(false)}
        size="md"
        title="Convite de membros"
        description="Insira o nome e o endereço de e-mail do novo membro para que ele receba um e-mail de convite em breve."
        footer={
          <>
            <Button variant="ghost" disabled={sendingInvite} onClick={() => setInviteModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="invite-member-form" variant="primary" isLoading={sendingInvite}>
              Enviar
            </Button>
          </>
        }
      >
        <form id="invite-member-form" onSubmit={handleSendInvite} noValidate className="flex flex-col gap-5">
          {inviteSubmitError && (
            <AlertBanner kind="error" title="Não foi possível enviar o convite" onDismiss={() => setInviteSubmitError(null)}>
              {inviteSubmitError}
            </AlertBanner>
          )}

          <TextInput
            label="Nome"
            required
            helperText="Campo obrigatório"
            placeholder="Insira o nome do membro aqui..."
            value={inviteName}
            error={inviteFieldErrors.name}
            disabled={sendingInvite}
            onChange={(e) => {
              setInviteName(e.target.value)
              if (inviteFieldErrors.name) setInviteFieldErrors((prev) => ({ ...prev, name: undefined }))
            }}
          />

          <TextInput
            label="E-mail"
            type="email"
            required
            helperText="Campo obrigatório"
            placeholder="Insira o e-mail do membro aqui..."
            value={inviteEmail}
            error={inviteFieldErrors.email}
            disabled={sendingInvite}
            onChange={(e) => {
              setInviteEmail(e.target.value)
              if (inviteFieldErrors.email) setInviteFieldErrors((prev) => ({ ...prev, email: undefined }))
            }}
          />
        </form>
      </Modal>

      {/* Confirmação: Desativar / Reativar membro */}
      <ConfirmModal
        open={Boolean(memberToToggle)}
        onClose={() => setMemberToToggle(null)}
        onConfirm={handleConfirmToggleMember}
        kind={memberToToggle?.kind ?? 'deactivate'}
        subject={memberToToggle?.member.name ?? ''}
      />

      {/* Confirmação: Cancelar convite pendente */}
      <ConfirmModal
        open={Boolean(inviteToCancel)}
        onClose={() => setInviteToCancel(null)}
        onConfirm={handleConfirmCancelInvite}
        kind="custom"
        tone="danger"
        title="Cancelar convite?"
        confirmLabel="Cancelar convite"
        description={
          <>
            O link enviado para <strong className="font-medium text-on-surface">{inviteToCancel?.email}</strong> será
            invalidado imediatamente e o convite passará para o status Expirado.
          </>
        }
      />
    </InternalPageLayout>
  )
}