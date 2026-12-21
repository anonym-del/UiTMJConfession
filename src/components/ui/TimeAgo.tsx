import { useApp } from '../../contexts/useApp'
import { useEffect, useState } from 'react'
export function TimeAgo({ time }: { time: number }) {
  const { prefs, t } = useApp()
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])
  const mins = Math.floor((now - time) / 60000)
  const [n, key] =
    mins < 60
      ? ([mins, 'mins'] as const)
      : mins < 1440
        ? ([Math.floor(mins / 60), 'hours'] as const)
        : ([Math.floor(mins / 1440), 'days'] as const)
  return (
    <time
      dateTime={new Date(time).toISOString()}
      title={new Date(time).toLocaleString(prefs.language)}
    >
      {mins <= 0 ? t('now') : n + ' ' + t(key)}
    </time>
  )
}
