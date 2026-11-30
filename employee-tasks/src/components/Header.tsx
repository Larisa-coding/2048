import { ClipboardList, HardDrive } from 'lucide-react'
import controls from '../styles/controls.module.css'
import styles from './Header.module.css'

interface HeaderProps {
  onAdd: () => void
}

export const Header = ({ onAdd }: HeaderProps) => {
  const handleAdd = () => onAdd()

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.mark} aria-hidden="true">
          <ClipboardList size={22} strokeWidth={1.75} />
        </div>
        <div>
          <h1 className={styles.title}>Задачи сотрудников</h1>
          <p className={styles.subtitle}>Управление задачами и контроль сроков</p>
          <p className={styles.note}>
            <HardDrive size={14} strokeWidth={1.75} aria-hidden="true" />
            Данные сохраняются в этом браузере
          </p>
        </div>
      </div>
      <button type="button" className={`${controls.btn} ${controls.btnPrimary}`} onClick={handleAdd}>
        + Добавить задачу
      </button>
    </header>
  )
}
