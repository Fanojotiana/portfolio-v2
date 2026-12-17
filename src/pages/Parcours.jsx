import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import SplitTitle from '../components/SplitTitle.jsx'
import { Backdrop, ChapterHead, CoverImage, Footer, useReveal } from '../components/Shared.jsx'
import { useExperience } from '../context/Experience.jsx'
import { experiences, formations, parcours, parcoursResume, profile } from '../data/portfolio.js'

function Trajectory({ items, kind }) {
  const line = useRef(null)
  const { motion } = useExperience()

  useLayoutEffect(() => {
    if (!motion || !line.current) return
    const t = gsap.fromTo(
      line.current,
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: line.current.parentElement, start: 'top 75%', end: 'bottom 60%', scrub: true } }
    )
    return () => t.scrollTrigger?.kill() || t.kill()
  }, [motion])

  return (
    <ol className="relative">
      <span className="absolute bottom-0 left-[7px] top-2 w-px bg-star/10 md:left-[calc(11rem+7px)]" aria-hidden="true" />
      <span ref={line} className="absolute bottom-0 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-glow via-cosmic to-transparent md:left-[calc(11rem+7px)]" aria-hidden="true" />
      {items.map((it) => (
        <li key={it.title + it.period} className="reveal relative grid gap-4 pb-16 pl-10 last:pb-0 md:grid-cols-[11rem_1fr] md:gap-0 md:pl-0">
          <p className="data pt-1 text-xs uppercase tracking-[0.14em] text-glow md:pr-10 md:text-right">{it.period}</p>
          <span className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border border-glow bg-void shadow-[0_0_16px_#9B8CFF] md:left-[11rem]" aria-hidden="true">
            <span className="absolute inset-[4px] rounded-full bg-glow" />
          </span>
          <div className="md:pl-12">
            <div className="flex flex-col gap-6 sm:flex-row">
              <CoverImage src={it.imageUrl} alt="" color={it.color} className="aspect-[4/3] w-full shrink-0 rounded-xl border border-star/10 sm:w-44" />
              <div>
                <p className="eyebrow text-muted">{kind === 'exp' ? it.company : it.school}</p>
                <h3 className="display mt-2 text-2xl font-medium md:text-3xl">{it.title}</h3>
                {it.location && <p className="data mt-1 text-xs text-muted">{it.location}</p>}
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-star/75">{it.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {it.tags?.map((t) => (
                    <li key={t} className="data rounded-full border border-star/15 px-3 py-1 text-[0.6rem] uppercase tracking-[0.12em] text-star/70">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function Parcours() {
  const root = useRef(null)
  useReveal(root)

  return (
    <div ref={root} className="relative">
      <Backdrop colorB="#3a2f86" />
      <div className="relative z-10">
        <header className="mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-32 md:px-10">
          <p data-hero className="eyebrow">
            04 — Parcours
          </p>
          <SplitTitle lines={['Ma', 'trajectoire.']} className="display mt-6 text-[clamp(3rem,10vw,9rem)] font-medium" lineClassName="last:text-glow" />
          <p data-hero className="mt-8 max-w-xl font-display text-xl font-light leading-snug text-star/80">
            {parcours.text}
          </p>
        </header>

        {/* Profil */}
        <section className="mx-auto max-w-6xl px-5 py-16 md:px-10" aria-labelledby="profil-t">
          <ChapterHead index="00" kicker="Profil" />
          <div className="grid items-center gap-12 md:grid-cols-[minmax(0,22rem)_1fr]">
            <figure className="reveal relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[28px] border border-star/10">
              <img src="/images/profil.jpg" alt={`Portrait de ${profile.fullName}`} className="h-full w-full object-cover grayscale contrast-110" />
              <div className="absolute inset-0 bg-gradient-to-br from-cosmic/70 via-deep/40 to-void/80 mix-blend-color" />
              <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
              <figcaption className="data absolute bottom-4 left-4 text-[0.6rem] uppercase tracking-[0.2em] text-star/80">{profile.name} · Antananarivo</figcaption>
            </figure>
            <div>
              <h2 id="profil-t" className="reveal display text-[clamp(2.2rem,5vw,4rem)] font-medium">
                {profile.fullName}
              </h2>
              <p className="reveal mt-3 font-display text-xl text-glow">{parcoursResume.headline}</p>
              <dl className="reveal mt-10 grid gap-8 border-t border-star/10 pt-8 sm:grid-cols-2">
                <div>
                  <dt className="data text-[0.6rem] uppercase tracking-[0.2em] text-muted">Langues</dt>
                  <dd className="mt-2 text-star/85">{parcoursResume.languages}</dd>
                </div>
                <div>
                  <dt className="data text-[0.6rem] uppercase tracking-[0.2em] text-muted">Centres d'intérêt</dt>
                  <dd className="mt-2 text-star/85">{parcoursResume.interests}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 md:px-10" aria-labelledby="exp-t">
          <ChapterHead index="01" kicker={`${experiences.length} expériences`} />
          <h2 id="exp-t" className="reveal display mb-16 text-[clamp(2.2rem,6vw,5rem)] font-medium">
            Expériences
          </h2>
          <Trajectory items={experiences} kind="exp" />
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 md:px-10" aria-labelledby="form-t">
          <ChapterHead index="02" kicker={`${formations.length} formations`} />
          <h2 id="form-t" className="reveal display mb-16 text-[clamp(2.2rem,6vw,5rem)] font-medium">
            Formations
          </h2>
          <Trajectory items={formations} kind="form" />
        </section>

        <Footer />
      </div>
    </div>
  )
}
