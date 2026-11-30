import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../types/task'
import { replaceTask } from '../utils/taskHelpers'
import { TaskForm } from './TaskForm'

const employees = ['Анна Соколова', 'Игорь Петров']

describe('TaskForm', () => {
  it('blocks empty title, missing assignee and missing date without closing the form', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onCancel = vi.fn()
    render(<TaskForm mode="create" employees={employees} onSubmit={onSubmit} onCancel={onCancel} />)

    await user.type(screen.getByLabelText(/Название/), ' А ')
    await user.click(screen.getByRole('button', { name: 'Сохранить задачу' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/Название/)).toHaveValue(' А ')
    expect(screen.getByText('Введите название — не короче 2 символов')).toBeInTheDocument()
    expect(screen.getByText('Укажите ответственного')).toBeInTheDocument()
    expect(screen.getByText('Укажите срок')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Название/), { target: { value: 'Готовый заголовок' } })
    fireEvent.change(screen.getByLabelText(/Срок/), { target: { value: '2026-12-01' } })
    expect(screen.queryByText('Введите название — не короче 2 символов')).not.toBeInTheDocument()
    expect(screen.queryByText('Укажите срок')).not.toBeInTheDocument()
    expect(screen.getByText('Укажите ответственного')).toBeInTheDocument()
  })

  it('submits once and can add a new employee', () => {
    const onSubmit = vi.fn()
    render(<TaskForm mode="create" employees={employees} onSubmit={onSubmit} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText(/Название/), { target: { value: 'Подготовить справку' } })
    fireEvent.change(screen.getByLabelText(/Ответственный/), { target: { value: '__new__' } })
    fireEvent.change(screen.getByLabelText('Имя нового сотрудника'), { target: { value: '  Ольга Новикова  ' } })
    fireEvent.change(screen.getByLabelText(/Срок/), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText('Статус'), { target: { value: 'in_progress' } })

    const form = screen.getByRole('dialog').querySelector('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form as HTMLFormElement)
    fireEvent.submit(form as HTMLFormElement)

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Подготовить справку',
      assignee: 'Ольга Новикова',
      dueDate: '2026-12-01',
      status: 'in_progress',
    })
  })

  it('closes on Escape and on Отмена', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    const { unmount } = render(
      <TaskForm mode="create" employees={employees} onSubmit={vi.fn()} onCancel={onCancel} />,
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(1)

    unmount()
    onCancel.mockClear()
    render(<TaskForm mode="create" employees={employees} onSubmit={vi.fn()} onCancel={onCancel} />)
    await user.click(screen.getByRole('button', { name: 'Отмена' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('keeps the edited task id in the parent list', () => {
    const original: Task = {
      id: 'same-id',
      title: 'Старое название',
      assignee: 'Анна Соколова',
      dueDate: '2026-09-01',
      status: 'new',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    }
    let tasks = [original]
    render(
      <TaskForm
        mode="edit"
        initial={original}
        employees={employees}
        onCancel={vi.fn()}
        onSubmit={(draft) => {
          tasks = replaceTask(tasks, original.id, draft, '2026-06-03T00:00:00.000Z')
        }}
      />,
    )

    expect(screen.getByLabelText(/Название/)).toHaveValue('Старое название')
    expect(screen.getByLabelText(/Ответственный/)).toHaveValue('Анна Соколова')
    fireEvent.change(screen.getByLabelText(/Название/), { target: { value: 'Новое название' } })
    fireEvent.submit(screen.getByRole('dialog').querySelector('form') as HTMLFormElement)

    expect(tasks).toHaveLength(1)
    expect(tasks[0]?.id).toBe('same-id')
    expect(tasks[0]?.title).toBe('Новое название')
    expect(tasks[0]?.createdAt).toBe(original.createdAt)
  })
})
