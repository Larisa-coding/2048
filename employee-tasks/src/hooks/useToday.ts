import { useEffect, useState } from 'react'
import { todayLocalISO } from '../utils/dates'

export const useToday = (): string => {
  const [today, setToday] = useState(() => todayLocalISO())

  useEffect(() => {
    const update = () => setToday(todayLocalISO())
    const timer = window.setInterval(update, 60_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return today
}
