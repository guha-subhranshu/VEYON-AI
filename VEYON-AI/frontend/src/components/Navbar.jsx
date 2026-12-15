import { useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import Logo from './Logo.jsx'

const links = [
  { href: '#home', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#about', label: 'About' },
]

export default function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5" aria-label="Main">
        <a href="#home" aria-label="VEYON AI home"><Logo /></a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition hover:bg-raised hover:text-ink">{l.label}</a>
            </li>
          ))}
          <li>
            <button onClick={onToggleTheme} className="btn-ghost ml-2 !px-3" aria-label="Toggle light and dark theme">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </li>
        </ul>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={onToggleTheme} className="btn-ghost !px-3" aria-label="Toggle light and dark theme">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => setOpen(!open)} className="btn-ghost !px-3" aria-expanded={open} aria-label="Menu">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {open && (
        <ul className="border-t border-line bg-bg px-5 py-3 md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-medium text-muted hover:bg-raised hover:text-ink">{l.label}</a>
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
