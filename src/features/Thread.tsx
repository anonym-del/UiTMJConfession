import { useEffect, useRef, useState } from 'react'
import { Flag, Send, X, CornerDownRight } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { Avatar, IconButton } from '../components/ui/Primitives'
import { TimeAgo } from '../components/ui/TimeAgo'
import { Failure } from '../components/feedback/States'
import { ReportDialog } from '../components/confession/ReportDialog'
import type { Comment, Confession } from '../types/domain'
import { validComment, clipText } from '../utils/validation'
export function Thread({ post }: { post: Confession }) {
  const { t, repo, commentAdded, toast } = useApp()
  const [items, set] = useState<Comment[]>()
  const [refresh, reload] = useState(0)
  const [failed, fail] = useState(false)
  const [busy, send] = useState(false)
  const [text, edit] = useState('')
  const [invalid, flag] = useState(false)
  const [reply, to] = useState<Comment>()
  const [reported, report] = useState<string>()
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const abort = new AbortController()
    fail(false)
    repo
      .comments(post.id, abort.signal)
      .then((data) => {
        if (!abort.signal.aborted) set(data)
      })
      .catch(() => {
        if (!abort.signal.aborted) fail(true)
      })
    return () => abort.abort()
  }, [post.id, repo, refresh])
  function branch(parentId?: string, depth = 0): React.ReactNode {
    const children = items?.filter((c) => c.parentId === parentId) ?? []
    return children.length ? (
      <ul className={depth > 0 && depth < 3 ? 'replies' : ''}>
        {children.map((c) => (
          <li key={c.id}>
            <div className="comment">
              <Avatar index={c.author.avatar} size={32} />
              <div className="min-w-0 grow">
                <div className="row flex-wrap gap-y-0">
                  <b>{c.author.name}</b>
                  <span className="small muted">
                    <TimeAgo time={c.createdAt} />
                  </span>
                </div>
                {depth >= 3 && (
                  <span className="row small muted">
                    <CornerDownRight size={14} />
                    {items?.find((x) => x.id === c.parentId)?.author.name}
                  </span>
                )}
                <p className="whitespace-pre-wrap wrap-anywhere mt-1">{c.body}</p>
                <div className="between">
                  <button
                    disabled={busy}
                    className="inline-link"
                    onClick={() => {
                      to(c)
                      ref.current?.focus()
                      ref.current?.scrollIntoView({ block: 'center' })
                    }}
                  >
                    {t('reply')}
                  </button>
                  <IconButton label={t('reportComment')} onClick={() => report(c.id)}>
                    <Flag size={14} />
                  </IconButton>
                </div>
              </div>
            </div>
            {branch(c.id, depth + 1)}
          </li>
        ))}
      </ul>
    ) : null
  }
  if (failed) return <Failure retry={() => reload((n) => n + 1)} />
  return (
    <section id="comments" className="panel pad stack">
      <h2 className="text-lg">
        {t('commentTitle')} ({post.commentCount})
      </h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!validComment(text)) {
            flag(true)
            return
          }
          if (!items || busy) return
          send(true)
          try {
            const comment = await repo.comment(post.id, text, reply?.id)
            set((v) => [...(v || []), comment])
            commentAdded(post.id)
            edit('')
            to(undefined)
            toast('commented')
          } catch {
            toast('saveFailed')
          } finally {
            send(false)
          }
        }}
      >
        {reply && (
          <div className="between small">
            {t('replyTo')} {reply.author.name}
            <IconButton label={t('cancel')} onClick={() => to(undefined)}>
              <X size={17} />
            </IconButton>
          </div>
        )}
        <textarea
          ref={ref}
          aria-label={t('writeComment')}
          className="field"
          rows={2}
          placeholder={t('writeComment')}
          value={text}
          disabled={busy}
          onChange={(e) => {
            edit(clipText(e.target.value, 400))
            flag(false)
          }}
        />
        {invalid && (
          <p className="danger small mt-2" role="alert">
            {t('badComment')}
          </p>
        )}
        <div className="between mt-3">
          <p className="small muted">{t('commentDemo')}</p>
          <button disabled={!items || busy} className="cta">
            <Send size={16} />
            {t(reply ? 'reply' : 'send')}
          </button>
        </div>
      </form>
      {items ? (
        items.length ? (
          branch()
        ) : (
          <p className="small muted">{t('firstComment')}</p>
        )
      ) : (
        <div className="shimmer h-28" />
      )}
      {reported && (
        <ReportDialog postId={post.id} commentId={reported} close={() => report(undefined)} />
      )}
    </section>
  )
}
