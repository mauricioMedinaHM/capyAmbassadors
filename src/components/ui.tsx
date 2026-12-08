import { useId, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react'
import { Burst } from './icons'

type Variant = 'primary' | 'secondary' | 'inverse'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  small?: boolean
  icon?: ReactNode
  /** Plays Capy's three-stroke burst over the corner. */
  burst?: boolean
}

export function Button({ variant = 'secondary', small, icon, burst, className, children, ...rest }: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, small && 'btn--small', className].filter(Boolean).join(' ')
  return (
    <button type="button" className={classes} data-burst={burst || undefined} {...rest}>
      {icon}
      {children}
      <Burst className="burst" />
    </button>
  )
}

interface SegmentedOption<T extends string> {
  value: T
  label: string
  icon?: ReactNode
  /** Show the icon alone; the label stays for assistive tech. */
  iconOnly?: boolean
}

interface SegmentedProps<T extends string> {
  legend: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
}

/** Capy's pill toggle: a radio group with a sliding black thumb. */
export function Segmented<T extends string>({ legend, value, options, onChange }: SegmentedProps<T>) {
  const name = useId()
  const index = Math.max(0, options.findIndex((o) => o.value === value))
  const style = { '--count': options.length, '--index': index } as CSSProperties
  return (
    <div className="segmented" role="radiogroup" aria-label={legend} style={style}>
      <span className="segmented__thumb" aria-hidden="true" />
      {options.map((option) => (
        <label key={option.value} className="segmented__item">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.icon}
          {option.iconOnly ? <span className="visually-hidden">{option.label}</span> : option.label}
        </label>
      ))}
    </div>
  )
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'prefix'> {
  label: string
  optional?: boolean
  value: string
  onChange: (value: string) => void
  prefix?: ReactNode
  hint?: ReactNode
  error?: ReactNode
}

export function TextField({ label, optional, value, onChange, prefix, hint, error, ...rest }: TextFieldProps) {
  const id = useId()
  const noteId = `${id}-note`
  const input = (
    <input
      id={id}
      className="input"
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? noteId : undefined}
      autoComplete="off"
      spellCheck={false}
      {...rest}
    />
  )
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {optional ? ' (optional)' : ''}
      </label>
      {prefix ? (
        <div className="input-wrap">
          <span className="input-wrap__prefix" aria-hidden="true">
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
      {error ? (
        <p id={noteId} className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
