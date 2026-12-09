import { useEffect, useId, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogIn, Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'
import Button from '@/components/ui/Button'
import IconButton from '@/components/ui/IconButton'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface PublicNavLink {
  label: string
  to: string
}

export const PUBLIC_NAV_LINKS: PublicNavLink[] = [
  { label: 'Sobre nós', to: '/#sobre' },
  { label: 'Dúvidas', to: '/#duvidas' },
  { label: 'Catálogo', to: '/catalogo' },
]

export interface PublicHeaderProps {
  links?: PublicNavLink[]
  /** `fixed` (padrão) flutua no topo da página; `static` para pré-visualizações. */
  position?: 'fixed' | 'static'
  className?: string
}

const linkClasses = (active: boolean) =>
  cn(
    'inline-flex items-center justify-center rounded-[10px] px-[18px] py-3 whitespace-nowrap',
    active ? 'text-button' : 'body-large',
    'outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-primary-300/70',
    active ? 'bg-primary-600/8 text-primary-600' : 'text-primary-600 hover:bg-primary-600/8 hover:text-primary-500',
  )

export default function PublicHeader({ links = PUBLIC_NAV_LINKS, position = 'fixed', className }: PublicHeaderProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Fecha o menu mobile ao navegar ou ao ampliar a tela.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const handle = () => media.matches && setOpen(false)
    media.addEventListener('change', handle)
    return () => media.removeEventListener('change', handle)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={cn(position === 'fixed' ? 'fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-5' : 'relative', className)}>
      <header className="relative mx-auto w-full max-w-[1200px]">
        <div className="relative z-10 flex items-center justify-between rounded-[12px] bg-primary-100 px-4 py-3 shadow-elevation-4 sm:px-6 sm:py-4">
          <Link
            to="/"
            aria-label="Pensamento Computacional nas Escolas — página inicial"
            className="rounded-[8px] outline-none focus-visible:ring-[3px] focus-visible:ring-primary-300/70"
          >
            <BrandLogo height={34} className="sm:hidden" />
            <BrandLogo height={42} className="hidden sm:inline-flex" />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-4 md:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => linkClasses(isActive && !link.to.includes('#'))}>
                {link.label}
              </NavLink>
            ))}
            <Button onClick={() => navigate('/login')}>Entrar</Button>
          </nav>

          <IconButton
            className="md:hidden"
            label={open ? 'Fechar menu' : 'Abrir menu'}
            icon={open ? <X strokeWidth={ICON_STROKE} /> : <Menu strokeWidth={ICON_STROKE} />}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
          />
        </div>

        {/* Menu mobile (dropdown suave) */}
        <div
          id={menuId}
          hidden={!open}
          className="absolute inset-x-0 top-full mt-2 origin-top animate-menu-down rounded-[12px] bg-primary-100 p-3 shadow-elevation-4 md:hidden"
        >
          <nav aria-label="Principal (mobile)" className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) => cn(linkClasses(isActive && !link.to.includes('#')), 'justify-start py-3.5')}
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-primary-200 pt-3">
              <Button fullWidth size="lg" rightIcon={<LogIn strokeWidth={ICON_STROKE} />} onClick={() => navigate('/login')}>
                Entrar
              </Button>
            </div>
          </nav>
        </div>
      </header>
      {open && position === 'fixed' && (
        <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 -z-10 animate-fade-in bg-[#0b1230]/30 md:hidden" />
      )}
    </div>
  )
}
