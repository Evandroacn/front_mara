import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import InternalSidebar, { SIDEBAR_WIDTH } from './InternalSidebar'
import DecorativeShapes from './DecorativeShapes'
import { ChangeEmailModal, ChangePasswordModal, ChangePhoneModal, ProfileViewModal } from './AccountModals'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'

export interface InternalPageLayoutProps {
  children: ReactNode
  /** Largura máxima do conteúdo (padrão: 1200px). */
  maxWidth?: number
  className?: string
}

type AccountModalKind = 'profile' | 'phone' | 'email' | 'password' | null

export default function InternalPageLayout({ children, maxWidth = 1200, className }: InternalPageLayoutProps) {
  const navigate = useNavigate()
  const toast = useToast()
  const { logout } = useAuth()
  const [modal, setModal] = useState<AccountModalKind>(null)

  const handleLogout = async () => {
    await logout()
    toast.info('Sessão encerrada', 'Até logo!')
    navigate('/login')
  }

  return (
    <div className="relative min-h-dvh bg-surface" style={{ ['--sidebar-w' as string]: `${SIDEBAR_WIDTH}px` }}>
      <DecorativeShapes />
      <InternalSidebar
        onViewProfile={() => setModal('profile')}
        onChangePhone={() => setModal('phone')}
        onChangeEmail={() => setModal('email')}
        onChangePassword={() => setModal('password')}
        onLogout={handleLogout}
      />

      <main className="relative z-10 pt-14 pb-[88px] md:pt-0 md:pb-0 md:pl-[var(--sidebar-w)]">
        <div className={cn('mx-auto w-full px-5 py-8 sm:px-8 md:px-10 md:py-12', className)} style={{ maxWidth }}>
          {children}
        </div>
      </main>

      <ProfileViewModal
        open={modal === 'profile'}
        onClose={() => setModal(null)}
        onOpenChangePhone={() => setModal('phone')}
        onOpenChangeEmail={() => setModal('email')}
        onOpenChangePassword={() => setModal('password')}
      />
      <ChangePhoneModal open={modal === 'phone'} onClose={() => setModal(null)} />
      <ChangeEmailModal open={modal === 'email'} onClose={() => setModal(null)} />
      <ChangePasswordModal open={modal === 'password'} onClose={() => setModal(null)} />
    </div>
  )
}