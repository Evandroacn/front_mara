import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import TextInput, { type TextInputProps } from './TextInput'
import { cn } from '@/lib/cn'
import { ICON_STROKE } from '@/lib/icons'

export interface PasswordInputProps extends Omit<TextInputProps, 'type' | 'trailing'> {
  /** Exibe o ícone de cadeado à esquerda. */
  showLockIcon?: boolean
}

export default function PasswordInput({ showLockIcon, disabled, leftIcon, ...rest }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <TextInput
      {...rest}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      autoComplete={rest.autoComplete ?? 'current-password'}
      leftIcon={leftIcon ?? (showLockIcon ? <Lock strokeWidth={ICON_STROKE} /> : undefined)}
      trailing={
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          title={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className={cn(
            '-mr-2 flex size-10 items-center justify-center rounded-full text-neutral-600 transition-colors',
            'outline-none hover:bg-primary-600/8 hover:text-primary-600 focus-visible:ring-2 focus-visible:ring-primary-300',
            'disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent',
          )}
        >
          {visible ? <EyeOff strokeWidth={ICON_STROKE} className="size-5" /> : <Eye strokeWidth={ICON_STROKE} className="size-5" />}
        </button>
      }
    />
  )
}
