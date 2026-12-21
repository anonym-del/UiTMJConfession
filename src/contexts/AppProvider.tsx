import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from 'react'
import { CircleCheck, TriangleAlert, X } from 'lucide-react'
import { AppContext, type AppState } from './useApp'
import type { Snapshot, CommunityRepository } from '../services/contracts'
import { ServiceError } from '../services/contracts'
import {
  preferences,
  put,
  readChoices,
  readIds,
  readHistory,
  readDraft,
  clearLocal,
} from '../services/local'
import { translate, type Key } from '../i18n'
import { toggleReaction, withReaction } from '../utils/feed'
import { hasText } from '../utils/validation'
import type { Reaction } from '../types/domain'

export function AppProvider({
  children,
  repo,
}: {
  children: ReactNode
  repo: CommunityRepository
}) {
  const [prefs, setPrefs] = useState(preferences.read)
  const [data, setData] = useState<Snapshot>({
    user: { id: 'local', name: '', avatar: 4 },
    posts: [],
    notifications: [],
  })
  const [status, setStatus] = useState<AppState['status']>('loading')
  const [refresh, retry] = useState(0)
  const [choices, choose] = useState<Record<string, Reaction | undefined>>(readChoices)
  const [saved, save] = useState(() => readIds('bookmarks'))
  const [seen, mark] = useState(() => readIds('read'))
  const [history, setHistory] = useState(() => readHistory(prefs.keepHistory))
  const [draft, editDraft] = useState(() => readDraft(prefs.keepDraft))
  const [draftStored, stored] = useState(prefs.keepDraft)
  const [message, setMessage] = useState<{ key: Key }>()
  // Each key keeps its last server-confirmed state while newer taps are sent in order.
  const pending = useRef(new Map<string, { tail: Promise<void>; restore: () => void }>())
  const t = useCallback((id: Key) => translate(prefs.language, id), [prefs.language])
  const toast = useCallback((key: Key) => setMessage({ key }), [])
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(undefined), 3400)
    return () => clearTimeout(id)
  }, [message])
  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = prefs.language
    root.dataset.theme = prefs.theme
    root.dataset.motion = prefs.reduced ? 'reduce' : 'system'
    root.dataset.density = prefs.compact ? 'compact' : 'comfortable'
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', prefs.theme === 'dark' ? '#0c0c13' : '#f5f5fb')
  }, [prefs])
  useEffect(() => {
    const abort = new AbortController()
    setStatus('loading')
    repo
      .load(abort.signal)
      .then((snapshot) => {
        if (abort.signal.aborted) return
        setData(snapshot)
        setStatus(snapshot.posts.length ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!abort.signal.aborted) setStatus('error')
      })
    return () => abort.abort()
  }, [repo, refresh])
  useEffect(() => {
    const saving = prefs.keepDraft && hasText(draft)
    const ok = put('draft', saving ? draft : null)
    stored(saving && ok)
    if (saving && !ok) toast('storageFailed')
  }, [prefs.keepDraft, draft, toast])
  useEffect(() => {
    if (!put('history', prefs.keepHistory ? history : null) && prefs.keepHistory)
      toast('storageFailed')
  }, [prefs.keepHistory, history, toast])
  useEffect(() => {
    put(
      'choices',
      Object.fromEntries(Object.entries(choices).filter(([id]) => id.startsWith('demo-'))),
    )
  }, [choices])
  useEffect(() => {
    if (
      !put(
        'bookmarks',
        saved.filter((id) => id.startsWith('demo-')),
      ) &&
      saved.length
    )
      toast('storageFailed')
  }, [saved, toast])
  useEffect(() => {
    put('read', seen)
  }, [seen])
  const posts = useMemo(
    () => data.posts.map((p) => withReaction(p, choices[p.id])),
    [data.posts, choices],
  )
  const alerts = data.notifications
    .filter((n) => prefs.showActivity || n.kind === 'announcement')
    .map((n) => ({ ...n, read: n.read || seen.includes(n.id) }))
  const update: AppState['update'] = (patch) => {
    const next = { ...prefs, ...patch }
    if (!preferences.write(next)) toast('storageFailed')
    setPrefs(next)
  }
  function optimistic(
    key: string,
    apply: () => void,
    write: () => Promise<void>,
    restore: () => void,
    confirm: () => void = apply,
  ) {
    const queue = pending.current.get(key) ?? { tail: Promise.resolve(), restore }
    pending.current.set(key, queue)
    apply()
    const task = queue.tail
      .then(write)
      .then(() => {
        queue.restore = confirm
      })
      .catch(() => {
        if (queue.tail === task) {
          queue.restore()
          toast('saveFailed')
        }
      })
      .finally(() => {
        if (queue.tail === task) pending.current.delete(key)
      })
    queue.tail = task
  }
  const toggleSave: AppState['toggleSave'] = (id) => {
    const on = !saved.includes(id)
    const set = (active: boolean) =>
      save((old) => (active ? [id, ...old.filter((v) => v !== id)] : old.filter((v) => v !== id)))
    optimistic(
      'b' + id,
      () => {
        set(on)
        toast(on ? 'bookmarked' : 'unbookmarked')
      },
      () => repo.bookmark({ postId: id, saved: on }),
      () => set(!on),
      () => set(on),
    )
  }
  const react: AppState['react'] = (post, choice) => {
    const { id } = post
    const old = choices[id]
    const next = toggleReaction(old, choice)
    const set = (value: Reaction | undefined) => choose((v) => ({ ...v, [id]: value }))
    void optimistic(
      'r' + id,
      () => set(next),
      () => repo.react({ postId: id, value: next ?? null }),
      () => set(old),
    )
  }
  const read: AppState['read'] = (id) => {
    const ids = alerts.filter((n) => !n.read && (!id || n.id === id)).map((n) => n.id)
    if (!ids.length) return
    void optimistic(
      'read' + id,
      () => mark((v) => [...v, ...ids]),
      () => repo.markRead(ids),
      () => mark((v) => v.filter((x) => !ids.includes(x))),
    )
  }
  const report: AppState['report'] = async (data) => {
    try {
      const receipt = await repo.report(data)
      toast(receipt.status === 'simulated' ? 'reportDemo' : 'queued')
      return true
    } catch (e) {
      toast(e instanceof ServiceError && e.reason === 'rateLimited' ? 'slowDown' : 'saveFailed')
      return false
    }
  }
  const create: AppState['create'] = async (input) => {
    const post = await repo.create(input)
    setData((old) => ({ ...old, posts: [post, ...old.posts] }))
    setStatus('ready')
    return post
  }
  const value: AppState = {
    prefs,
    update,
    me: data.user,
    t,
    posts,
    alerts,
    status,
    retry: () => retry((i) => i + 1),
    repo,
    read,
    saved,
    toggleSave,
    choices,
    react,
    report,
    create,
    commentAdded: (postId) =>
      setData((v) => ({
        ...v,
        posts: v.posts.map((p) =>
          p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p,
        ),
      })),
    history,
    remember: (q) => {
      const clean = q.trim().slice(0, 80)
      if (clean) setHistory((v) => [clean, ...v.filter((x) => x !== clean)].slice(0, 5))
    },
    clearHistory: () => setHistory([]),
    draft,
    editDraft,
    draftStored,
    toast,
    reset: () => {
      if (clearLocal()) {
        window.history.replaceState(null, '', window.location.pathname + '#/')
        window.location.reload()
      } else toast('storageFailed')
    },
  }
  return (
    <AppContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="toast-zone" role="status">
        {message && (
          <div className="toast panel">
            {' '}
            {['storageFailed', 'slowDown', 'saveFailed'].includes(message.key) ? (
              <TriangleAlert size={19} className="danger" />
            ) : (
              <CircleCheck size={19} className="accent" />
            )}
            {t(message.key)}
            <button aria-label={t('close')} className="icon" onClick={() => setMessage(undefined)}>
              <X size={17} />
            </button>
          </div>
        )}
      </div>
    </AppContext.Provider>
  )
}
