import { useState } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'motion/react'
import {
  MoreHorizontal,
  Bookmark,
  MessageCircle,
  Share2,
  SmilePlus,
  Flag,
  Link2,
  Eye,
  ShieldAlert,
  ArrowUpRight,
  Check,
} from 'lucide-react'
import { useApp } from '../../contexts/useApp'
import { reactions, type Confession, type Reaction } from '../../types/domain'
import { faces } from '../../constants/visuals'
import { Avatar, Badge, Dialog, IconButton } from '../ui/Primitives'
import { TimeAgo } from '../ui/TimeAgo'
import { ReportDialog } from './ReportDialog'
import { clipText, textLength } from '../../utils/validation'
import type { Key } from '../../i18n'

function ReactionBar({ post }: { post: Confession }) {
  const { t, choices, react } = useApp()
  const [anchor, open] = useState<HTMLElement | null>(null)
  const selected = choices[post.id]
  const visible: Reaction[] = [
    'loveIt',
    'laugh',
    selected && ['shocked', 'relatable'].includes(selected) ? selected : 'sad',
  ]
  const pick = (r: Reaction) => {
    react(post, r)
    open(null)
  }
  return (
    <div className="reactions" role="group" aria-label={t('reactions')}>
      {visible.map((r) => (
        <button
          key={r}
          type="button"
          className="react-btn"
          aria-label={t(r) + ' · ' + post.counts[r]}
          title={t(r)}
          aria-pressed={selected === r}
          onClick={() => pick(r)}
        >
          <m.span
            key={String(selected === r)}
            initial={selected === r ? { scale: 0.75 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 470, damping: 12 }}
            aria-hidden
          >
            {faces[r]}
          </m.span>
          <m.b key={post.counts[r]} initial={{ y: 2 }} animate={{ y: 0 }}>
            {post.counts[r]}
          </m.b>
        </button>
      ))}
      <IconButton
        className="more-reactions"
        label={t('moreReactions')}
        aria-haspopup="dialog"
        onClick={(e) => open(e.currentTarget)}
      >
        <SmilePlus size={20} />
      </IconButton>
      {anchor && (
        <Dialog title={t('reactions')} anchor={anchor} close={() => open(null)}>
          {reactions.map((r) => (
            <button
              className="menu-choice"
              key={r}
              aria-pressed={selected === r}
              onClick={() => pick(r)}
            >
              <span aria-hidden className="text-xl">
                {faces[r]}
              </span>
              {t(r)}
              {selected === r && <Check size={14} />}
              <span className="ml-auto muted">{post.counts[r]}</span>
            </button>
          ))}
        </Dialog>
      )}
    </div>
  )
}

