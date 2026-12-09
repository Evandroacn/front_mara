import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Lock } from 'lucide-react'
import FieldShell, { fieldControlClasses, type FieldBaseProps } from './FieldShell'
import { ICON_STROKE } from '@/lib/icons'

export interface TextInputProps extends FieldBaseProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  leftIcon?: ReactNode
  trailing?: ReactNode
  inputClassName?: string
  ref?: Ref<HTMLInputElement>
}

export default function TextInput({
  label,
  required,
  helperText,
  error,
  disabled,
  readOnly,
  className,
  leftIcon,
  trailing,
  inputClassName,
  id: idProp,
  ref,
  ...rest
}: TextInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const helperId = `${id}-helper`
  const hasSupporting = Boolean(error ?? helperText)

  return (
    <FieldShell
      id={id}
      helperId={helperId}
      label={label}
      required={required}
      helperText={helperText}
      error={error}
      disabled={disabled}
      readOnly={readOnly}
      className={className}
      leading={leftIcon}
      trailing={
        trailing ??
        (readOnly ? <Lock strokeWidth={ICON_STROKE} className="size-[18px] text-neutral-400" aria-label="Campo bloqueado" /> : undefined)
      }
    >
      <input
        ref={ref}
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={hasSupporting ? helperId : undefined}
        className={[fieldControlClasses, 'h-full', inputClassName].filter(Boolean).join(' ')}
        {...rest}
      />
    </FieldShell>
  )
}
