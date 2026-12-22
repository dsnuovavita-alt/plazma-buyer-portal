import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, X } from 'lucide-react'

interface Props {
  kind: 'demo' | 'payer' | 'stages'
  label: ReactNode
  title: string
  children: ReactNode | ((close: () => void) => ReactNode)
}

export function Disclosure({ kind, label, title, children }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const id = useId()

  const close = useCallback(() => {
    setOpen(false)
    document.getElementById(`${id}-button`)?.focus({ preventScroll: true })
  }, [id])

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  return (
    <div ref={root} className={`disclosure disclosure--${kind}`}>
      <button
        id={`${id}-button`}
        type="button"
        className="disclosure-toggle"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {label}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <section id={id} aria-labelledby={`${id}-title`} className="flyout">
          <div className="flyout-head flex items-center justify-between gap-2">
            <h2 id={`${id}-title`} className="text-base font-semibold">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Закрыть"
              onClick={close}
              className="close-button grid place-items-center"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          {typeof children === 'function' ? children(close) : children}
        </section>
      )}
    </div>
  )
}