export function ConfessionCard({
  post,
  full = false,
  order = 0,
  onReveal,
}: {
  post: Confession
  full?: boolean
  order?: number
  onReveal?: () => void
}) {
  const { saved, toggleSave, t, toast, prefs } = useApp()
  const [expanded, expand] = useState(false)
  const [revealed, reveal] = useState(false)
  const [anchor, open] = useState<HTMLElement | null>(null)
  const [reporting, report] = useState(false)
  const [manual, show] = useState(false)
  const path = '/post/' + post.id
  const local = post.id.startsWith('local-')
  const url = new URL(location.pathname + '#' + path, location.href).href
  const bookmarked = saved.includes(post.id)
  const warning = post.warning !== 'none' && !revealed && prefs.hideWarnings
  const long = !full && textLength(post.body) > 245
  const truncated = long && !expanded
  const bookmarkKey: Key = bookmarked ? 'removeSave' : 'save'
  async function share(native: boolean) {
    open(null)
    if (local) {
      toast('noShare')
      return
    }
    if (location.protocol === 'file:') {
      toast('offlineShare')
      return
    }
    if (native && navigator.share) {
      try {
        await navigator.share({ title: 'UiTMJConfession · ' + t('demo'), url })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast('copied')
    } catch {
      show(true)
    }
  }
  return (
    <m.article
      className={'panel confession' + (full ? ' full' : '')}
      initial={{ y: 7, opacity: 0.65 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2, delay: order * 0.025 }}
    >
      <header className="post-head">
        <Avatar index={post.author.avatar} size={44} />
        <div className="metadata">
          <div className="author">{post.author.name}</div>
          <TimeAgo time={post.createdAt} />
          <Link to={'/explore?category=' + post.category} className="post-category">
            <Badge id={post.category} />
          </Link>
        </div>
        <IconButton
          className="overflow-button"
          label={t('options')}
          aria-haspopup="dialog"
          onClick={(e) => open(e.currentTarget)}
        >
          <MoreHorizontal size={22} />
        </IconButton>
      </header>
      {warning ? (
        <div className="warning-box stack">
          <span className="row">
            <ShieldAlert size={20} />
            {t('warning')} · {t(post.warning)}
          </span>
          <button
            className="btn self-start"
            onClick={() => {
              reveal(true)
              onReveal?.()
            }}
          >
            <Eye size={16} />
            {t('reveal')}
          </button>
        </div>
      ) : (
        <div className="post-copy" lang={local ? undefined : 'ms'}>
          {post.title && <h2>{full ? post.title : <Link to={path}>{post.title}</Link>}</h2>}
          <m.div layout="size" transition={{ duration: 0.18 }} className="post-text">
            {full ? (
              post.body
            ) : (
              <Link to={path}>
                {truncated ? clipText(post.body, 245).trimEnd() + '…' : post.body}
              </Link>
            )}
          </m.div>
          {long && (
            <button
              className="inline-link"
              lang={prefs.language}
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              {t(expanded ? 'collapse' : 'expand')}
            </button>
          )}
        </div>
      )}
      <footer className="action-row">
        <ReactionBar post={post} />
        <div className="actions">
          <Link
            to={path + '?comments=1'}
            className="comment-link"
            aria-label={post.commentCount + ' ' + t('comments')}
            title={t('commentTitle')}
            onClick={() => {
              if (full) document.getElementById('comments')?.scrollIntoView({ block: 'center' })
            }}
          >
            <MessageCircle size={19} />
            {post.commentCount}
          </Link>
          <IconButton
            className={bookmarked ? 'bookmarked' : ''}
            label={t(bookmarkKey)}
            aria-pressed={bookmarked}
            onClick={() => toggleSave(post.id)}
          >
            <Bookmark size={19} fill={bookmarked ? 'currentColor' : 'none'} />
          </IconButton>
          <IconButton label={t('share')} onClick={() => void share(true)}>
            <Share2 size={19} />
          </IconButton>
        </div>
      </footer>
      {anchor && (
        <Dialog anchor={anchor} title={t('options')} close={() => open(null)}>
          {!full && (
            <Link className="menu-choice" to={path}>
              <ArrowUpRight size={18} />
              {t('viewPost')}
            </Link>
          )}
          <button
            className="menu-choice"
            onClick={() => {
              toggleSave(post.id)
              open(null)
            }}
          >
            <Bookmark size={18} />
            {t(bookmarkKey)}
          </button>
          <button className="menu-choice" onClick={() => void share(false)}>
            <Link2 size={18} />
            {t('copyLink')}
          </button>
          <button
            className="menu-choice danger"
            onClick={() => {
              open(null)
              report(true)
            }}
          >
            <Flag size={18} />
            {t('report')}
          </button>
        </Dialog>
      )}
      {manual && (
        <Dialog title={t('copyLink')} close={() => show(false)}>
          <input
            className="field"
            aria-label={t('copyLink')}
            readOnly
            onFocus={(e) => e.target.select()}
            value={url}
          />
        </Dialog>
      )}
      {reporting && <ReportDialog postId={post.id} close={() => report(false)} />}
    </m.article>
  )
}
