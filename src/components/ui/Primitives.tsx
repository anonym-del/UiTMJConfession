import {
  useId,
  useRef,
  useLayoutEffect,
  type ReactNode,
  type CSSProperties,
  type ButtonHTMLAttributes,
} from 'react'
import { X } from 'lucide-react'
import { useApp } from '../../contexts/useApp'
import { visual } from '../../constants/visuals'
import type { Category } from '../../types/domain'

export function Avatar({ index, size = 42 }: { index: number; size?: number }) {
  return (
    <span
      aria-hidden
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundPosition: (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%',
      }}
    />
  )
}
export function Badge({ id, iconOnly = false }: { id: Category; iconOnly?: boolean }) {
  const { t } = useApp()
  const [Icon, color] = visual[id]
  return (
    <span
      className={iconOnly ? 'category-symbol' : 'badge'}
      style={{ '--badge': color } as CSSProperties}
    >
      <Icon size={iconOnly ? 20 : 14} aria-hidden />
      {!iconOnly && t(id)}
    </span>
  )
}
export function IconButton({
  label,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={'icon ' + className}
      {...rest}
    />
  )
}
export function Dialog({
  title,
  close,
  children,
  anchor,
  width = 262,
}: {
  title: string
  close: () => void
  children: ReactNode
  anchor?: HTMLElement | null
  width?: number
}) {
  const { t } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const place = () => {
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const topSide = window.innerHeight - rect.bottom < Math.min(360, rect.top)
      const available = topSide ? rect.top : window.innerHeight - rect.bottom
      dialog.style.setProperty('--width', width + 'px')
      dialog.style.setProperty('--max', Math.max(150, available - 22) + 'px')
      dialog.style.setProperty(
        '--left',
        Math.min(window.innerWidth - width - 16, Math.max(16, rect.right - width)) + 'px',
      )
      dialog.style.setProperty(
        '--top',
        Math.max(10, topSide ? rect.top - dialog.offsetHeight - 6 : rect.bottom + 6) + 'px',
      )
    }
    place()
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('resize', place)
      dialog.close()
    }
  }, [anchor, width])
  return (
    <dialog
      ref={ref}
      className={anchor ? 'menu-pop' : ''}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-body">
        <div className="between dialog-heading mb-2">
          <h2 id={id} className="text-lg">
            {title}
          </h2>
          <IconButton onClick={close} label={t('close')}>
            <X size={20} />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}
