import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { useExperience } from '../context/Experience.jsx'
import { profile } from '../data/portfolio.js'

export const ROUTES = [
  { to: '/', label: 'Accueil' },
  { to: '/projets', label: 'Projets' },
  { to: '/stack', label: 'Stack' },
  { to: '/parcours', label: 'Parcours' },
  { to: '/contact', label: 'Contact' },
]

export function Logo({ onClick }) {
  return (
    <a href="/" onClick={onClick} className="group flex items-center gap-3" aria-label={`${profile.name} — accueil`}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true" className="overflow-visible">
        <defs>
          <radialGradient id="lg" cx="35%" cy="30%">
            <stop offset="0" stopColor="#9B8CFF" />
            <stop offset="1" stopColor="#3a2f86" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="11" fill="url(#lg)" />
        <text x="20" y="25" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="14" fill="#D9E4FF">
          {profile.logoText}
        </text>
        <ellipse
          cx="20"
          cy="20"
          rx="18.5"
          ry="5.4"
          fill="none"
          stroke="#D9E4FF"
          strokeOpacity=".8"
          strokeWidth="1"
          transform="rotate(-24 20 20)"
          className="origin-center transition-transform duration-700 group-hover:rotate-[24deg]"
        />
      </svg>
      <span className="font-display text-[0.95rem] font-semibold tracking-[0.32em] text-star">FANOJOTIANA</span>
    </a>
  )
}

export default function Nav() {
  const { go, motion, setMotion, lite, setLite } = useExperience()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  const navTo = (to) => (e) => {
    e.preventDefault()
    setOpen(false)
    go(to)
  }

  useLayoutEffect(() => {
    if (!open || !menuRef.current || !motion) return
    const ctx = gsap.context(() => {
      gsap.fromTo(menuRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 })
      gsap.fromTo('[data-item]', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.1 })
    }, menuRef)
    return () => ctx.revert()
  }, [open, motion])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    menuRef.current?.querySelector('a')?.focus()
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const currentIndex = Math.max(0, ROUTES.findIndex((r) => r.to === pathname))

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="pointer-events-auto flex items-center justify-between px-5 py-5 md:px-10 md:py-7">
          <Logo onClick={navTo('/')} />

          <nav aria-label="Navigation principale" className="hidden items-center gap-7 lg:flex">
            {ROUTES.slice(1).map((r, i) => (
              <a
                key={r.to}
                href={r.to}
                onClick={navTo(r.to)}
                aria-current={pathname === r.to ? 'page' : undefined}
                className="btn-ghost group relative flex items-baseline gap-2 py-2"
              >
                <span className="text-[0.6rem] text-glow/70">0{i + 2}</span>
                {r.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px bg-glow transition-all duration-500 ${
                    pathname === r.to ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            ))}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="btn-ghost flex items-center gap-3 py-2 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="data text-glow">0{currentIndex + 1}/0{ROUTES.length}</span>
            <span>{open ? 'Fermer' : 'Menu'}</span>
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span className={`absolute left-0 top-0.5 h-px w-5 bg-star transition-transform ${open ? 'translate-y-1 rotate-45' : ''}`} />
              <span className={`absolute bottom-0.5 left-0 h-px w-5 bg-star transition-transform ${open ? '-translate-y-1 -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </header>

      {open && (
        <div
          id="menu-mobile"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className="css-stars fixed inset-0 z-40 flex flex-col justify-end bg-void/95 px-6 pb-20 pt-28 backdrop-blur-xl"
        >
          <nav aria-label="Navigation mobile">
            <ul className="space-y-1">
              {ROUTES.map((r, i) => (
                <li key={r.to} className="overflow-hidden">
                  <a
                    data-item
                    href={r.to}
                    onClick={navTo(r.to)}
                    aria-current={pathname === r.to ? 'page' : undefined}
                    className="display flex items-baseline gap-4 py-1 text-[clamp(2.4rem,10vw,4.5rem)] font-medium text-star/80 transition-colors hover:text-glow aria-[current=page]:text-glow"
                  >
                    <span className="data text-xs tracking-widest text-glow/70">0{i + 1}</span>
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-12 flex flex-wrap gap-3" role="group" aria-label="Réglages">
            <button type="button" className="btn-ghost rounded-full border border-star/15 px-4 py-2" aria-pressed={motion} onClick={() => setMotion(!motion)}>
              Animations {motion ? 'on' : 'off'}
            </button>
            <button type="button" className="btn-ghost rounded-full border border-star/15 px-4 py-2" aria-pressed={lite} onClick={() => setLite(!lite)}>
              Qualité {lite ? 'allégée' : 'haute'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
