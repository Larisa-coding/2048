import type { Task, TaskStatus } from '../types/task'
import { isTaskStatus } from '../types/task'
import { isValidISODate } from '../utils/dates'
import { createDemoTasks } from '../utils/taskHelpers'

export const STORAGE_KEY = 'tasks-employees-app-v1'

const READ_ERROR = 'Не удалось прочитать данные браузера. Можно продолжить работу, но сохранение может быть недоступно.'
const WRITE_ERROR = 'Не удалось сохранить данные: хранилище браузера недоступно или переполнено.'
const CORRUPT_ERROR = 'Сохранённые данные повреждены. Показан пустой список — можно продолжить работу.'

export interface KeyValueStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export interface LoadedTasks {
  tasks: Task[]
  seeded: boolean
  notice: string | null
}

const toTask = (value: unknown): Task | null => {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (typeof record.id !== 'string' || record.id.trim() === '') return null
  if (typeof record.title !== 'string' || typeof record.assignee !== 'string') return null
  if (typeof record.dueDate !== 'string' || !isValidISODate(record.dueDate)) return null
  if (!isTaskStatus(record.status)) return null
  if (typeof record.createdAt !== 'string' || typeof record.updatedAt !== 'string') return null

  const status: TaskStatus = record.status
  return {
    id: record.id.trim(),
    title: record.title.trim(),
    assignee: record.assignee.trim(),
    dueDate: record.dueDate,
    status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

const readRaw = (storage: KeyValueStorage): { raw: string | null; failed: boolean } => {
  try {
    return { raw: storage.getItem(STORAGE_KEY), failed: false }
  } catch {
    return { raw: null, failed: true }
  }
}

const writeRaw = (storage: KeyValueStorage, value: string): string | null => {
  try {
    storage.setItem(STORAGE_KEY, value)
    return null
  } catch {
    return WRITE_ERROR
  }
}

export const loadTasks = (storage: KeyValueStorage = localStorage, now = new Date()): LoadedTasks => {
  const { raw, failed } = readRaw(storage)
  if (failed) {
    return { tasks: [], seeded: false, notice: READ_ERROR }
  }

  if (raw === null) {
    const tasks = createDemoTasks(now)
    const notice = writeRaw(storage, JSON.stringify(tasks))
    return { tasks, seeded: true, notice }
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return { tasks: [], seeded: false, notice: CORRUPT_ERROR }
    }

    const tasks = parsed.map(toTask).filter((task): task is Task => task !== null)
    const droppedEverything = parsed.length > 0 && tasks.length === 0
    return {
      tasks,
      seeded: false,
      notice: droppedEverything ? CORRUPT_ERROR : null,
    }
  } catch {
    return { tasks: [], seeded: false, notice: CORRUPT_ERROR }
  }
}

export const saveTasks = (tasks: readonly Task[], storage: KeyValueStorage = localStorage): string | null =>
  writeRaw(storage, JSON.stringify(tasks))
