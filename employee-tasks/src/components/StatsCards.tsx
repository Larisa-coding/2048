import { AlarmClock, CircleDot, ListTodo, LoaderCircle } from 'lucide-react'
import type { TaskStats } from '../types/task'
import { cx } from '../utils/cx'
import styles from './StatsCards.module.css'

interface StatsCardsProps {
  stats: TaskStats
}

const cards = [
  { key: 'total', label: 'Всего задач', icon: ListTodo, tone: 'neutral' },
  { key: 'newCount', label: 'Новые', icon: CircleDot, tone: 'neutral' },
  { key: 'inProgress', label: 'В работе', icon: LoaderCircle, tone: 'progress' },
  { key: 'overdue', label: 'Просрочено', icon: AlarmClock, tone: 'overdue' },
] as const

export const StatsCards = ({ stats }: StatsCardsProps) => (
  <section className={styles.grid} aria-label="Сводка по задачам">
    {cards.map((card) => {
      const Icon = card.icon
      const value = stats[card.key]
      const highlighted = card.key === 'overdue' && value > 0
      return (
        <article
          key={card.key}
          className={cx(styles.card, highlighted && styles.cardOverdue)}
          aria-label={`${card.label}: ${value}`}
        >
          <div className={cx(styles.icon, styles[card.tone])}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className={styles.value} data-testid={`stat-${card.key}`}>
            {value}
          </p>
          <p className={styles.label}>{card.label}</p>
        </article>
      )
    })}
  </section>
)
