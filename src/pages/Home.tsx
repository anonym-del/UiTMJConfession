import { FlaskConical } from 'lucide-react'
import { useApp } from '../contexts/useApp'
import { Feed } from '../features/Feed'
import sky from '../assets/night.webp'
export default function Home() {
  const { t } = useApp()
  return (
    <>
      <section className="hero">
        <img alt="" fetchPriority="high" src={sky} width="1440" height="480" />
        <div>
          <h1>
            {t('welcome')} <span aria-hidden>👋</span>
          </h1>
          <p lang="en">Speak Freely. Stay Anonymous.</p>
        </div>
        <span className="hero-demo">
          <FlaskConical size={13} />
          {t('demo')}
        </span>
      </section>
      <Feed />
    </>
  )
}
