import type { TaskStatus } from '../types/task'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export const isValidISODate = (value: string): boolean => {
  const match = ISO_DATE.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return false

  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const todayLocalISO = (now = new Date()): string => formatLocalDate(now)

export const addDaysLocal = (isoDate: string, days: number): string => {
  const match = ISO_DATE.exec(isoDate)
  if (!match) return isoDate

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  date.setDate(date.getDate() + days)
  return formatLocalDate(date)
}

export const formatRuDate = (isoDate: string): string => {
  if (!isValidISODate(isoDate)) return isoDate
  const [year, month, day] = isoDate.split('-')
  return `${day}.${month}.${year}`
}

export const isOverdue = (
  task: { dueDate: string; status: TaskStatus },
  today = todayLocalISO(),
): boolean => {
  if (task.status === 'completed') return false
  if (!isValidISODate(task.dueDate) || !isValidISODate(today)) return false
  return task.dueDate < today
}
