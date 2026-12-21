import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Clock3, Flame, Trophy, ChevronDown, Check, LayoutGrid, X } from 'lucide-react'
import { categories, type Category, type Confession, type Sort } from '../types/domain'
import { useApp } from '../contexts/useApp'
import { Badge, Dialog } from '../components/ui/Primitives'
import { selectPosts } from '../utils/feed'
import { ConfessionCard } from '../components/confession/ConfessionCard'
import { DataGate, Empty } from '../components/feedback/States'

export function PostList({ list }: { list: Confession[] }) {
  const { t } = useApp()
  const [count, more] = useState(6)
  return (
    <div className="stack posts">
      {list.slice(0, count).map((p, i) => (
        <ConfessionCard key={p.id} post={p} order={i % 6} />
      ))}
      {list.length > count && (
        <button className="btn self-center min-w-44" onClick={() => more(count + 6)}>
          {t('more')}
          <ChevronDown size={16} />
        </button>
      )}
    </div>
  )
}

export function Feed({ exploring = false }: { exploring?: boolean }) {
  const { posts, t } = useApp()
  const [params, set] = useSearchParams()
  const term = (params.get('q') || '').trim().slice(0, 80)
  const category = categories.find((c) => c === params.get('category')) || ''
  const sort: Sort =
    (['latest', 'trending', 'top'] as const).find((s) => s === params.get('sort')) ??
    (exploring ? 'trending' : 'latest')
  const [anchor, open] = useState<HTMLElement | null>(null)
  const list = selectPosts(posts, { sort, category, term })
  function filter(name: 'sort' | 'category', value: Sort | Category | '') {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('all')
    set(next, { preventScrollReset: true })
    open(null)
  }
  const reset = () => set({}, { preventScrollReset: true })
  return (
    <section aria-label={t('feed')} className="feed">
      <div className="filter-line">
        <div className="sort" role="group" aria-label={t('sort')}>
          {(
            [
              ['latest', Clock3],
              ['trending', Flame],
              ['top', Trophy],
            ] as const
          ).map(([key, Icon]) => (
            <button key={key} aria-pressed={sort === key} onClick={() => filter('sort', key)}>
              <Icon size={18} />
              {t(key)}
            </button>
          ))}
        </div>
        <button
          className="filter-button"
          aria-haspopup="dialog"
          onClick={(e) => open(e.currentTarget)}
          aria-label={t('category') + ' · ' + t(category || 'allCategories')}
        >
          <LayoutGrid size={16} />
          <span className="truncate">{t(category || 'allCategories')}</span>
          <ChevronDown size={16} />
        </button>
      </div>
      <div className="category-scroll" role="group" aria-label={t('category')}>
        {(['', ...categories] as const).map((id) => (
          <button key={id} aria-pressed={id === category} onClick={() => filter('category', id)}>
            {id ? <Badge id={id} /> : t('all')}
          </button>
        ))}
      </div>
      {anchor && (
        <Dialog title={t('category')} close={() => open(null)} anchor={anchor} width={288}>
          {(['', ...categories] as const).map((id) => (
            <button
              key={id}
              className="menu-choice"
              aria-pressed={id === category}
              onClick={() => filter('category', id)}
            >
              {id ? <Badge id={id} iconOnly /> : <LayoutGrid size={18} />}
              {t(id || 'allCategories')}
              {category === id && <Check size={16} className="ml-auto" />}
            </button>
          ))}
        </Dialog>
      )}
      {(term || category) && (
        <div className="between small muted mb-3">
          <span className="wrap-anywhere" role="status">
            {list.length} {t('results')} {term && '“' + term + '”'}{' '}
            {category && ' · ' + t(category)}
          </span>
          <button className="inline-link" onClick={reset}>
            <X size={15} />
            {t('clear')}
          </button>
        </div>
      )}
      <DataGate>
        {list.length ? (
          <PostList key={params.toString()} list={list} />
        ) : (
          <Empty
            action={
              <button className="inline-link" onClick={reset}>
                {t('clearFilters')}
              </button>
            }
          />
        )}
      </DataGate>
    </section>
  )
}
