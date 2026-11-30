import { describe, expect, it } from 'vitest'
import type { Task, TaskDraft } from '../types/task'
import { addDaysLocal, isOverdue, todayLocalISO } from './dates'
import {
  addTask,
  computeStats,
  createDemoTasks,
  filterTasks,
  formatFoundCount,
  replaceTask,
  sortTasks,
  validateTaskDraft,
} from './taskHelpers'

const task = (overrides: Partial<Task>): Task => ({
  id: '1',
  title: 'Задача',
  assignee: 'Анна Соколова',
  dueDate: '2026-06-15',
  status: 'new',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  ...overrides,
})

const draft = (overrides: Partial<TaskDraft> = {}): TaskDraft => ({
  title: 'Подготовить отчет',
  assignee: 'Анна Соколова',
  dueDate: '2026-06-20',
  status: 'new',
  ...overrides,
})

describe('validateTaskDraft', () => {
  it('requires a trimmed title, assignee and a real date', () => {
    expect(validateTaskDraft(draft({ title: '  ', assignee: ' ', dueDate: '' }))).toMatchObject({
      title: expect.any(String),
      assignee: expect.any(String),
      dueDate: expect.any(String),
    })
    expect(validateTaskDraft(draft({ title: ' Я ' }))).toMatchObject({ title: expect.any(String) })
    expect(validateTaskDraft(draft({ title: 'я'.repeat(151) }))).toMatchObject({ title: expect.any(String) })
    expect(validateTaskDraft(draft({ dueDate: '2026-02-31' }))).toMatchObject({ dueDate: expect.any(String) })
    expect(validateTaskDraft(draft({ assignee: 'А' })).assignee).toBe('Имя сотрудника — не короче 2 символов')
    expect(validateTaskDraft(draft({ assignee: '' })).assignee).toBe('Укажите ответственного')
    expect(validateTaskDraft(draft({ title: '  Отчет  ' }))).toEqual({})
  })
})

describe('filterTasks', () => {
  const today = '2026-06-15'
  const tasks = [
    task({ id: 'a', assignee: 'Анна Соколова', status: 'new', dueDate: '2026-06-10' }),
    task({ id: 'b', assignee: 'Игорь Петров', status: 'in_progress', dueDate: '2026-06-15' }),
    task({ id: 'c', assignee: 'Анна Соколова', status: 'completed', dueDate: '2026-06-01' }),
    task({ id: 'd', assignee: 'Игорь Петров', status: 'completed', dueDate: '2026-06-20' }),
  ]

  it('filters by assignee', () => {
    expect(filterTasks(tasks, { assignee: 'Анна Соколова', status: 'all' }, today).map((item) => item.id)).toEqual([
      'a',
      'c',
    ])
    expect(filterTasks(tasks, { assignee: 'all', status: 'all' }, today)).toHaveLength(4)
  })

  it('filters by status, including overdue', () => {
    expect(filterTasks(tasks, { assignee: 'all', status: 'new' }, today).map((item) => item.id)).toEqual(['a'])
    expect(filterTasks(tasks, { assignee: 'all', status: 'in_progress' }, today).map((item) => item.id)).toEqual(['b'])
    expect(filterTasks(tasks, { assignee: 'all', status: 'completed' }, today).map((item) => item.id)).toEqual(['c', 'd'])
    expect(filterTasks(tasks, { assignee: 'all', status: 'overdue' }, today).map((item) => item.id)).toEqual(['a'])
  })

  it('combines assignee and status', () => {
    expect(
      filterTasks(tasks, { assignee: 'Анна Соколова', status: 'completed' }, today).map((item) => item.id),
    ).toEqual(['c'])
    expect(filterTasks(tasks, { assignee: 'Игорь Петров', status: 'overdue' }, today)).toEqual([])
  })
})

