import { useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Header } from './components/Header'
import { StatsCards } from './components/StatsCards'
import { TaskFilters } from './components/TaskFilters'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { ToastViewport, type ToastMessage } from './components/Toast'
import { useTasks } from './hooks/useTasks'
import { useToday } from './hooks/useToday'
import { ALL_ASSIGNEES, type StatusFilter, type Task, type TaskDraft } from './types/task'
import styles from './App.module.css'
import { computeStats, createId, filterTasks, listAssignees, sortTasks } from './utils/taskHelpers'

type FormState = { mode: 'create' } | { mode: 'edit'; task: Task } | null
type ConfirmState = { type: 'delete'; task: Task } | { type: 'delete-all' } | null

const App = () => {
  const { tasks, ready, notice, dismissNotice, add, update, changeStatus, remove, clearAll } = useTasks()
  const today = useToday()
  const [assignee, setAssignee] = useState(ALL_ASSIGNEES)
  const [status, setStatus] = useState<StatusFilter>('all')
  const [form, setForm] = useState<FormState>(null)
  const [confirm, setConfirm] = useState<ConfirmState>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const timers = useRef<number[]>([])

  useEffect(() => {
    const bucket = timers.current
    return () => {
      bucket.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const assignees = listAssignees(tasks)
  const visible = sortTasks(filterTasks(tasks, { assignee, status }, today), today)
  const stats = computeStats(tasks, today)

  const pushToast = (text: string) => {
    const id = createId()
    setToasts((current) => [...current, { id, text }].slice(-3))
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, 3400)
    timers.current.push(timer)
  }

  const handleDismissToast = (id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }

  const handleAdd = () => setForm({ mode: 'create' })
  const handleEdit = (task: Task) => setForm({ mode: 'edit', task })
  const handleDeleteRequest = (task: Task) => setConfirm({ type: 'delete', task })
  const handleClearRequest = () => setConfirm({ type: 'delete-all' })
  const handleCloseForm = () => setForm(null)
  const handleCloseConfirm = () => setConfirm(null)
  const handleResetFilters = () => {
    setAssignee(ALL_ASSIGNEES)
    setStatus('all')
  }

  const handleSubmit = (draft: TaskDraft) => {
    if (form?.mode === 'edit') {
      update(form.task.id, draft)
      pushToast('Изменения сохранены')
    } else {
      add(draft)
      pushToast('Задача добавлена')
    }
    setForm(null)
  }

  const handleConfirm = () => {
    if (!confirm) return
    if (confirm.type === 'delete') {
      remove(confirm.task.id)
      pushToast('Задача удалена')
    } else {
      clearAll()
      handleResetFilters()
      pushToast('Все задачи удалены')
    }
    setConfirm(null)
  }

  if (!ready) {
    return (
      <main className={styles.loading} aria-live="polite">
        Загрузка задач…
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <Header onAdd={handleAdd} />

      {notice ? (
        <div className={styles.notice} role="alert">
          <p>{notice}</p>
          <button type="button" className={styles.noticeClose} onClick={dismissNotice}>
            Закрыть
          </button>
        </div>
      ) : null}

      <StatsCards stats={stats} />
      <TaskFilters
        assignees={assignees}
        assignee={assignee}
        status={status}
        foundCount={visible.length}
        onAssigneeChange={setAssignee}
        onStatusChange={setStatus}
        onReset={handleResetFilters}
      />
      <TaskList
        tasks={visible}
        totalCount={tasks.length}
        assignee={assignee}
        status={status}
        today={today}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        onStatusChange={changeStatus}
        onAdd={handleAdd}
        onResetFilters={handleResetFilters}
      />

      {tasks.length > 0 ? (
        <footer className={styles.footer}>
          <button type="button" className={styles.quiet} onClick={handleClearRequest}>
            Удалить все задачи
          </button>
        </footer>
      ) : null}

      {form ? (
        <TaskForm
          mode={form.mode}
          initial={form.mode === 'edit' ? form.task : undefined}
          employees={assignees}
          onCancel={handleCloseForm}
          onSubmit={handleSubmit}
        />
      ) : null}

      {confirm ? (
        <ConfirmDialog
          title={confirm.type === 'delete' ? 'Удаление задачи' : 'Очистка списка'}
          message={
            confirm.type === 'delete'
              ? 'Вы действительно хотите удалить эту задачу?'
              : 'Удалить все задачи? Список останется пустым, демонстрационные данные не вернутся.'
          }
          detail={confirm.type === 'delete' ? confirm.task.title : undefined}
          confirmLabel="Удалить"
          onCancel={handleCloseConfirm}
          onConfirm={handleConfirm}
        />
      ) : null}

      <ToastViewport toasts={toasts} onDismiss={handleDismissToast} />
    </main>
  )
}

export default App
