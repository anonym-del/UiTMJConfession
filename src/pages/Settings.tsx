import { useState } from 'react'
import { Moon, Sun, Check, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { Dialog } from '../components/ui/Primitives'
import { PageTitle } from '../components/ui/PageTitle'
import type { Preferences } from '../types/domain'
import type { Key } from '../i18n'
type Toggle = keyof Omit<Preferences, 'theme' | 'language'>
function Switch({ name, help }: { name: Toggle; help?: Key }) {
  const { prefs, update, t } = useApp()
  return (
    <label className="between switch">
      <span>
        {t(name)}
        {help && <span className="block muted small font-normal mt-1">{t(help)}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label={t(name)}
        checked={prefs[name]}
        onChange={(e) => update({ [name]: e.target.checked })}
      />
    </label>
  )
}
export function Appearance() {
  const { t, prefs, update } = useApp()
  return (
    <section className="panel pad stack">
      <h2 className="text-lg">{t('appearance')}</h2>
      <div className="split-buttons">
        {(['dark', 'light'] as const).map((k) => (
          <button key={k} aria-pressed={prefs.theme === k} onClick={() => update({ theme: k })}>
            {k === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            {t(k)}
            {prefs.theme === k && <Check size={16} />}
          </button>
        ))}
      </div>
      <Switch name="reduced" help="motionHelp" />
      <Switch name="compact" help="densityHelp" />
    </section>
  )
}
export function Privacy() {
  const { t, reset, clearHistory, history } = useApp()
  const [open, show] = useState(false)
  return (
    <section className="panel pad stack">
      <h2 className="text-lg">{t('localPrivacy')}</h2>
      <Switch name="hideWarnings" />
      <Switch name="keepDraft" help="deviceCaution" />
      <Switch name="keepHistory" help="historyHelp" />
      <div className="row flex-wrap justify-between">
        {history.length > 0 && (
          <button className="inline-link" onClick={clearHistory}>
            {t('deleteHistory')}
          </button>
        )}
        <button className="inline-link danger" onClick={() => show(true)}>
          <Trash2 size={16} />
          {t('reset')}
        </button>
      </div>
      {open && (
        <Dialog title={t('reset')} close={() => show(false)}>
          <p className="muted">{t('resetConfirm')}</p>
          <div className="row mt-5 flex-wrap">
            <button className="btn" onClick={() => show(false)}>
              {t('cancel')}
            </button>
            <button className="cta destructive" onClick={reset}>
              {t('reset')}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
export default function Settings() {
  const { t, update, prefs } = useApp()
  return (
    <div className="stack">
      <PageTitle label="settings" />
      <section className="panel pad stack">
        <h2 className="text-lg">{t('language')}</h2>
        <div className="split-buttons">
          {(['ms', 'en'] as const).map((code) => (
            <button
              key={code}
              lang={code}
              aria-pressed={prefs.language === code}
              onClick={() => update({ language: code })}
            >
              {code === 'ms' ? 'Bahasa Melayu' : 'English'}
              {prefs.language === code && <Check size={16} />}
            </button>
          ))}
        </div>
      </section>
      <Appearance />
      <section className="panel pad stack">
        <h2 className="text-lg">{t('notifications')}</h2>
        <Switch name="showActivity" help="demoAlerts" />
        <p className="small muted">{t('noPush')}</p>
      </section>
      <Privacy />
    </div>
  )
}
