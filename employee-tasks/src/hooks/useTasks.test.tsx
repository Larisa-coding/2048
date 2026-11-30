import { StrictMode } from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY } from '../services/storage'
import type { Task } from '../types/task'
import { useTasks } from './useTasks'

const task = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Проверить документы по объекту',
  assignee: 'Игорь Петров',
  dueDate: '2026-08-01',
  status: 'new',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  ...overrides,
})

describe('useTasks', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('seeds when the key is missing and survives a strict remount', async () => {
    const { result } = renderHook(() => useTasks(), {
      wrapper: ({ children }) => <StrictMode>{children}</StrictMode>,
    })
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.tasks).toHaveLength(8)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(8)
  })

  it('does not reseed an existing empty array, including after refresh', async () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    const first = renderHook(() => useTasks())
    await waitFor(() => expect(first.result.current.ready).toBe(true))
    expect(first.result.current.tasks).toEqual([])

    act(() => first.result.current.clearAll())
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
    first.unmount()

    const second = renderHook(() => useTasks())
    await waitFor(() => expect(second.result.current.ready).toBe(true))
    expect(second.result.current.tasks).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('edits the same id, changes status and deletes without creating tasks', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([task(), task({ id: 'task-2', title: 'Вторая' })]))
    const { result } = renderHook(() => useTasks())
    await waitFor(() => expect(result.current.ready).toBe(true))

    act(() => {
      result.current.update('task-1', {
        title: 'Новое название',
        assignee: 'Мария Лебедева',
        dueDate: '2026-08-02',
        status: 'in_progress',
      })
    })

    expect(result.current.tasks).toHaveLength(2)
    expect(result.current.tasks[0]).toMatchObject({
      id: 'task-1',
      title: 'Новое название',
      assignee: 'Мария Лебедева',
      status: 'in_progress',
      createdAt: '2026-06-01T00:00:00.000Z',
    })

    act(() => result.current.changeStatus('task-1', 'completed'))
    expect(result.current.tasks[0]?.status).toBe('completed')

    act(() => result.current.remove('task-2'))
    expect(result.current.tasks.map((item) => item.id)).toEqual(['task-1'])

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Task[]
    expect(stored).toHaveLength(1)
    expect(stored[0]?.id).toBe('task-1')
    expect(stored[0]?.status).toBe('completed')
  })

  it('shows an empty list for corrupt JSON and does not throw', async () => {
    localStorage.setItem(STORAGE_KEY, '{bad')
    const { result } = renderHook(() => useTasks())
    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.tasks).toEqual([])
    expect(result.current.notice).toMatch(/повреждены/)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{bad')
  })
})
