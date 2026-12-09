import { useId, useState, type ChangeEvent, type Ref, type TextareaHTMLAttributes } from 'react'
import FieldShell, { fieldControlClasses, type FieldBaseProps } from './FieldShell'

export interface TextareaProps extends FieldBaseProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  /** Exibe contador de caracteres quando `maxLength` está definido. */
  showCounter?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

export default function Textarea({
  label,
  required,
  helperText,
  error,
  disabled,
  readOnly,
  className,
  showCounter = true,
  maxLength,
  rows = 4,
  id: idProp,
  value,
  defaultValue,
  onChange,
  ref,
  ...rest
}: TextareaProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const helperId = `${id}-helper`
  const [innerLength, setInnerLength] = useState(String(defaultValue ?? '').length)
  const length = value !== undefined ? String(value).length : innerLength

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setInnerLength(event.target.value.length)
    onChange?.(event)
  }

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
      multiline
      counter={showCounter && maxLength ? `${length}/${maxLength}` : undefined}
    >
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || helperText ? helperId : undefined}
        className={`${fieldControlClasses} resize-y self-stretch`}
        {...rest}
      />
    </FieldShell>
  )
}
