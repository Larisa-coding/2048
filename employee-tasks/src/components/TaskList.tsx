import type { StatusFilter, Task, TaskStatus } from '../types/task'
import { TaskCard } from './TaskCard'
import { TaskTable } from './TaskTable'
import styles from './TaskList.module.css'

interface TaskListProps {
  tasks: Task[]
  totalCount: number
  assignee: string
  status: StatusFilter
  today: string
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onStatusChange: (id: string, status: TaskStatus) => void
  onAdd: () => void
  onResetFilters: () => void
}

export const TaskList = ({
  tasks,
  totalCount,
  assignee,
  status,
  today,
  onEdit,
  onDelete,
  onStatusChange,
  onAdd,
  onResetFilters,
}: TaskListProps) => {
  if (tasks.length === 0 && totalCount === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Пока нет задач</p>
        <p className={styles.emptyText}>Добавьте задачу, чтобы следить за сроками и ответственными.</p>
        <button type="button" className={styles.emptyAction} onClick={onAdd}>
          + Добавить задачу
        </button>
      </div>
    )
  }

  if (tasks.length === 0 && assignee !== 'all' && status === 'all') {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>У сотрудника {assignee} нет задач</p>
        <p className={styles.emptyText}>Сбросьте фильтры или выберите другого сотрудника.</p>
        <button type="button" className={styles.emptyAction} onClick={onResetFilters}>
          Сбросить фильтры
        </button>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Нет задач по выбранным фильтрам</p>
        <p className={styles.emptyText}>Сбросьте фильтры или выберите другие условия.</p>
        <button type="button" className={styles.emptyAction} onClick={onResetFilters}>
          Сбросить фильтры
        </button>
      </div>
    )
  }

  return (
    <div>
      <TaskTable tasks={tasks} today={today} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
      <div className={styles.cards}>
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            today={today}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </div>
  )
}
