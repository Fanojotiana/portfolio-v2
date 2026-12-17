import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import SplitTitle from '../components/SplitTitle.jsx'
import { Backdrop, ChapterHead, CoverImage, Footer, useReveal } from '../components/Shared.jsx'
import { useExperience } from '../context/Experience.jsx'
import { projectRows } from '../data/portfolio.js'

const host = (u = '') => u.replace(/^https?:\/\//, '').replace(/\/$/, '')

function Tags({ items, className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-x-3 gap-y-1 ${className}`}>
      {items?.map((t) => (
        <li key={t} className="data text-[0.62rem] uppercase tracking-[0.14em] text-muted">
          {t}
        </li>
      ))}
    </ul>
  )
}

/** Fiche projet : panneau latéral modal. */
function ProjectPanel({ project, onClose }) {
  const { motion } = useExperience()
  const ref = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const f = ref.current.querySelectorAll('a[href], button')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [onClose])

  useLayoutEffect(() => {
    if (!motion) return
    const ctx = gsap.context(() => {
      gsap.from('[data-veil]', { opacity: 0, duration: 0.5 })
      gsap.from('[data-sheet]', { xPercent: 100, duration: 0.9, ease: 'expo.out' })
      gsap.from('[data-in]', { opacity: 0, y: 24, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.25 })
    }, ref)
    return () => ctx.revert()
  }, [motion])

  const meta = [
    project.company && ['Entreprise', project.company],
    project.url && ['Site', host(project.url), project.url],
    project.github && ['Code source', host(project.github), project.github],
  ].filter(Boolean)

  return (
    <div ref={ref} className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <div data-veil className="absolute inset-0 bg-void/70 backdrop-blur-sm" onClick={onClose} />
      <article data-sheet className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col overflow-y-auto border-l border-star/10 bg-[#0b0d22]">
        <CoverImage src={project.imageUrl} alt="" color={project.color} className="aspect-[3/2] w-full shrink-0" />
        <div className="flex-1 p-6 md:p-10">
          <div data-in className="flex items-center justify-between gap-4">
            <p className="eyebrow">{project.note || project.company || 'Projet'}</p>
            <button ref={closeRef} type="button" onClick={onClose} className="btn-ghost">
              Fermer ✕
            </button>
          </div>
          <h2 id="panel-title" data-in className="display mt-4 text-[clamp(2.2rem,5vw,3.8rem)] font-medium">
            {project.title}
          </h2>
          <Tags items={project.technologies} className="mt-5" />
          <div data-in className="hairline my-7" />
          <p data-in className="leading-relaxed text-star/80">
            {project.description}
          </p>
          {meta.length > 0 && (
            <dl data-in className="mt-8 grid gap-5 sm:grid-cols-2">
              {meta.map(([k, v, href]) => (
                <div key={k}>
                  <dt className="data text-[0.6rem] uppercase tracking-[0.2em] text-muted">{k}</dt>
                  <dd className="data mt-1 break-all text-sm text-star">
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-glow/50 underline-offset-4 hover:text-glow">
                        {v}
                      </a>
                    ) : (
                      v
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div data-in className="mt-10 flex flex-wrap gap-4">
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-cosmic">
                Visiter le site ↗
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className={project.url ? 'btn-ghost px-4 py-3' : 'btn-cosmic'}>
                Voir sur GitHub ↗
              </a>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}

/** Grand format éditorial pour les coups de cœur. */
function Featured({ projects, onOpen }) {
  return (
    <ul className="grid gap-x-10 gap-y-20 md:grid-cols-2">
      {projects.map((p, i) => (
        <li key={p.title} className={`reveal ${i === 0 ? 'md:col-span-2' : ''}`}>
          <button type="button" onClick={() => onOpen(p)} className="group block w-full text-left" aria-label={`Ouvrir la fiche ${p.title}`}>
            <div className="relative overflow-hidden rounded-[20px] border border-star/10">
              <CoverImage
                src={p.imageUrl}
                alt=""
                color={p.color}
                className={i === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent opacity-80" />
              {p.note && (
                <span className="data absolute left-4 top-4 rounded-full border border-glow/50 bg-void/60 px-3 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-star backdrop-blur">
                  {p.note}
                </span>
              )}
              <span className="absolute bottom-5 right-5 flex h-12 w-12 items-center justify-center rounded-full border border-star/30 bg-void/40 text-star opacity-0 backdrop-blur transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                ↗
              </span>
            </div>
            <div className="mt-6 flex items-start justify-between gap-6">
              <div>
                <span className="data text-xs text-glow">{String(i + 1).padStart(2, '0')}</span>
                <h3 className={`display mt-1 font-medium transition-colors group-hover:text-glow ${i === 0 ? 'text-[clamp(2rem,4.6vw,3.6rem)]' : 'text-3xl'}`}>
                  {p.title}
                </h3>
              </div>
              <Tags items={p.technologies.slice(0, 4)} className="mt-6 max-w-[16rem] justify-end text-right" />
            </div>
            <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">{p.description}</p>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Liste avec aperçu flottant qui suit le curseur (desktop). */
function ProjectList({ projects, onOpen, start }) {
  const [hover, setHover] = useState(null)
  const preview = useRef(null)
  const wrap = useRef(null)
  const { motion } = useExperience()

  useEffect(() => {
    if (!preview.current) return
    const xTo = gsap.quickTo(preview.current, 'x', { duration: motion ? 0.6 : 0, ease: 'power3' })
    const yTo = gsap.quickTo(preview.current, 'y', { duration: motion ? 0.6 : 0, ease: 'power3' })
    const onMove = (e) => {
      const r = wrap.current.getBoundingClientRect()
      xTo(e.clientX - r.left)
      yTo(e.clientY - r.top)
    }
    const el = wrap.current
    el.addEventListener('pointermove', onMove)
    return () => el.removeEventListener('pointermove', onMove)
  }, [motion])

  return (
    <div ref={wrap} className="relative">
      <ul className="border-b border-star/10" onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => (
          <li key={p.title} className="reveal border-t border-star/10">
            <button
              type="button"
              onClick={() => onOpen(p)}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(null)}
              className="group grid w-full grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-3 py-7 text-left md:grid-cols-[3rem_1.2fr_1fr_auto] md:py-9"
            >
              <span className="data text-xs text-glow">{String(start + i + 1).padStart(2, '0')}</span>
              <span className="flex items-center gap-4">
                <CoverImage src={p.imageUrl} alt="" color={p.color} className="h-12 w-16 shrink-0 rounded-lg md:hidden" />
                <span>
                  <span className="display block text-2xl font-medium transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-glow md:text-4xl">
                    {p.title}
                  </span>
                  <span className="data mt-1 block text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                    {p.company || host(p.github || p.url)}
                  </span>
                </span>
              </span>
              <Tags items={p.technologies.slice(0, 5)} className="col-start-2 md:col-start-auto" />
              <span aria-hidden="true" className="hidden text-xl text-star/40 transition-all duration-500 group-hover:translate-x-1 group-hover:text-glow md:block">
                →
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div
        ref={preview}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-20 hidden w-72 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-star/15 shadow-[0_30px_80px_-20px_rgba(85,69,169,0.6)] transition-[opacity,scale] duration-300 lg:block ${
          hover === null ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {projects.map((p, i) => (
          <CoverImage key={p.title} src={p.imageUrl} alt="" color={p.color} className={`aspect-[4/3] ${hover === i ? 'block' : 'hidden'}`} />
        ))}
      </div>
    </div>
  )
}

export default function Projets() {
  const root = useRef(null)
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const total = projectRows.reduce((n, r) => n + r.projects.length, 0)
  const pro = projectRows.find((r) => /professionnels/i.test(r.title))?.projects.length ?? 0
  useReveal(root)

  let counter = 0
  return (
    <div ref={root} className="relative">
      <Backdrop />
      <div className="relative z-10">
        <header className="mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-32 md:px-10">
          <p data-hero className="eyebrow">
            02 — Projets
          </p>
          <SplitTitle lines={['Ce que', "j'ai construit."]} className="display mt-6 text-[clamp(3rem,10vw,9rem)] font-medium" lineClassName="last:text-glow" />
          <dl data-hero className="mt-12 flex flex-wrap gap-x-14 gap-y-6 border-t border-star/10 pt-6">
            {[
              [total, 'projets'],
              [pro, 'en entreprise'],
              [projectRows.length, 'univers'],
            ].map(([n, l]) => (
              <div key={l}>
                <dd className="data text-4xl text-star">{String(n).padStart(2, '0')}</dd>
                <dt className="mt-1 text-sm text-muted">{l}</dt>
              </div>
            ))}
          </dl>
        </header>

        {projectRows.map((row, ri) => {
          const start = counter
          counter += row.projects.length
          return (
            <section key={row.title} className="mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-28" aria-labelledby={`row-${ri}`}>
              <ChapterHead index={`0${ri + 1}`} kicker={`${row.projects.length} projets`} />
              <h2 id={`row-${ri}`} className="reveal display mb-14 text-[clamp(2rem,5vw,4.2rem)] font-medium">
                {row.title.replace(/\s*❤️/, '')}
              </h2>
              {ri === 0 ? <Featured projects={row.projects} onOpen={setOpen} /> : <ProjectList projects={row.projects} onOpen={setOpen} start={start} />}
            </section>
          )
        })}

        <Footer />
      </div>
      {open && <ProjectPanel project={open} onClose={close} />}
    </div>
  )
}
