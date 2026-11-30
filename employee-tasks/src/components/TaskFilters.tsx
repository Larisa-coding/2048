import type { ChangeEvent, MouseEvent } from 'react'
import { ALL_ASSIGNEES, STATUS_FILTERS, isStatusFilter, type StatusFilter } from '../types/task'
import { formatFoundCount } from '../utils/taskHelpers'
import { cx } from '../utils/cx'
import controls from '../styles/controls.module.css'
import styles from './TaskFilters.module.css'

interface TaskFiltersProps {
  assignees: string[]
  assignee: string
  status: StatusFilter
  foundCount: number
  onAssigneeChange: (assignee: string) => void
  onStatusChange: (status: StatusFilter) => void
  onReset: () => void
}

export const TaskFilters = ({
  assignees,
  assignee,
  status,
  foundCount,
  onAssigneeChange,
  onStatusChange,
  onReset,
}: TaskFiltersProps) => {
  const options = assignee !== ALL_ASSIGNEES && !assignees.includes(assignee) ? [assignee, ...assignees] : assignees
  const filtersActive = assignee !== ALL_ASSIGNEES || status !== 'all'

  const handleAssigneeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onAssigneeChange(event.target.value)
  }

  const handleStatusClick = (event: MouseEvent<HTMLButtonElement>) => {
    const value = event.currentTarget.dataset.status ?? ''
    if (isStatusFilter(value)) onStatusChange(value)
  }

  const handleReset = () => onReset()

  return (
    <div className={styles.bar}>
      <label className={styles.assignee}>
        <span className={styles.caption}>Сотрудник</span>
        <select
          className={`${controls.select} ${styles.assigneeSelect}`}
          aria-label="Фильтр по сотруднику"
          value={assignee}
          onChange={handleAssigneeChange}
        >
          <option value={ALL_ASSIGNEES}>Все сотрудники</option>
          {options.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.segment} role="group" aria-label="Фильтр по статусу">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={cx(styles.chip, status === item.value && styles.chipActive)}
            aria-pressed={status === item.value}
            data-status={item.value}
            onClick={handleStatusClick}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.meta}>
        <p className={styles.count} aria-live="polite">
          {formatFoundCount(foundCount)}
        </p>
        <button
          type="button"
          className={`${controls.btn} ${controls.btnGhost} ${styles.reset}`}
          onClick={handleReset}
          disabled={!filtersActive}
        >
          Сбросить фильтры
        </button>
      </div>
    </div>
  )
}
