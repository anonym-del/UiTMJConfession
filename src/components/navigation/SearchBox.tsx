import { Search, X, Clock3, ArrowUpRight } from 'lucide-react'
import { useEffect, useState, type RefObject } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../contexts/useApp'
import { useDebounce } from '../../hooks/useDebounce'
import { selectPosts } from '../../utils/feed'
import { IconButton } from '../ui/Primitives'
export function SearchBox({ inputRef }: { inputRef?: RefObject<HTMLInputElement | null> }) {
  const { posts, t, remember, history, clearHistory, prefs } = useApp()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const q = (params.get('q') || '').slice(0, 80)
  const [value, set] = useState(q)
  const [open, show] = useState(false)
  const term = useDebounce(value.trim())
  const navigate = useNavigate()
  useEffect(() => {
    set(q)
    show(false)
  }, [q, pathname])
  const matches = term ? selectPosts(posts, { sort: 'latest', category: '', term }).slice(0, 4) : []
  function go(query: string, path?: string) {
    const trimmed = query.trim()
    if (trimmed) remember(trimmed)
    set(trimmed)
    show(false)
    navigate(path || '/explore' + (trimmed ? '?q=' + encodeURIComponent(trimmed) : ''))
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
  return (
    <form
      className="searchbox"
      role="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          show(false)
          e.currentTarget.querySelector('input')?.blur()
        }
      }}
      onSubmit={(e) => {
        e.preventDefault()
        go(value)
      }}
    >
      <Search size={20} aria-hidden />
      <input
        type="search"
        name="q"
        autoComplete="off"
        ref={inputRef}
        aria-label={t('search')}
        placeholder={t('searchPlaceholder')}
        value={value}
        maxLength={80}
        onFocus={() => show(true)}
        onChange={(e) => {
          set(e.target.value)
          show(true)
        }}
      />
      {value ? (
        <IconButton label={t('clear')} onClick={() => go('')}>
          <X size={17} />
        </IconButton>
      ) : (
        <kbd aria-hidden>/</kbd>
      )}
      {open && (term || history.length > 0) && (
        <div className="suggestions panel">
          {term ? (
            <>
              {matches.map((p) => (
                <button
                  type="button"
                  className="menu-choice"
                  key={p.id}
                  onClick={() => go(term, '/post/' + p.id)}
                >
                  <Search size={15} />
                  <span className="truncate">
                    {p.warning !== 'none' && prefs.hideWarnings ? t(p.warning) : p.title || p.body}
                  </span>
                </button>
              ))}
              <button className="menu-choice accent">
                <ArrowUpRight size={17} />
                {t('viewResults')}
              </button>
            </>
          ) : (
            <>
              <div className="between small px-3">
                <b>{t('recent')}</b>
                <button type="button" className="inline-link" onClick={clearHistory}>
                  {t('clear')}
                </button>
              </div>
              {history.map((query) => (
                <button type="button" className="menu-choice" key={query} onClick={() => go(query)}>
                  <Clock3 size={16} />
                  <span className="truncate">{query}</span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </form>
  )
}