describe('sortTasks', () => {
  const today = '2026-06-15'

  it('puts overdue incomplete tasks first, then sorts by due date, createdAt and original index', () => {
    const tasks = [
      task({ id: 'later', dueDate: '2026-06-20', status: 'new', createdAt: '2026-06-02T00:00:00.000Z' }),
      task({ id: 'overdue-newer', dueDate: '2026-06-10', status: 'in_progress', createdAt: '2026-06-03T00:00:00.000Z' }),
      task({ id: 'completed-past', dueDate: '2026-06-01', status: 'completed', createdAt: '2026-06-01T00:00:00.000Z' }),
      task({ id: 'same-early', dueDate: '2026-06-18', status: 'new', createdAt: '2026-06-01T00:00:00.000Z' }),
      task({ id: 'same-late', dueDate: '2026-06-18', status: 'new', createdAt: '2026-06-04T00:00:00.000Z' }),
      task({ id: 'overdue-older', dueDate: '2026-06-08', status: 'new', createdAt: '2026-06-02T00:00:00.000Z' }),
      task({ id: 'tie-a', dueDate: '2026-06-19', status: 'new', createdAt: '2026-06-05T00:00:00.000Z' }),
      task({ id: 'tie-b', dueDate: '2026-06-19', status: 'new', createdAt: '2026-06-05T00:00:00.000Z' }),
    ]

    expect(sortTasks(tasks, today).map((item) => item.id)).toEqual([
      'overdue-older',
      'overdue-newer',
      'completed-past',
      'same-early',
      'same-late',
      'tie-a',
      'tie-b',
      'later',
    ])
  })

  it('does not float a completed past task into the overdue group', () => {
    const tasks = [
      task({ id: 'done', dueDate: '2026-06-01', status: 'completed' }),
      task({ id: 'today', dueDate: today, status: 'new' }),
      task({ id: 'late', dueDate: '2026-06-10', status: 'new' }),
    ]
    const sorted = sortTasks(tasks, today)
    expect(sorted.map((item) => item.id)).toEqual(['late', 'done', 'today'])
    expect(sorted.filter((item) => isOverdue(item, today)).map((item) => item.id)).toEqual(['late'])
  })
})

describe('task identity', () => {
  it('keeps the same id when a task is edited', () => {
    const original = task({ id: 'keep-me', title: 'Старое', createdAt: '2026-06-01T00:00:00.000Z' })
    const next = replaceTask([original], 'keep-me', draft({ title: 'Новое название' }), '2026-06-02T00:00:00.000Z')
    expect(next).toHaveLength(1)
    expect(next[0]?.id).toBe('keep-me')
    expect(next[0]?.title).toBe('Новое название')
    expect(next[0]?.createdAt).toBe(original.createdAt)
    expect(next[0]?.updatedAt).toBe('2026-06-02T00:00:00.000Z')
  })

  it('appends a new task instead of replacing the list', () => {
    const original = task({ id: 'existing' })
    const next = addTask([original], draft(), 'fresh', '2026-06-02T00:00:00.000Z')
    expect(next.map((item) => item.id)).toEqual(['existing', 'fresh'])
  })
})

describe('createDemoTasks', () => {
  it('builds a mixed schedule from the provided local day', () => {
    const now = new Date(2026, 5, 15, 9, 0, 0)
    const today = todayLocalISO(now)
    const tasks = createDemoTasks(now)
    expect(tasks).toHaveLength(8)
    expect(tasks.map((item) => item.title)).toEqual([
      'Подготовить еженедельный отчет',
      'Проверить документы по объекту',
      'Согласовать график работ',
      'Подготовить презентацию',
      'Обновить информацию по проекту',
      'Проверить выполнение поручений',
      'Подготовить материалы для совещания',
      'Согласовать сроки с подрядчиком',
    ])
    expect(tasks.filter((item) => item.status === 'new').length).toBeGreaterThan(1)
    expect(tasks.filter((item) => item.status === 'in_progress').length).toBeGreaterThan(1)
    expect(tasks.filter((item) => item.status === 'completed').length).toBeGreaterThan(0)
    expect(tasks.filter((item) => isOverdue(item, today))).toHaveLength(1)
    expect(tasks.some((item) => item.dueDate === today)).toBe(true)
    expect(tasks.some((item) => item.dueDate > today)).toBe(true)
    expect(tasks.some((item) => item.dueDate === addDaysLocal(today, -6) && item.status === 'completed')).toBe(true)
    expect(computeStats(tasks, today)).toMatchObject({ total: 8, overdue: 1 })
  })
})

describe('formatFoundCount', () => {
  it('uses Russian plural forms', () => {
    expect(formatFoundCount(1)).toBe('Найдено: 1 задача')
    expect(formatFoundCount(2)).toBe('Найдено: 2 задачи')
    expect(formatFoundCount(5)).toBe('Найдено: 5 задач')
    expect(formatFoundCount(11)).toBe('Найдено: 11 задач')
    expect(formatFoundCount(21)).toBe('Найдено: 21 задача')
  })
})
