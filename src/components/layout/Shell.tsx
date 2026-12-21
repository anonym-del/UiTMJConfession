import { useState, useEffect, useRef } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  ScrollRestoration,
} from 'react-router-dom'
import {
  House,
  Compass,
  Bell,
  Bookmark,
  UserRound,
  Settings,
  BookOpen,
  Sun,
  Moon,
  Feather,
  ChevronDown,
  Search,
  WifiOff,
  Languages,
  Check,
  FlaskConical,
  Keyboard,
  type LucideIcon,
} from 'lucide-react'
import { MotionConfig, m } from 'motion/react'
import { useApp } from '../../contexts/useApp'
import { Avatar, Dialog, IconButton } from '../ui/Primitives'
import { Discovery } from './Discovery'
import { SearchBox } from '../navigation/SearchBox'
import type { Key } from '../../i18n'
import '../../styles/shell.css'

const links: [string, Key, LucideIcon][] = [
  ['/', 'home', House],
  ['/explore', 'explore', Compass],
  ['/notifications', 'notifications', Bell],
  ['/saved', 'saved', Bookmark],
  ['/profile', 'profile', UserRound],
  ['/settings', 'settings', Settings],
  ['/guidelines', 'guidelines', BookOpen],
]
export function Shell() {
  const { t, me, prefs, update, alerts } = useApp()
  const { pathname } = useLocation()
  const unread = alerts.filter((a) => !a.read).length
  const [menu, setMenu] = useState<{
    key: 'profile' | 'language' | 'shortcuts'
    target?: HTMLElement
  }>()
  const [offline, setOffline] = useState(!navigator.onLine)
  const search = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const dark = prefs.theme === 'dark'
  const close = () => setMenu(undefined)
  useEffect(() => {
    const network = () => setOffline(!navigator.onLine)
    const keydown = (e: KeyboardEvent) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement &&
          e.target.closest('input,textarea,select,[contenteditable]'))
      )
        return
      if (e.key === '/') {
        e.preventDefault()
        if (search.current?.offsetWidth) search.current.focus()
        else {
          navigate('/explore')
          setTimeout(
            () => document.querySelector<HTMLInputElement>('.mobile-search input')?.focus(),
            250,
          )
        }
      }
      if (e.key === 'n') navigate('/create')
      if (e.key === '?') setMenu({ key: 'shortcuts' })
    }
    window.addEventListener('online', network)
    window.addEventListener('offline', network)
    window.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('online', network)
      window.removeEventListener('offline', network)
      window.removeEventListener('keydown', keydown)
    }
  }, [navigate])
  useEffect(() => {
    close()
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    const name =
      links.find(([path]) => path === pathname)?.[1] ??
      (pathname === '/create' ? 'create' : 'confession')
    document.title = t(name) + ' · UiTMJConfession'
  }, [pathname, t])
  const themeButton = (
    <IconButton
      label={t(dark ? 'light' : 'dark')}
      onClick={() => update({ theme: dark ? 'light' : 'dark' })}
    >
      {dark ? <Sun size={21} /> : <Moon size={21} />}
    </IconButton>
  )
  return (
    <MotionConfig reducedMotion={prefs.reduced ? 'always' : 'user'}>
      <a
        className="sr-focus"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        {t('skip')}
      </a>
      <header className="topbar">
        <div className="frame bar-grid">
          <Link to="/" className="wordmark" aria-label="UiTMJConfession">
            <img src={import.meta.env.BASE_URL + 'ghost.svg'} alt="" width="39" height="39" />
            <span>
              UiTMJ<span className="accent">Confession</span>
            </span>
          </Link>
          <div className="desktop-search">
            <SearchBox inputRef={search} />
          </div>
          <div className="tools">
            <Link className="icon phone-only" to="/explore" aria-label={t('search')}>
              <Search size={21} />
            </Link>
            <span className="theme-tool">{themeButton}</span>
            <Link
              className="icon relative"
              to="/notifications"
              aria-label={t('notifications') + ' (' + unread + ')'}
              title={t('notifications')}
            >
              <Bell size={21} />
              {unread > 0 && <i className="dot" />}
            </Link>
            <span className="vline" />
            <button
              className="user-menu"
              aria-label={t('profileMenu')}
              aria-haspopup="dialog"
              onClick={(e) => setMenu({ key: 'profile', target: e.currentTarget })}
            >
              <Avatar index={me.avatar} size={36} />
              <ChevronDown size={16} className="muted" />
            </button>
          </div>
        </div>
      </header>
      {offline && (
        <div role="status" className="offline row">
          <WifiOff size={16} />
          {t('offline')}
        </div>
      )}
      <div className="frame page-grid">
        <aside className={pathname === '/create' ? 'sidebar' : 'sidebar can-create'}>
          <nav aria-label={t('mainNav')}>
            {links.map(([path, key, Icon], i) => (
              <div key={path} className={'nav-item item-' + i}>
                {i === 5 && <hr />}
                <NavLink end={path === '/'} to={path} title={t(key)} className="navlink">
                  <Icon size={22} />
                  <span>{t(key)}</span>
                  {key === 'notifications' && unread > 0 && (
                    <b className="unread-count">{unread}</b>
                  )}
                </NavLink>
              </div>
            ))}
          </nav>
          {pathname !== '/create' && (
            <m.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} className="float-create">
              <Link
                className="cta"
                aria-label={t('create')}
                title={t('create') + ' (N)'}
                to="/create"
              >
                <Feather size={21} />
                <span>{t('create')}</span>
              </Link>
            </m.div>
          )}
          <div className="side-bottom">
            <button
              className="language"
              aria-label={t('langName') + ' · ' + t('language')}
              onClick={(e) => setMenu({ key: 'language', target: e.currentTarget })}
            >
              <Languages size={19} />
              <span>{t('langName')}</span>
              <ChevronDown size={15} />
            </button>
            <button
              className="keyboard-hint icon"
              title={t('shortcuts')}
              aria-label={t('shortcuts')}
              onClick={() => setMenu({ key: 'shortcuts' })}
            >
              <Keyboard size={20} />
            </button>
          </div>
        </aside>
        <main id="main" tabIndex={-1}>
          {pathname !== '/' && (
            <span className="route-demo">
              <FlaskConical size={14} />
              {t('demo')}
            </span>
          )}
          <m.div
            key={pathname}
            initial={{ y: 5, opacity: 0.75 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </m.div>
          <footer className="mobile-footer small muted">{t('independent')}</footer>
        </main>
        <Discovery />
      </div>

      {menu && (
        <Dialog title={t(menu.key)} close={close} anchor={menu.target}>
          {menu.key === 'profile' && (
            <>
              <div className="row p-3">
                <Avatar index={me.avatar} />
                <div>
                  <b>{me.name}</b>
                  <div className="small muted">{t('anonymous')}</div>
                </div>
              </div>
              {links.slice(3).map(([path, key, Icon]) => (
                <Link className="menu-choice" key={key} to={path} onClick={close}>
                  <Icon size={18} />
                  {t(key)}
                </Link>
              ))}
              <button
                className="menu-choice"
                onClick={() => setMenu({ key: 'language', target: menu.target })}
              >
                <Languages size={18} />
                {t('langName')}
              </button>
              <button
                className="menu-choice"
                onClick={() => {
                  update({ theme: dark ? 'light' : 'dark' })
                  close()
                }}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
                {t(dark ? 'light' : 'dark')}
              </button>
              <p className="px-3 py-2 small muted">{t('independent')}</p>
            </>
          )}
          {menu.key === 'language' &&
            (['ms', 'en'] as const).map((l) => (
              <button
                className="menu-choice"
                key={l}
                lang={l}
                aria-pressed={prefs.language === l}
                onClick={() => {
                  update({ language: l })
                  close()
                }}
              >
                {l === 'ms' ? 'Bahasa Melayu' : 'English'}
                {prefs.language === l && <Check size={16} />}
              </button>
            ))}
          {menu.key === 'shortcuts' && (
            <div className="stack">
              {['/', 'N', '?', 'Esc'].map((k, i) => (
                <div className="between" key={k}>
                  {t((['search', 'create', 'shortcuts', 'close'] as const)[i]!)}
                  <kbd>{k}</kbd>
                </div>
              ))}
            </div>
          )}
        </Dialog>
      )}
      <ScrollRestoration />
    </MotionConfig>
  )
}
