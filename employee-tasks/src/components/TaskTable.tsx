import { Pencil, Trash2 } from 'lucide-react'
import type { Task, TaskStatus } from '../types/task'
import { formatRuDate, isOverdue } from '../utils/dates'
import { cx } from '../utils/cx'
import controls from '../styles/controls.module.css'
import { OverdueBadge, StatusSelect } from './TaskMeta'
import styles from './TaskTable.module.css'

interface TaskTableProps {
  tasks: Task[]
  today: string
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onStatusChange: (id: string, status: TaskStatus) => void
}

export const TaskTable = ({ tasks, today, onEdit, onDelete, onStatusChange }: TaskTableProps) => (
  <div className={styles.wrap}>
    <table className={styles.table}>
      <caption className="srOnly">Список задач</caption>
      <thead>
        <tr>
          <th scope="col">Задача</th>
          <th scope="col">Ответственный</th>
          <th scope="col">Срок</th>
          <th scope="col">Статус</th>
          <th scope="col">Действия</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => {
          const overdue = isOverdue(task, today)
          const dueToday = task.dueDate === today
          return (
            <tr
              key={task.id}
              className={cx(overdue && styles.overdue)}
              data-testid="task-row"
              data-overdue={overdue ? 'true' : 'false'}
            >
              <td>
                <div className={styles.titleCell}>
                  <p className={styles.title}>{task.title}</p>
                  {overdue ? <OverdueBadge /> : null}
                </div>
              </td>
              <td>{task.assignee}</td>
              <td>
                <div className={cx(styles.due, overdue && styles.dueOverdue)}>
                  <span>{formatRuDate(task.dueDate)}</span>
                  {overdue ? <span className={styles.hint}>срок прошёл</span> : null}
                  {dueToday && !overdue ? <span className={styles.today}>сегодня</span> : null}
                </div>
              </td>
              <td>
                <StatusSelect
                  status={task.status}
                  label={`Статус задачи ${task.title}`}
                  onChange={(status) => onStatusChange(task.id, status)}
                />
              </td>
              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={controls.iconBtn}
                    aria-label={`Редактировать задачу ${task.title}`}
                    onClick={() => onEdit(task)}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`${controls.iconBtn} ${controls.iconBtnDanger}`}
                    aria-label={`Удалить задачу ${task.title}`}
                    onClick={() => onDelete(task)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
)
