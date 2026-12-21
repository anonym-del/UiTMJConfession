import { Link, useSearchParams } from 'react-router-dom'
import { Clock3, MessagesSquare, TrendingUp } from 'lucide-react'
import { Feed } from '../features/Feed'
import { SearchBox } from '../components/navigation/SearchBox'
import { Badge } from '../components/ui/Primitives'
import { useApp } from '../contexts/useApp'
import { categoryRepo } from '../utils/feed'
export default function Explore() {
  const { t, posts, history, clearHistory } = useApp()
  const [params] = useSearchParams()
  const popular = categoryRepo.summarize(posts, Date.now())
  const featured = posts
    .filter((p) => p.warning === 'none')
    .sort((a, b) => b.commentCount - a.commentCount)
    .slice(0, 2)
  const browsing = !params.get('q') && !params.get('category')
  return (
    <>
      <div className="stack">
        <h1 className="text-2xl">{t('explore')}</h1>
        <div className="mobile-search">
          <SearchBox />
        </div>
        {browsing && (
          <>
            {history.length > 0 && (
              <section>
                <div className="between">
                  <h2>{t('recent')}</h2>
                  <button className="inline-link" onClick={clearHistory}>
                    {t('clear')}
                  </button>
                </div>
                <div className="row flex-wrap">
                  {history.map((q) => (
                    <Link className="btn max-w-full" key={q} to={'?q=' + encodeURIComponent(q)}>
                      <Clock3 size={15} />
                      <span className="truncate">{q}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section className="panel pad">
              <h2 className="row mb-4">
                <TrendingUp className="accent" size={19} />
                {t('hotCategories')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {popular.map(({ id }) => (
                  <Link className="explore-badge" key={id} to={'?category=' + id}>
                    <Badge id={id} />
                  </Link>
                ))}
              </div>
            </section>
            {featured.length > 0 && (
              <section>
                <h2 className="row mb-3">
                  <MessagesSquare size={19} className="accent" />
                  {t('featured')}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {featured.map((p) => (
                    <Link className="panel feature" key={p.id} to={'/post/' + p.id}>
                      <Badge id={p.category} />
                      <strong className="line-clamp-2 mt-2 wrap-anywhere">
                        {p.title || p.body}
                      </strong>
                      <span className="small muted">
                        {p.commentCount} {t('comments')}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
      <Feed exploring />
    </>
  )
}
