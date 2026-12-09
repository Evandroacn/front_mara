import { Mail, MoreVertical, Phone, UserCheck, UserX } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import Tag from '@/components/ui/Tag'
import DropdownMenu from '@/components/overlays/DropdownMenu'
import type { User } from '@/types'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface MemberCardProps {
  member: User
  /** Exibe o menu ⋮ (apenas para a Orientadora logada). */
  canManage?: boolean
  onDeactivate?: (member: User) => void
  onReactivate?: (member: User) => void
  className?: string
}

const roleConfig = {
  admin: { label: 'Orientadora', header: 'bg-primary-400' },
  bolsista: { label: 'Bolsista', header: 'bg-primary-600' },
  'ex-bolsista': { label: 'Ex-bolsista', header: 'bg-neutral-400' },
} as const

export default function MemberCard({ member, canManage = true, onDeactivate, onReactivate, className }: MemberCardProps) {
  const config = roleConfig[member.role]
  const showMenu = canManage && member.role !== 'admin'
  const isFormer = member.role === 'ex-bolsista'

  return (
    <article
      className={cn(
        'relative flex flex-col gap-5 rounded-[10px] border-[1.5px] border-solid border-primary-600 bg-neutral-100 p-[17px] transition-[translate,box-shadow] duration-200 focus-within:z-20 hover:z-20 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(24,42,97,0.3)]',
        className,
      )}
    >
      <div className={cn('relative flex h-[174px] items-center justify-center rounded-[10px]', config.header)}>
        <Tag className="absolute top-3.5 left-3.5 z-10">{config.label}</Tag>
        {showMenu && (
          <div className="absolute top-2.5 right-2.5 z-10">
            <DropdownMenu
              size="sm"
              minWidth={210}
              placement="bottom-end"
              label={`Ações: ${member.name}`}
              trigger={({ open, ...props }) => (
                <button
                  type="button"
                  aria-label="Mais opções"
                  title="Mais opções"
                  {...props}
                  className={cn(
                    'flex size-8 cursor-pointer items-center justify-center rounded-full text-white transition-colors outline-none',
                    'hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/80',
                    open && 'bg-white/20',
                  )}
                >
                  <MoreVertical strokeWidth={ICON_STROKE} className="size-5" />
                </button>
              )}
              items={
                isFormer
                  ? [{ id: 'reactivate', label: 'Reativar bolsista', icon: <UserCheck strokeWidth={ICON_STROKE} />, onSelect: () => onReactivate?.(member) }]
                  : [
                      {
                        id: 'deactivate',
                        label: 'Desativar bolsista',
                        icon: <UserX strokeWidth={ICON_STROKE} />,
                        variant: 'destructive',
                        onSelect: () => onDeactivate?.(member),
                      },
                    ]
              }
            />
          </div>
        )}
        <Avatar name={member.name} src={member.avatarUrl} size="xl" tone={isFormer ? 'muted' : 'light'} />
      </div>

      <div className="flex flex-col items-center gap-1.5 text-center text-primary-600">
        <h3 className="subtitle-h3">{member.name}</h3>
        <div className="flex flex-col items-center body-small">
          <a href={`mailto:${member.email}`} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <Mail strokeWidth={ICON_STROKE} className="size-3.5 opacity-60" aria-hidden />
            {member.email}
          </a>
          {member.phone && (
            <a href={`tel:${member.phone.replace(/\D/g, '')}`} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Phone strokeWidth={ICON_STROKE} className="size-3.5 opacity-60" aria-hidden />
              {member.phone}
            </a>
          )}
        </div>
      </div>
    </article>
  )
}