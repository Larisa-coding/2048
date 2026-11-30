import { useCallback, useRef, useState } from 'react'
import { loadTasks, saveTasks } from '../services/storage'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import { addTask, createId, removeTaskById, replaceStatus, replaceTask } from '../utils/taskHelpers'

export const useTasks = () => {
  const [loaded] = useState(loadTasks)
  const [tasks, setTasks] = useState(loaded.tasks)
  const [notice, setNotice] = useState<string | null>(loaded.notice)
  const tasksRef = useRef(loaded.tasks)

  const commit = useCallback((next: Task[]) => {
    tasksRef.current = next
    setTasks(next)
    setNotice(saveTasks(next))
  }, [])

  const add = useCallback(
    (draft: TaskDraft) => {
      commit(addTask(tasksRef.current, draft, createId(), new Date().toISOString()))
    },
    [commit],
  )

  const update = useCallback(
    (id: string, draft: TaskDraft) => {
      commit(replaceTask(tasksRef.current, id, draft, new Date().toISOString()))
    },
    [commit],
  )

  const changeStatus = useCallback(
    (id: string, status: TaskStatus) => {
      commit(replaceStatus(tasksRef.current, id, status, new Date().toISOString()))
    },
    [commit],
  )

  const remove = useCallback(
    (id: string) => {
      commit(removeTaskById(tasksRef.current, id))
    },
    [commit],
  )

  const clearAll = useCallback(() => {
    commit([])
  }, [commit])

  const dismissNotice = useCallback(() => {
    setNotice(null)
  }, [])

  return { tasks, ready: true, notice, dismissNotice, add, update, changeStatus, remove, clearAll }
}
