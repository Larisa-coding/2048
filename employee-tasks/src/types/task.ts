export const TASK_STATUSES = ['new', 'in_progress', 'completed'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]

export type StatusFilter = 'all' | TaskStatus | 'overdue'

export interface Task {
  id: string
  title: string
  assignee: string
  dueDate: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
}

export interface TaskDraft {
  title: string
  assignee: string
  dueDate: string
  status: TaskStatus
}

export interface TaskFieldErrors {
  title?: string
  assignee?: string
  dueDate?: string
  status?: string
}

export interface TaskStats {
  total: number
  newCount: number
  inProgress: number
  overdue: number
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  completed: 'Выполнена',
}

export const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'new', label: 'Новые' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'completed', label: 'Выполненные' },
  { value: 'overdue', label: 'Просроченные' },
]

export const ALL_ASSIGNEES = 'all'

export const isTaskStatus = (value: unknown): value is TaskStatus =>
  value === 'new' || value === 'in_progress' || value === 'completed'

export const isStatusFilter = (value: string): value is StatusFilter =>
  value === 'all' || value === 'overdue' || isTaskStatus(value)
