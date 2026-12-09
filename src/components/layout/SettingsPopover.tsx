import type { ReactNode } from 'react'
import { Lock, LogOut, Mail, Phone, User } from 'lucide-react'
import DropdownMenu, { type DropdownPlacement, type DropdownTriggerProps } from '@/components/overlays/DropdownMenu'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { useAuth } from '@/contexts/AuthContext'
import { ICON_STROKE } from '@/lib/icons'

export interface SettingsActions {
  onViewProfile?: () => void
  /** Alias legado para compatibilidade com a página de Design System. */
  onEditProfile?: () => void
  onChangePhone?: () => void
  onChangeEmail?: () => void
  onChangePassword: () => void
  onLogout: () => void
}

export interface SettingsPopoverProps extends SettingsActions {
  trigger: (props: DropdownTriggerProps & { open: boolean }) => ReactNode
  placement?: DropdownPlacement
}

/** Menu de configurações da conta (Meu perfil · Alterar telefone · Alterar e-mail · Alterar senha · Sair). */
export default function SettingsPopover({
  trigger,
  placement = 'right-end',
  onViewProfile,
  onEditProfile,
  onChangePhone,
  onChangeEmail,
  onChangePassword,
  onLogout,
}: SettingsPopoverProps) {
  const { user } = useAuth()
  const roleVariant = user?.role === 'admin' ? 'orientadora' : user?.role === 'ex-bolsista' ? 'ex-bolsista' : 'bolsista'
  const openProfile = onViewProfile ?? onEditProfile ?? (() => {})

  return (
    <DropdownMenu
      label="Configurações"
      placement={placement}
      minWidth={256}
      trigger={trigger}
      header={
        user && (
          <div className="flex items-center gap-3">
            <Avatar name={user.name} src={user.avatarUrl} size="md" />
            <div className="min-w-0">
              <p className="truncate text-button-sm text-primary-800">{user.name}</p>
              <Badge variant={roleVariant} size="sm" className="mt-1" />
            </div>
          </div>
        )
      }
      items={[
        { id: 'profile', label: 'Meu perfil', icon: <User strokeWidth={ICON_STROKE} />, onSelect: openProfile },
        ...(onChangePhone
          ? [{ id: 'phone', label: 'Alterar telefone', icon: <Phone strokeWidth={ICON_STROKE} />, onSelect: onChangePhone }]
          : []),
        ...(onChangeEmail
          ? [{ id: 'email', label: 'Alterar e-mail', icon: <Mail strokeWidth={ICON_STROKE} />, onSelect: onChangeEmail }]
          : []),
        { id: 'password', label: 'Alterar senha', icon: <Lock strokeWidth={ICON_STROKE} />, onSelect: onChangePassword },
        { type: 'separator', id: 'sep' },
        { id: 'logout', label: 'Sair', icon: <LogOut strokeWidth={ICON_STROKE} />, variant: 'destructive', onSelect: onLogout },
      ]}
    />
  )
}