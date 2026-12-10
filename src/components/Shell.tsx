import { BookOpen, Check, ClipboardCheck, Compass, LayoutGrid, Menu, Moon, Sun, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import logo from '../assets/sherweb-logo.png'
import whiteLogo from '../assets/sherweb-logo-white.png'
import { useAcademy } from '../state/AcademyContext'

export function Brand({ footer = false }: { footer?: boolean }) {
  const { progress } = useAcademy()
  return <a className={`brand ${footer ? 'footer-brand' : ''}`} href="#/" aria-label="Sherweb Copilot Academy home">
    <img src={progress.theme === 'dark' ? whiteLogo : logo} width="106" height="20" alt="Sherweb" />
    <span className="brand-divider" aria-hidden="true" />
    <span>Copilot Academy</span>
  </a>
}

export function Shell({ children, section }: { children: ReactNode; section: string }) {
  const { progress, storageIssue, unreadableProgress, toggleTheme, toast } = useAcademy()
  const [menu, setMenu] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (menu) nav.current?.querySelector('a')?.focus() }, [menu])
  const navigation = [
    { id: 'learn', label: 'Learning paths', href: '#/roles', icon: BookOpen },
    { id: 'practice', label: 'Practice', href: '#/practice', icon: ClipboardCheck },
    { id: 'features', label: 'Feature explorer', href: '#/features', icon: Compass },
    { id: 'prompts', label: 'Prompt library', href: '#/prompts', icon: LayoutGrid },
    { id: 'progress', label: 'My progress', href: '#/progress', icon: Trophy },
  ]

  return <div className="site-shell">
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <header className="site-header">
      <div className="container header-inner" onKeyDown={event => {
        if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() }
      }}>
        <div onClick={() => setMenu(false)}><Brand /></div>
        <nav className={menu ? 'main-nav open' : 'main-nav'} id="main-navigation" aria-label="Main navigation" ref={nav}>
          {navigation.map(({ id, label, href, icon: Icon }) => <a key={id} href={href} aria-current={section === id ? 'page' : undefined} onClick={() => setMenu(false)}><Icon size={16} aria-hidden="true" />{label}</a>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button theme-button" type="button" onClick={toggleTheme} aria-label={progress.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={progress.theme === 'dark' ? 'Light mode' : 'Dark mode'}>{progress.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
          <button className="icon-button menu-button" type="button" ref={menuButton} onClick={() => setMenu(!menu)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="main-navigation">{menu ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
    </header>
    {storageIssue && <div role="status" className="storage-notice">{unreadableProgress !== null
      ? 'Your previous saved progress could not be read and is protected. New work stays in this tab until you replace or reset the saved record.'
      : 'Browser storage is unavailable. New work stays in this tab.'} <a className="text-link" href="#/progress">Open progress and recovery</a></div>}
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand footer /><span>© {new Date().getFullYear()} Sherweb Inc.</span>
        <nav className="learner-footer-links" aria-label="Learner help and privacy">
          <a className="text-link" href="#/help">Help and data privacy</a>
          <a className="text-link" href="#/progress">Manage local progress</a>
          <a className="text-link" href="https://www.sherweb.com/about/legal/privacy" rel="noreferrer">Sherweb privacy notice</a>
        </nav>
      </div>
    </footer>
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">{toast && <div className="toast" key={toast.key}><Check size={18} aria-hidden="true" />{toast.message}</div>}</div>
  </div>
}
