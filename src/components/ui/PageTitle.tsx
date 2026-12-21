import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../contexts/useApp'
import type { Key } from '../../i18n'
import type { ReactNode } from 'react'
import { IconButton } from './Primitives'
export function PageTitle({ label, children }: { label: Key; children?: ReactNode }) {
  const { t } = useApp()
  const navigate = useNavigate()
  return (
    <div className="between">
      <div className="row">
        <IconButton
          className="-ml-2"
          label={t('back')}
          onClick={() => (window.history.state?.idx ? navigate(-1) : navigate('/'))}
        >
          <ArrowLeft size={21} />
        </IconButton>
        <h1 className="text-xl sm:text-2xl">{t(label)}</h1>
      </div>
      {children}
    </div>
  )
}
