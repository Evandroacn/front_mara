import { Link, useLocation } from 'react-router-dom'
import { Folder, Settings, Users, type LucideIcon } from 'lucide-react'
import BrandLogo from './BrandLogo'
import SettingsPopover, { type SettingsActions } from './SettingsPopover'
import Avatar from '@/components/ui/Avatar'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

interface NavItem {
  id: string
  label: string
  to: string
  icon: LucideIcon
  match: (pathname: string) => boolean
}

export const INTERNAL_NAV: NavItem[] = [
  {
    id: 'atividades',
    label: 'Atividades',
    to: '/painel',
    icon: Folder,
    match: (p) => p === '/painel' || p.startsWith('/painel/atividade'),
  },
  { id: 'membros', label: 'Membros', to: '/painel/membros', icon: Users, match: (p) => p.startsWith('/painel/membros') },
]

export const SIDEBAR_WIDTH = 168

export interface InternalSidebarProps extends SettingsActions {
  /** `responsive` (padrão): lateral fixa no desktop e barras superior/inferior no mobile. */
  mode?: 'responsive' | 'desktop-preview' | 'mobile-preview'
  /** Força o item ativo (útil em pré-visualizações). */
  activeId?: string
}

const pillClasses = (active: boolean) =>
  cn(
    'flex items-center justify-center rounded-[12px] px-3 py-2 whitespace-nowrap transition-colors duration-150',
    active ? 'text-button bg-primary-600 text-neutral-100' : 'body-large text-primary-600 group-hover:bg-primary-600/8',
  )

function DesktopSidebar({ activeId, actions, fixed }: { activeId?: string; actions: SettingsActions; fixed: boolean }) {
  return (
    <aside
      aria-label="Navegação interna"
      style={{ width: SIDEBAR_WIDTH }}
      className={cn(
        'z-30 flex-col items-center gap-12 bg-neutral-100 px-6 py-12 shadow-sidebar',
        fixed ? 'fixed inset-y-0 left-0 hidden md:flex' : 'relative flex h-full min-h-[560px]',
      )}
    >
      <Link
        to="/painel"
        aria-label="Ir para Atividades"
        className="rounded-[8px] outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70"
      >
        <BrandLogo height={56} />
      </Link>

      <nav className="flex min-h-0 w-full flex-1 flex-col justify-between">
        <ul className="flex flex-col items-center gap-8">
          {INTERNAL_NAV.map((item) => {
            const active = item.id === activeId
            const Icon = item.icon
            return (
              <li key={item.id} className="w-full">
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className="group flex w-full flex-col items-center gap-2 rounded-[12px] outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70"
                >
                  <Icon
                    strokeWidth={ICON_STROKE}
                    className="size-9 text-primary-600 transition-transform duration-150 group-hover:-translate-y-0.5"
                  />
                  <span className={pillClasses(active)}>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <SettingsPopover
          {...actions}
          placement="right-end"
          trigger={({ open, ...props }) => (
            <button
              type="button"
              {...props}
              className="group flex w-full cursor-pointer flex-col items-center gap-2 rounded-[12px] outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70"
            >
              <Settings
                strokeWidth={ICON_STROKE}
                className={cn(
                  'size-9 text-primary-600 transition-transform duration-300',
                  open ? 'rotate-90' : 'group-hover:rotate-45',
                )}
              />
              <span className={pillClasses(open)}>Configurações</span>
            </button>
          )}
        />
      </nav>
    </aside>
  )
}

function MobileBars({ activeId, actions, fixed }: { activeId?: string; actions: SettingsActions; fixed: boolean }) {
  const { user } = useAuth()

  const itemClasses =
    'group flex w-full flex-col items-center justify-center gap-1 rounded-[12px] py-1 outline-none focus-visible:ring-2 focus-visible:ring-primary-300'
  const iconPill = (active: boolean) =>
    cn(
      'flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-[22px]',
      active ? 'bg-primary-600 text-neutral-100' : 'text-primary-600 group-hover:bg-primary-600/8',
    )
  const label = (active: boolean) =>
    cn('text-caption text-center leading-tight', active ? 'font-semibold text-primary-600' : 'font-medium text-primary-600/80')

  return (
    <>
      <header
        className={cn(
          'z-30 flex h-14 items-center justify-between bg-neutral-100/95 px-4 shadow-[0_1px_0_rgba(0,0,0,0.06),0_4px_12px_-6px_rgba(17,30,69,0.18)] backdrop-blur',
          fixed ? 'fixed inset-x-0 top-0 md:hidden' : 'relative',
        )}
      >
        <Link to="/painel" aria-label="Ir para Atividades" className="flex items-center">
          <BrandLogo height={32} />
        </Link>
        {user && (
          <button
            type="button"
            onClick={actions.onViewProfile ?? actions.onEditProfile}
            aria-label="Abrir meu perfil"
            className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
          >
            <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          </button>
        )}
      </header>

      <nav
        aria-label="Navegação interna"
        className={cn(
          'z-30 grid h-[72px] grid-cols-3 items-center border-t border-neutral-200 bg-neutral-100 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)]',
          fixed ? 'fixed inset-x-0 bottom-0 md:hidden' : 'relative',
        )}
      >
        {INTERNAL_NAV.map((item) => {
          const active = item.id === activeId
          const Icon = item.icon
          return (
            <Link key={item.id} to={item.to} aria-current={active ? 'page' : undefined} className={itemClasses}>
              <span className={iconPill(active)}>
                <Icon strokeWidth={ICON_STROKE} />
              </span>
              <span className={label(active)}>{item.label}</span>
            </Link>
          )
        })}
        <div className="flex w-full justify-center">
          <SettingsPopover
            {...actions}
            placement="top-end"
            trigger={({ open, ...props }) => (
              <button type="button" {...props} className={cn(itemClasses, 'cursor-pointer px-2')}>
                <span className={iconPill(open)}>
                  <Settings strokeWidth={ICON_STROKE} />
                </span>
                <span className={label(open)}>Configurações</span>
              </button>
            )}
          />
        </div>
      </nav>
    </>
  )
}

export default function InternalSidebar({
  mode = 'responsive',
  activeId,
  onViewProfile,
  onEditProfile,
  onChangePhone,
  onChangeEmail,
  onChangePassword,
  onLogout,
}: InternalSidebarProps) {
  const { pathname } = useLocation()
  const current = activeId ?? INTERNAL_NAV.find((item) => item.match(pathname))?.id
  const actions: SettingsActions = {
    onViewProfile,
    onEditProfile,
    onChangePhone,
    onChangeEmail,
    onChangePassword,
    onLogout,
  }

  if (mode === 'desktop-preview') return <DesktopSidebar activeId={current} actions={actions} fixed={false} />
  if (mode === 'mobile-preview') {
    return (
      <div className="flex h-full flex-col justify-between">
        <MobileBars activeId={current} actions={actions} fixed={false} />
      </div>
    )
  }
  return (
    <>
      <DesktopSidebar activeId={current} actions={actions} fixed />
      <MobileBars activeId={current} actions={actions} fixed />
    </>
  )
}