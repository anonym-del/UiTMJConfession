import { useState } from 'react'
import { reasons, type Reason } from '../../types/domain'
import { Dialog } from '../ui/Primitives'
import { useApp } from '../../contexts/useApp'
export function ReportDialog({
  postId,
  commentId,
  close,
}: {
  postId: string
  commentId?: string
  close: () => void
}) {
  const { t, report } = useApp()
  const [reason, choose] = useState<Reason>('harassment')
  const [busy, send] = useState(false)
  const [error, fail] = useState(false)
  return (
    <Dialog title={t('report')} close={close}>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          send(true)
          if (await report({ postId, commentId, reason })) close()
          else fail(true)
          send(false)
        }}
      >
        <p className="muted text-sm">{t('reportWarning')}</p>
        <label>
          {t('reason')}
          <select
            className="field mt-2"
            value={reason}
            onChange={(e) => choose(reasons.find((k) => k === e.target.value) ?? 'harassment')}
          >
            {reasons.map((k) => (
              <option key={k} value={k}>
                {t(k)}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="danger">
            {t('saveFailed')}
          </p>
        )}
        <div className="row flex-wrap">
          <button type="button" className="btn" onClick={close}>
            {t('cancel')}
          </button>
          <button disabled={busy} className="cta grow">
            {t('simulate')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
