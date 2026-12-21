import { useLocation, Link, useSearchParams } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { Avatar } from '../components/ui/Primitives'
import { PageTitle } from '../components/ui/PageTitle'
import { Appearance, Privacy } from './Settings'
import { PostList } from '../features/Feed'
import { DataGate, Empty } from '../components/feedback/States'
import { totalReactions } from '../utils/feed'
export default function Profile() {
  const { me, t, posts, saved, choices } = useApp()
  const onlySaved = useLocation().pathname === '/saved'
  const [params, set] = useSearchParams()
  const tab = onlySaved ? 'saved' : params.get('tab') || 'mine'
  const mine = posts.filter((p) => p.author.id === me.id)
  const list = tab === 'saved' ? posts.filter((p) => saved.includes(p.id)) : mine
  const stats = [
    mine.length,
    mine.reduce((s, p) => s + totalReactions(p), 0),
    Object.values(choices).filter(Boolean).length,
  ]
  return (
    <div className="stack">
      <PageTitle label={onlySaved ? 'saved' : 'profile'} />
      {!onlySaved && (
        <>
          <section className="panel pad stack">
            <div className="row gap-4">
              <Avatar index={me.avatar} size={68} />
              <div>
                <h2 className="text-xl">{me.name}</h2>
                <p className="row small accent mt-1">
                  <ShieldCheck size={16} />
                  {t('anonymous')}
                </p>
              </div>
            </div>
            <p className="muted text-sm">{t('profileDemo')}</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {(['myPosts', 'received', 'given'] as const).map((k, i) => (
                <div key={k} className="stat">
                  <b className="text-xl block">{stats[i]}</b>
                  <span className="small muted">{t(k)}</span>
                </div>
              ))}
            </div>
          </section>
          <div className="split-buttons profile-tabs">
            {(['mine', 'saved', 'settings'] as const).map((k) => (
              <button
                key={k}
                aria-pressed={tab === k}
                onClick={() => set({ tab: k }, { preventScrollReset: true })}
              >
                {t(k)}
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 'settings' ? (
        <>
          <Appearance />
          <Privacy />
        </>
      ) : (
        <DataGate>
          {list.length ? (
            <PostList list={list} />
          ) : (
            <Empty
              label={tab === 'saved' ? 'nothingSaved' : 'noResults'}
              action={
                <Link to="/" className="inline-link">
                  {t('home')}
                </Link>
              }
            />
          )}
        </DataGate>
      )}
    </div>
  )
}
