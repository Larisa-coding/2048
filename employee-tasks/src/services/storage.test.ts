import { describe, expect, it } from 'vitest'
import type { Task } from '../types/task'
import { createDemoTasks } from '../utils/taskHelpers'
import { STORAGE_KEY, loadTasks, saveTasks, type KeyValueStorage } from './storage'

const memory = (initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } => {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value
    },
  }
}

const task = (overrides: Partial<Task> = {}): Task => ({
  id: 'saved-1',
  title: 'Сохранённая задача',
  assignee: 'Анна Соколова',
  dueDate: '2026-07-01',
  status: 'new',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  ...overrides,
})

describe('storage', () => {
  const now = new Date(2026, 5, 15, 12, 0, 0)

  it('seeds demo tasks when the key is missing and writes them', () => {
    const storage = memory()
    const loaded = loadTasks(storage, now)
    expect(loaded.seeded).toBe(true)
    expect(loaded.tasks).toEqual(createDemoTasks(now))
    expect(loaded.notice).toBeNull()
    expect(JSON.parse(storage.data[STORAGE_KEY] ?? 'null')).toHaveLength(8)
  })

  it('restores saved tasks and does not replace them with demo data', () => {
    const stored = [task(), task({ id: 'saved-2', title: 'Вторая' })]
    const raw = JSON.stringify(stored)
    const storage = memory({ [STORAGE_KEY]: raw })
    const loaded = loadTasks(storage, now)
    expect(loaded.seeded).toBe(false)
    expect(loaded.tasks).toEqual(stored)
    expect(storage.data[STORAGE_KEY]).toBe(raw)

    const roundTrip = loadTasks(storage, now)
    expect(roundTrip.tasks).toEqual(stored)
  })

  it('does not reseed when the key exists and the value is an empty array', () => {
    const storage = memory({ [STORAGE_KEY]: '[]' })
    const loaded = loadTasks(storage, now)
    expect(loaded.seeded).toBe(false)
    expect(loaded.tasks).toEqual([])
    expect(loaded.notice).toBeNull()
    expect(storage.data[STORAGE_KEY]).toBe('[]')
  })

  it('does not throw or overwrite corrupt JSON', () => {
    const storage = memory({ [STORAGE_KEY]: '{oops' })
    expect(() => loadTasks(storage, now)).not.toThrow()
    const loaded = loadTasks(storage, now)
    expect(loaded.tasks).toEqual([])
    expect(loaded.seeded).toBe(false)
    expect(loaded.notice).toMatch(/повреждены/)
    expect(storage.data[STORAGE_KEY]).toBe('{oops')
  })

  it('does not overwrite a non-array JSON value', () => {
    const storage = memory({ [STORAGE_KEY]: '{"id":"1"}' })
    const loaded = loadTasks(storage, now)
    expect(loaded.tasks).toEqual([])
    expect(storage.data[STORAGE_KEY]).toBe('{"id":"1"}')
  })

  it('keeps valid tasks from a partially broken array without rewriting storage', () => {
    const valid = task()
    const raw = JSON.stringify([valid, { id: 5 }, null])
    const storage = memory({ [STORAGE_KEY]: raw })
    const loaded = loadTasks(storage, now)
    expect(loaded.tasks).toEqual([valid])
    expect(storage.data[STORAGE_KEY]).toBe(raw)
  })

  it('returns a Russian message when saving fails and leaves the previous value', () => {
    const storage = memory({ [STORAGE_KEY]: '[]' })
    storage.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    const notice = saveTasks([task()], storage)
    expect(notice).toMatch(/Не удалось сохранить/)
    expect(notice).not.toMatch(/QuotaExceededError|Error:/)
    expect(storage.data[STORAGE_KEY]).toBe('[]')
  })

  it('returns a Russian message when reading fails', () => {
    const storage: KeyValueStorage = {
      getItem: () => {
        throw new Error('SecurityError: denied')
      },
      setItem: () => {
        throw new Error('should not write')
      },
    }
    const loaded = loadTasks(storage, now)
    expect(loaded.tasks).toEqual([])
    expect(loaded.seeded).toBe(false)
    expect(loaded.notice).toMatch(/Не удалось прочитать/)
    expect(loaded.notice).not.toMatch(/SecurityError/)
  })

  it('saves and loads the same task payload', () => {
    const storage = memory()
    const tasks = [task({ title: '  Проверить  '.trim(), status: 'in_progress' })]
    expect(saveTasks(tasks, storage)).toBeNull()
    expect(loadTasks(storage, now).tasks).toEqual(tasks)
  })
})
