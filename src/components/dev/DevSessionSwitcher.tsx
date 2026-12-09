import { useState } from 'react'
import { ChevronDown, FlaskConical, GraduationCap, ShieldCheck, UserRound } from 'lucide-react'
import type { SessionRole } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

const OPTIONS: { role: SessionRole; label: string; icon: typeof UserRound }[] = [
  { role: 'admin', label: 'Admin (Profa. Mara)', icon: ShieldCheck },
  { role: 'bolsista', label: 'Bolsista', icon: GraduationCap },
  { role: 'public', label: 'Público (deslogado)', icon: UserRound },
]

/** Switcher flutuante de sessão — somente para testes durante o desenvolvimento. */
export default function DevSessionSwitcher() {
  const { session, user, switchSession } = useAuth()
  const [open, setOpen] = useState(false)
  const current = OPTIONS.find((o) => o.role === session)!

  return (
    <div className="fixed right-3 bottom-3 z-50 sm:right-5 sm:bottom-5">
      {open && (
        <div
          id="dev-switcher-panel"
          className="mb-2 w-64 animate-pop-in rounded-[14px] border border-white/10 bg-neutral-800 p-2 text-neutral-100 shadow-overlay"
        >
          <p className="px-2 pt-1 pb-2 font-caption text-[11px] tracking-[0.6px] text-neutral-400 uppercase">Sessão de teste</p>
          <div role="radiogroup" aria-label="Sessão de teste" className="flex flex-col gap-0.5">
            {OPTIONS.map(({ role, label, icon: Icon }) => {
              const active = session === role
              return (
                <button
                  key={role}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => switchSession(role)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left font-body-medium text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-secondary-300',
                    active ? 'bg-secondary-500 text-on-secondary' : 'text-neutral-100 hover:bg-white/10',
                  )}
                >
                  <Icon strokeWidth={ICON_STROKE} className="size-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  {active && <span className="size-1.5 rounded-full bg-on-secondary" />}
                </button>
              )
            })}
          </div>
          {user && (
            <p className="truncate px-2 pt-2 font-caption text-[11px] text-neutral-400" title={user.email}>
              {user.name} · {user.email}
            </p>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="dev-switcher-panel"
        title="Alternar sessão de teste"
        className="ml-auto flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-neutral-800 py-2 pr-3 pl-2.5 font-body-medium text-[12px] font-medium text-neutral-100 shadow-overlay transition-colors outline-none hover:bg-[#33363c] focus-visible:ring-2 focus-visible:ring-secondary-300"
      >
        <FlaskConical strokeWidth={ICON_STROKE} className="size-4 text-secondary-500" />
        <span className="hidden sm:inline">DEV ·</span>
        <span>{current.label}</span>
        <ChevronDown strokeWidth={ICON_STROKE} className={cn('size-4 transition-transform', !open && 'rotate-180')} />
      </button>
    </div>
  )
}
