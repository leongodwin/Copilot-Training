import { ArrowLeft, ArrowUpRight, BookOpen, Check, Clock3, Compass, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import type { Level, Source } from '../data/types'

export function PageHeading({ title, description, back }: { title: string; description: string; back?: { href: string; label: string } }) {
  return <header className="page-heading">
    {back && <a className="text-link back-link" href={back.href}><ArrowLeft size={16} />{back.label}</a>}
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
}

export function IconTile({ icon: Icon, className = '' }: { icon: LucideIcon; className?: string }) {
  return <span className={`icon-tile ${className}`} aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></span>
}

export function LevelBadge({ level }: { level: Level }) {
  return <span className={`level-badge level-${level.toLowerCase()}`}>{level}</span>
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return <progress className="progress-bar" max={100} value={value} aria-label={label}>{value}%</progress>
}

export function Duration({ minutes }: { minutes: number }) {
  return <span className="meta"><Clock3 size={15} aria-hidden="true" /> {minutes} min</span>
}

export function Empty({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="empty panel">
    <IconTile icon={Compass} />
    <h2>{title}</h2>
    <p>{description}</p>
    {children}
  </div>
}

export function Sources({ sources }: { sources: Source[] }) {
  if (!sources.length) return null
  return <div className="source-list">
    <h3><BookOpen size={17} aria-hidden="true" /> Microsoft documentation</h3>
    <ul>{sources.map(source => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
  </div>
}

export function Modal({ title, children, onClose, drawer = false }: { title: string; children: ReactNode; onClose: () => void; drawer?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    const previous = document.activeElement
    element.showModal()
    return () => {
      const active = document.activeElement
      if (element.open) element.close()
      if ((active === document.body || element.contains(active)) && previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={dialog} className={drawer ? 'dialog drawer' : 'dialog'} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"> <span aria-hidden="true">×</span></button></div>
      {children}
    </div>
  </dialog>
}

export function Completed() {
  return <span className="complete-marker"><Check size={15} aria-hidden="true" /> Complete</span>
}
