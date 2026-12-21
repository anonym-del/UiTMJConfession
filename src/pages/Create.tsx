import { useState, useRef, useEffect } from 'react'
import { Link, useBlocker, useNavigate } from 'react-router-dom'
import { Eye, Feather, ShieldCheck, Check, CheckCircle2, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { PageTitle } from '../components/ui/PageTitle'
import { Avatar, Badge, Dialog } from '../components/ui/Primitives'
import { categories, warnings, type Draft } from '../types/domain'
import {
  blankDraft,
  validateDraft,
  limit,
  textLength,
  clipText,
  hasText,
} from '../utils/validation'
import type { Key } from '../i18n'
export function CharacterCount({ value }: { value: string }) {
  const count = textLength(value)
  return (
    <output
      className={'small tabular-nums ' + (count === limit ? 'accent' : 'muted')}
      aria-live="off"
    >
      {count} / {limit.toLocaleString('en')}
    </output>
  )
}
export default function Create() {
  const { t, me, draft, editDraft, prefs, update, create, draftStored } = useApp()
  const [agree, setAgree] = useState(false)
  const [attempted, attempt] = useState(false)
  const [preview, show] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<Key>()
  const [success, done] = useState('')
  const [discard, confirm] = useState(false)
  const [clipped, warn] = useState(false)
  const navigate = useNavigate()
  const form = useRef<HTMLFormElement>(null)
  const dirty = hasText(draft)
  const block = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (dirty || busy) && !success && currentLocation.pathname !== nextLocation.pathname,
  )
  useEffect(() => {
    if (!dirty) return
    const prevent = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', prevent)
    return () => window.removeEventListener('beforeunload', prevent)
  }, [dirty])
  const errors = validateDraft(draft, agree)
  const change = (patch: Partial<Draft>) => {
    editDraft({ ...draft, ...patch })
    setFailure(undefined)
  }
  const error = (k: keyof typeof errors) =>
    attempted && errors[k] ? (
      <span role="alert" id={'error-' + k} className="danger small block mt-1">
        {t(errors[k])}
      </span>
    ) : null
  const submit = async () => {
    attempt(true)
    if (busy) return
    if (Object.keys(errors).length || !draft.category) {
      requestAnimationFrame(() =>
        form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
      )
      return
    }
    setBusy(true)
    try {
      const p = await create({ ...draft, category: draft.category, acknowledged: true })
      done(p.id)
      editDraft(blankDraft)
    } catch {
      setFailure('saveFailed')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack">
      <PageTitle label="create" />
      <form
        className="panel pad stack composer"
        ref={form}
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        noValidate
      >
        <div className="row">
          <Avatar index={me.avatar} />
          <div>
            <b>{me.name}</b>
            <div className="row accent small">
              <ShieldCheck size={15} />
              {t('anonymous')}
            </div>
          </div>
        </div>
        <p className="note">{t('localOnly')}</p>
        <fieldset disabled={busy || !!success} className="stack">
          <label>
            {t('title')} <span className="muted font-normal">{t('optional')}</span>
            <input
              className="field mt-2"
              value={draft.title}
              maxLength={100}
              placeholder={t('titleHint')}
              onChange={(e) => change({ title: e.target.value })}
              aria-invalid={attempted && !!errors.title}
            />
            {error('title')}
          </label>
          <div>
            <label htmlFor="body">{t('confession')}</label>
            <textarea
              id="body"
              rows={6}
              className="field mt-2"
              value={draft.body}
              placeholder={t('bodyHint')}
              aria-invalid={attempted && !!errors.body}
              aria-describedby="body-help"
              onChange={(e) => {
                warn(e.target.value.length > limit * 16 || textLength(e.target.value) > limit)
                change({ body: clipText(e.target.value, limit) })
              }}
            />
            <div id="body-help" className="between mt-1">
              <span className="small muted">
                {clipped
                  ? t('clipped')
                  : dirty
                    ? draftStored
                      ? t('savedDraft')
                      : t('tempDraft')
                    : t('limit')}
              </span>
              <CharacterCount value={draft.body} />
            </div>
            {error('body')}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              {t('category')}
              <select
                className="field mt-2"
                aria-invalid={attempted && !!errors.category}
                value={draft.category}
                onChange={(e) =>
                  change({ category: categories.find((c) => c === e.target.value) || '' })
                }
              >
                <option value="">{t('chooseCategory')}</option>
                {categories.map((id) => (
                  <option key={id} value={id}>
                    {t(id)}
                  </option>
                ))}
              </select>
              {error('category')}
            </label>
            <label>
              {t('warning')}
              <select
                className="field mt-2"
                value={draft.warning}
                onChange={(e) =>
                  change({ warning: warnings.find((w) => w === e.target.value) || 'none' })
                }
              >
                {warnings.map((id) => (
                  <option key={id} value={id}>
                    {t(id)}
                  </option>
                ))}
              </select>
              {error('warning')}
            </label>
          </div>
          <label className="row checkline">
            <input
              type="checkbox"
              checked={prefs.keepDraft}
              onChange={(e) => update({ keepDraft: e.target.checked })}
            />
            <span>
              {t('keepDraft')}
              <span className="block muted small font-normal">{t('deviceCaution')}</span>
            </span>
          </label>
          <div>
            <div className="row checkline">
              <input
                type="checkbox"
                id="agree"
                checked={agree}
                aria-invalid={attempted && !!errors.agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              <div>
                <label htmlFor="agree">{t('agree')} </label>
                <Link className="accent underline" target="_blank" rel="noopener" to="/guidelines">
                  {t('guidelines')}
                </Link>
              </div>
            </div>
            {error('agree')}
          </div>
          {failure && (
            <p className="danger" role="alert">
              {t(failure)}
            </p>
          )}
          <div className="row flex-wrap">
            <button
              type="button"
              className="btn grow"
              onClick={() => show(!preview)}
              aria-expanded={preview}
            >
              <Eye size={17} />
              {t(preview ? 'hidePreview' : 'preview')}
            </button>
            <button className="cta grow">
              <Feather size={17} />
              {t(busy ? 'posting' : 'publish')}
            </button>
          </div>
          {dirty && (
            <button
              type="button"
              className="inline-link danger self-start"
              onClick={() => confirm(true)}
            >
              <Trash2 size={15} />
              {t('discard')}
            </button>
          )}
        </fieldset>
      </form>
      {preview && (
        <section className="panel stack pad wrap-anywhere" aria-label={t('preview')}>
          <div className="row flex-wrap">
            <Avatar index={me.avatar} />
            <b>{me.name}</b>
            {draft.category && <Badge id={draft.category} />}
          </div>
          {draft.warning !== 'none' && <span className="accent small">{t(draft.warning)}</span>}
          <h2 className="text-xl">{draft.title}</h2>
          <p className="whitespace-pre-wrap">{draft.body || t('bodyHint')}</p>
        </section>
      )}
      {block.state === 'blocked' && (
        <Dialog title={t('leaveTitle')} close={() => block.reset()}>
          <div className="stack">
            <p className="muted">
              {t(busy ? 'posting' : draftStored ? 'leaveSaved' : 'leaveMemory')}
            </p>
            <button className="btn" disabled={busy} onClick={() => block.proceed()}>
              {t('leave')}
            </button>
            <button className="cta" onClick={() => block.reset()}>
              {t('continue')}
            </button>
          </div>
        </Dialog>
      )}
      {discard && (
        <Dialog title={t('discard')} close={() => confirm(false)}>
          <p>{t('discardMsg')}</p>
          <div className="row mt-4">
            <button className="btn" onClick={() => confirm(false)}>
              {t('cancel')}
            </button>
            <button
              className="cta destructive"
              onClick={() => {
                confirm(false)
                attempt(false)
                warn(false)
                setAgree(false)
                editDraft(blankDraft)
              }}
            >
              {t('discard')}
            </button>
          </div>
        </Dialog>
      )}
      {success && (
        <Dialog title={t('posted')} close={() => navigate('/', { replace: true })}>
          <div className="stack">
            <CheckCircle2 size={38} className="success" />
            <p>{t('demoPosted')}</p>
            <button className="cta" onClick={() => navigate('/post/' + success, { replace: true })}>
              <Check size={18} />
              {t('viewPost')}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
