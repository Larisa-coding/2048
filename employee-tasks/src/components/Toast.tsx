import { X } from 'lucide-react'
import styles from './Toast.module.css'

export interface ToastMessage {
  id: string
  text: string
}

interface ToastProps {
  toasts: ToastMessage[]
  onDismiss: (id: string) => void
}

export const ToastViewport = ({ toasts, onDismiss }: ToastProps) => {
  if (toasts.length === 0) return null

  return (
    <div className={styles.viewport} aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast} role="status">
          <span>{toast.text}</span>
          <button type="button" className={styles.close} aria-label="Закрыть уведомление" onClick={() => onDismiss(toast.id)}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
