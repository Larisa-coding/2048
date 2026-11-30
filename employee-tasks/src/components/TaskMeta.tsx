import { AlertTriangle, ChevronDown } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { STATUS_LABELS, TASK_STATUSES, isTaskStatus, type TaskStatus } from '../types/task'
import { cx } from '../utils/cx'
import styles from './TaskMeta.module.css'

const STATUS_CLASS: Record<TaskStatus, string> = {
  new: styles.statusNew,
  in_progress: styles.statusProgress,
  completed: styles.statusDone,
}

interface StatusSelectProps {
  status: TaskStatus
  label: string
  onChange: (status: TaskStatus) => void
}

export const StatusSelect = ({ status, label, onChange }: StatusSelectProps) => {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    if (!isTaskStatus(value)) return
    onChange(value)
  }

  return (
    <div className={cx(styles.wrap, STATUS_CLASS[status])}>
      <select className={styles.select} value={status} aria-label={label} onChange={handleChange}>
        {TASK_STATUSES.map((value) => (
          <option key={value} value={value}>
            {STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      <ChevronDown className={styles.chevron} size={14} aria-hidden="true" />
    </div>
  )
}

export const OverdueBadge = () => (
  <span className={styles.badge}>
    <AlertTriangle size={13} strokeWidth={1.75} aria-hidden="true" />
    Просрочено
  </span>
)
