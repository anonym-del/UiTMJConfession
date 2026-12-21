import { CheckCheck, Heart, MessageCircle, Radio, Megaphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../contexts/useApp'
import { PageTitle } from '../components/ui/PageTitle'
import { DataGate, Empty } from '../components/feedback/States'
import { TimeAgo } from '../components/ui/TimeAgo'
const icons = {
  reactionNotice: Heart,
  replyNotice: MessageCircle,
  activityNotice: Radio,
  announcement: Megaphone,
}
export default function Notifications() {
  const { alerts, read, t } = useApp()
  return (
    <div className="stack">
      <PageTitle label="notifications" />
      <div className="between flex-wrap">
        <p className="muted small">{t('demoAlerts')}</p>
        <button
          className="inline-link"
          disabled={alerts.every((a) => a.read)}
          onClick={() => read()}
        >
          <CheckCheck size={18} />
          {t('markRead')}
        </button>
      </div>
      <DataGate>
        <div className="stack">
          {alerts.length ? (
            alerts.map((a) => {
              const Icon = icons[a.kind]
              return (
                <Link
                  className={'panel alert-link ' + (a.read ? '' : 'is-new')}
                  key={a.id}
                  to={a.postId ? '/post/' + a.postId : '/guidelines'}
                  onClick={() => read(a.id)}
                >
                  <span className="alert-icon">
                    <Icon size={21} />
                  </span>
                  <div className="grow">
                    <p>{t(a.kind)}</p>
                    <div className="row small muted mt-1">
                      <TimeAgo time={a.createdAt} />
                      {!a.read && <b className="accent">{t('unread')}</b>}
                    </div>
                  </div>
                </Link>
              )
            })
          ) : (
            <Empty label="noAlerts" />
          )}
        </div>
      </DataGate>
    </div>
  )
}
