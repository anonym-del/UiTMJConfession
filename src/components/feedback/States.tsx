import { Ghost, CloudOff, RefreshCw } from 'lucide-react'
import { useApp } from '../../contexts/useApp'
import type { Key } from '../../i18n'
import type { ReactNode } from 'react'
export function Skeleton() {
  const { t } = useApp()
  return (
    <div className="stack" aria-busy="true" role="status">
      <span className="sr-only">{t('loading')}</span>
      {[1, 2].map((i) => (
        <div className="panel pad space-y-5" key={i}>
          <div className="row">
            <div className="shimmer size-11 rounded-full" />
            <div className="shimmer h-5 w-1/3" />
          </div>
          <div className="shimmer h-6 w-2/3" />
          <div className="shimmer h-16" />
          <div className="shimmer h-4 w-1/3" />
        </div>
      ))}
    </div>
  )
}
export function Empty({ label = 'noResults', action }: { label?: Key; action?: ReactNode }) {
  const { t } = useApp()
  return (
    <div className="panel pad text-center space-y-3" role="status">
      <Ghost className="mx-auto accent mt-3" size={38} />
      <h2>{t(label)}</h2>
      {action}
    </div>
  )
}
export function Failure({ retry }: { retry: () => void }) {
  const { t } = useApp()
  return (
    <div className="panel pad text-center space-y-4" role="alert">
      <CloudOff size={32} className="mx-auto danger" />
      <p>{t('failed')}</p>
      <button className="btn" onClick={retry}>
        <RefreshCw size={16} />
        {t('retry')}
      </button>
    </div>
  )
}
export function DataGate({ children }: { children: ReactNode }) {
  const { status, retry, t } = useApp()
  if (status === 'loading') return <Skeleton />
  if (status === 'error') return <Failure retry={retry} />
  if (status === 'empty')
    return (
      <Empty
        label="emptyFeed"
        action={
          <button className="inline-link" onClick={retry}>
            {'↻ '}
            {t('reloadDemo')}
          </button>
        }
      />
    )
  return children
}
