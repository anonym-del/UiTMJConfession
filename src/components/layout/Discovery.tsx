import { ArrowRight, TrendingUp, ShieldCheck, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../contexts/useApp'
import { categoryRepo } from '../../utils/feed'
import { Badge } from '../ui/Primitives'
import { visual } from '../../constants/visuals'
import { useId } from 'react'
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const id = useId()
  const high = Math.max(1, ...values)
  const points = values.map((n, i) => [i * 10, 25 - (n / high) * 21] as const)
  const path = points
    .map(([x, y], i) =>
      i
        ? 'C' + (x - 5) + ' ' + points[i - 1]![1] + ' ' + (x - 5) + ' ' + y + ' ' + x + ' ' + y
        : 'M' + x + ' ' + y,
    )
    .join(' ')
  return (
    <svg className="sparkline" width="62" height="32" viewBox="-1 0 62 32" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity=".32" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path + ' L60 32 H0Z'} fill={'url(#' + id + ')'} />
      <path d={path} stroke={color} strokeLinecap="round" strokeWidth="2" fill="none" />
    </svg>
  )
}
export function Discovery() {
  const { t, posts, status } = useApp()
  const popular = categoryRepo.summarize(posts, Date.now()).slice(0, 5)
  return (
    <aside className="discovery stack" aria-label={t('explore')}>
      <section className="panel trends">
        <h2 className="row">
          <TrendingUp size={21} className="accent" />
          {t('hotCategories')}
        </h2>
        {status === 'loading' ? (
          <div className="shimmer h-72 my-4" />
        ) : (
          <div className="trend-list">
            {popular.map(({ id, total, activity }) => (
              <Link to={'/explore?category=' + id} className="trend" key={id}>
                <Badge id={id} iconOnly />
                <div className="grow">
                  <strong>{t(id)}</strong>
                  <span className="block small muted">
                    {total} {t('stories')}
                  </span>
                </div>
                <span title={t('series')}>
                  <Sparkline color={visual[id][1]} values={activity} />
                </span>
              </Link>
            ))}
          </div>
        )}
        <Link className="inline-link" to="/explore?all=1">
          {t('allCategories')}
          <ArrowRight size={16} />
        </Link>
      </section>
      <section className="panel community">
        <h2 className="row">
          <ShieldCheck size={22} className="accent" />
          {t('community')}
        </h2>
        <p>{t('kind')}</p>
        <Link className="inline-link" to="/guidelines">
          {t('guidelines')}
          <ChevronRight size={16} />
        </Link>
      </section>
      <p className="fineprint">{t('independent')}</p>
    </aside>
  )
}
