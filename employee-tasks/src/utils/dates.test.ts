import { describe, expect, it } from 'vitest'
import { addDaysLocal, formatLocalDate, isOverdue, isValidISODate, todayLocalISO } from './dates'

describe('calendar dates', () => {
  it('rejects impossible and non-ISO dates', () => {
    expect(isValidISODate('2026-02-31')).toBe(false)
    expect(isValidISODate('2026-13-01')).toBe(false)
    expect(isValidISODate('31.01.2026')).toBe(false)
    expect(isValidISODate('2026-1-1')).toBe(false)
    expect(isValidISODate('2024-02-29')).toBe(true)
    expect(isValidISODate('2026-02-28')).toBe(true)
  })

  it('adds days from calendar parts, including month and year edges', () => {
    expect(addDaysLocal('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDaysLocal('2024-03-01', -1)).toBe('2024-02-29')
    expect(addDaysLocal('2026-01-01', -1)).toBe('2025-12-31')
    expect(addDaysLocal('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysLocal('2026-06-15', 0)).toBe('2026-06-15')
  })

  it('formats a local Date with local calendar getters', () => {
    expect(formatLocalDate(new Date(2026, 0, 2, 0, 30))).toBe('2026-01-02')
  })
})

describe('overdue', () => {
  const today = '2026-06-15'

  it('marks an incomplete task overdue only when the due date is strictly before today', () => {
    expect(isOverdue({ dueDate: '2026-06-14', status: 'new' }, today)).toBe(true)
    expect(isOverdue({ dueDate: '2026-06-14', status: 'in_progress' }, today)).toBe(true)
    expect(isOverdue({ dueDate: '2026-06-16', status: 'new' }, today)).toBe(false)
  })

  it('does not treat a completed task as overdue', () => {
    expect(isOverdue({ dueDate: '2026-06-01', status: 'completed' }, today)).toBe(false)
    expect(isOverdue({ dueDate: '2020-01-01', status: 'completed' }, today)).toBe(false)
  })

  it('does not treat a task due today as overdue', () => {
    expect(isOverdue({ dueDate: today, status: 'new' }, today)).toBe(false)
    expect(isOverdue({ dueDate: today, status: 'in_progress' }, today)).toBe(false)
  })

  it('uses the local calendar today when today is omitted', () => {
    const localToday = todayLocalISO()
    expect(isOverdue({ dueDate: localToday, status: 'new' })).toBe(false)
    expect(isOverdue({ dueDate: addDaysLocal(localToday, -1), status: 'in_progress' })).toBe(true)
    expect(isOverdue({ dueDate: addDaysLocal(localToday, -1), status: 'completed' })).toBe(false)
  })
})
