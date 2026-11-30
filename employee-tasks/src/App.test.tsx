import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './services/storage'
import type { Task } from './types/task'

const byTitle = (title: string) => screen.getAllByTestId('task-row').find((row) => row.textContent?.includes(title))

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows demo tasks on first launch and keeps them after reload', async () => {
    const first = render(<App />)
    expect(await screen.findByTestId('stat-total')).toHaveTextContent('8')
    expect(screen.getByTestId('stat-newCount')).toHaveTextContent('3')
    expect(screen.getByTestId('stat-inProgress')).toHaveTextContent('3')
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('1')
    expect(screen.getByRole('heading', { name: 'Задачи сотрудников' })).toBeInTheDocument()
    expect(screen.getByText('Управление задачами и контроль сроков')).toBeInTheDocument()
    expect(screen.getByText('Данные сохраняются в этом браузере')).toBeInTheDocument()

    const overdue = byTitle('Подготовить еженедельный отчет')
    const dueToday = byTitle('Проверить документы по объекту')
    const completedPast = byTitle('Обновить информацию по проекту')
    expect(overdue).toHaveAttribute('data-overdue', 'true')
    expect(within(overdue as HTMLElement).getByText('Просрочено')).toBeInTheDocument()
    expect(dueToday).toHaveAttribute('data-overdue', 'false')
    expect(dueToday).toHaveTextContent('сегодня')
    expect(completedPast).toHaveAttribute('data-overdue', 'false')
    expect(within(completedPast as HTMLElement).queryByText('Просрочено')).not.toBeInTheDocument()

    const stored = localStorage.getItem(STORAGE_KEY)
    first.unmount()
    localStorage.setItem(STORAGE_KEY, stored ?? '')
    render(<App />)
    expect(await screen.findByTestId('stat-total')).toHaveTextContent('8')
    expect(screen.getAllByText('Подготовить еженедельный отчет').length).toBeGreaterThan(0)
  })

  it('filters by assignee and status together', async () => {
    render(<App />)
    expect(await screen.findByText('Найдено: 8 задач')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Фильтр по сотруднику'), { target: { value: 'Елена Кузнецова' } })
    expect(screen.getByText('Найдено: 1 задача')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Выполненные' }))
    expect(screen.getByText('Найдено: 1 задача')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Фильтр по сотруднику'), { target: { value: 'Анна Соколова' } })
    expect(screen.getByText('Найдено: 0 задач')).toBeInTheDocument()
    expect(screen.getByText('Нет задач по выбранным фильтрам')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Сбросить фильтры' })[0] as HTMLElement)
    expect(screen.getByText('Найдено: 8 задач')).toBeInTheDocument()
  })

  it('changes status from the list, edits in place and deletes after confirmation', async () => {
    render(<App />)
    expect(await screen.findByTestId('stat-overdue')).toHaveTextContent('1')

    const before = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Task[]
    const target = before.find((item) => item.title === 'Подготовить еженедельный отчет')
    expect(target).toBeDefined()

    fireEvent.change(screen.getAllByLabelText('Статус задачи Подготовить еженедельный отчет')[0] as HTMLElement, {
      target: { value: 'completed' },
    })
    expect(screen.getByTestId('stat-overdue')).toHaveTextContent('0')
    expect(byTitle('Подготовить еженедельный отчет')).toHaveAttribute('data-overdue', 'false')

    fireEvent.click(screen.getAllByRole('button', { name: 'Редактировать задачу Подготовить презентацию' })[0] as HTMLElement)
    fireEvent.change(screen.getByLabelText(/Название/), { target: { value: 'Обновлённая презентация' } })
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить задачу' }))

    expect(screen.getByRole('status')).toHaveTextContent('Изменения сохранены')
    const edited = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Task[]
    expect(edited).toHaveLength(8)
    expect(edited.find((item) => item.title === 'Обновлённая презентация')?.id).toBe(
      before.find((item) => item.title === 'Подготовить презентацию')?.id,
    )
    expect(edited.find((item) => item.id === target?.id)?.status).toBe('completed')

    fireEvent.click(screen.getAllByRole('button', { name: 'Удалить задачу Обновлённая презентация' })[0] as HTMLElement)
    expect(screen.getByText('Вы действительно хотите удалить эту задачу?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Отмена' }))
    expect(screen.getAllByText('Обновлённая презентация').length).toBeGreaterThan(0)

    fireEvent.click(screen.getAllByRole('button', { name: 'Удалить задачу Обновлённая презентация' })[0] as HTMLElement)
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(screen.queryByText('Обновлённая презентация')).not.toBeInTheDocument()
    expect(screen.getByText('Задача удалена')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(7)
  })

  it('blocks an invalid create and then adds a task', async () => {
    render(<App />)
    expect(await screen.findByTestId('stat-total')).toHaveTextContent('8')

    fireEvent.click(screen.getByRole('button', { name: '+ Добавить задачу' }))
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить задачу' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Введите название — не короче 2 символов')).toBeInTheDocument()
    expect(screen.getByText('Укажите ответственного')).toBeInTheDocument()
    expect(screen.getByText('Укажите срок')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Название/), { target: { value: 'Собрать статус проекта' } })
    fireEvent.change(screen.getByLabelText(/Ответственный/), { target: { value: '__new__' } })
    fireEvent.change(screen.getByLabelText('Имя нового сотрудника'), { target: { value: 'Павел Ильин' } })
    fireEvent.change(screen.getByLabelText(/Срок/), { target: { value: '2026-12-15' } })
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить задачу' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Задача добавлена')).toBeInTheDocument()
    expect(screen.getByTestId('stat-total')).toHaveTextContent('9')
    expect(screen.getByLabelText('Фильтр по сотруднику')).toHaveTextContent('Павел Ильин')

    fireEvent.change(screen.getByLabelText('Фильтр по сотруднику'), { target: { value: 'Павел Ильин' } })
    expect(screen.getByText('Найдено: 1 задача')).toBeInTheDocument()
  })

  it('does not reseed after all tasks are deleted', async () => {
    const view = render(<App />)
    expect(await screen.findByTestId('stat-total')).toHaveTextContent('8')

    fireEvent.click(screen.getByRole('button', { name: 'Удалить все задачи' }))
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(screen.getByText('Пока нет задач')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')

    view.unmount()
    render(<App />)
    expect(await screen.findByText('Пока нет задач')).toBeInTheDocument()
    expect(screen.queryByText('Подготовить еженедельный отчет')).not.toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('starts empty for an existing empty key and for corrupt JSON', async () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    const empty = render(<App />)
    expect(await screen.findByText('Пока нет задач')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
    empty.unmount()

    localStorage.setItem(STORAGE_KEY, '{bad')
    render(<App />)
    expect(await screen.findByText('Пока нет задач')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/повреждены/)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{bad')
  })
})
