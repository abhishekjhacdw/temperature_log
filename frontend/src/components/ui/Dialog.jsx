// Provides an accessible modal shell with prototype actions.
import { Button } from './Button'

export function Dialog({
  cancelLabel = 'Cancel',
  children,
  onCancel,
  onClose,
  onPrimary,
  primaryLabel,
  title,
}) {
  const close = onClose || onCancel

  return (
    <div aria-labelledby="dialog-title" aria-modal="true" className="card panel-surface" role="dialog">
      <div className="topbar-actions">
        <h3 className="card-title" id="dialog-title">
          {title}
        </h3>
        <Button aria-label="Close" onClick={close} variant="icon">
          ×
        </Button>
      </div>
      <div>{children}</div>
      <div className="topbar-actions">
        <Button onClick={onCancel} variant="secondary">
          {cancelLabel}
        </Button>
        <Button onClick={onPrimary} variant="primary">
          {primaryLabel}
        </Button>
      </div>
    </div>
  )
}
