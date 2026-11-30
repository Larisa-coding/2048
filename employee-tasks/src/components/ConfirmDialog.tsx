import { AlertTriangle } from 'lucide-react'
import { useId } from 'react'
import { useDialog } from '../hooks/useDialog'
import controls from '../styles/controls.module.css'
import styles from './ConfirmDialog.module.css'

interface ConfirmDialogProps {
  title: string
  message: string
  detail?: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}

export const ConfirmDialog = ({ title, message, detail, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) => {
  const titleId = useId()
  const messageId = useId()
  const dialogRef = useDialog(onCancel)

  return (
    <div className={styles.overlay}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
      >
        <div className={styles.icon} aria-hidden="true">
          <AlertTriangle size={18} />
        </div>
        <h2 id={titleId} className={styles.heading}>
          {title}
        </h2>
        <p id={messageId} className={styles.message}>
          {message}
        </p>
        {detail ? <p className={styles.detail}>{detail}</p> : null}
        <div className={styles.actions}>
          <button type="button" className={`${controls.btn} ${controls.btnGhost}`} onClick={onCancel} data-autofocus="true">
            Отмена
          </button>
          <button type="button" className={`${controls.btn} ${controls.btnDanger}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
