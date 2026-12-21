import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ConfessionCard } from '../components/confession/ConfessionCard'
import { Thread } from '../features/Thread'
import { useApp } from '../contexts/useApp'
import { DataGate, Empty } from '../components/feedback/States'
import { PageTitle } from '../components/ui/PageTitle'
import { useEffect, useState } from 'react'
export default function Detail() {
  const { id } = useParams()
  const { t, posts, prefs } = useApp()
  const post = posts.find((p) => p.id === id)
  const [revealed, reveal] = useState(false)
  const [params] = useSearchParams()
  useEffect(() => {
    if (params.has('comments') && post?.id)
      document.getElementById('comments')?.scrollIntoView({ block: 'start' })
  }, [params, post?.id])
  const related = posts.filter((p) => p.id !== id && p.category === post?.category).slice(0, 2)
  return (
    <div className="stack">
      <PageTitle label="confession" />
      <DataGate>
        {!post ? (
          <Empty
            label="notFound"
            action={
              <Link className="inline-link" to="/">
                {t('home')}
              </Link>
            }
          />
        ) : (
          <>
            <ConfessionCard post={post} full onReveal={() => reveal(true)} />
            {(post.warning === 'none' || revealed || !prefs.hideWarnings) && <Thread post={post} />}
            {related.length > 0 && (
              <>
                <h2 className="text-lg mt-2">{t('related')}</h2>
                {related.map((p) => (
                  <ConfessionCard key={p.id} post={p} />
                ))}
              </>
            )}
          </>
        )}
      </DataGate>
    </div>
  )
}
