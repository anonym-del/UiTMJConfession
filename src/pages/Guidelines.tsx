import { ShieldCheck, Flag } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { reasons } from '../types/domain'
import { PageTitle } from '../components/ui/PageTitle'
export default function Guidelines() {
  const { t } = useApp()
  return (
    <div className="stack">
      <PageTitle label="guidelines" />
      <section className="panel pad stack">
        <h2 className="row text-lg">
          <ShieldCheck className="accent" />
          {t('community')}
        </h2>
        <p className="muted">{t('independent')}</p>
        <p className="note">{t('trace')}</p>
        <ol className="stack">
          {reasons.map((k, i) => (
            <li key={k} className="rule">
              <span className="accent font-bold">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{t(k)}</h3>
                <p className="muted text-sm mt-1">{t(`${k}Rule`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <h2 className="row">
          <Flag className="accent" size={19} />
          {t('howReport')}
        </h2>
        <p className="muted text-sm">{t('reportHelp')}</p>
      </section>
    </div>
  )
}
