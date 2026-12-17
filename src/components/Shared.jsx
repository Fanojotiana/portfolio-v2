import { useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SpaceCanvas from './SpaceCanvas.jsx'
import Starfield from '../three/Starfield.jsx'
import { NebulaBackdrop } from '../three/Nebula.jsx'
import { useExperience } from '../context/Experience.jsx'
import { contact, profile } from '../data/portfolio.js'

gsap.registerPlugin(ScrollTrigger)

/** Ciel fixe pour les pages éditoriales. En mode allégé : CSS uniquement. */
export function Backdrop({ colorB = '#5545A9' }) {
  const { lite, motion } = useExperience()
  return (
    <div className="pointer-events-none fixed inset-0" aria-hidden="true">
      {lite ? (
        <div className="css-stars absolute inset-0" />
      ) : (
        <SpaceCanvas camera={{ position: [0, 0, 5], fov: 60 }} label="">
          <NebulaBackdrop intensity={0.55} colorB={colorB} animate={motion} />
          <Starfield count={3000} flow speedRef={{ current: { speed: motion ? 0.4 : 0 } }} size={0.9} />
        </SpaceCanvas>
      )}
      <div className="absolute inset-0 bg-void/40" />
    </div>
  )
}

/** Apparition au scroll de tous les éléments `.reveal` + intro `[data-hero]`. */
export function useReveal(root, deps = []) {
  const { motion } = useExperience()
  useLayoutEffect(() => {
    if (!motion || !root.current) return
    const ctx = gsap.context(() => {
      gsap.from('[data-char]', { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.02, delay: 0.35 })
      gsap.from('[data-hero]', { opacity: 0, y: 30, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.7 })
      gsap.utils.toArray('.reveal').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 44, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
      )
    }, root)
    const id = setTimeout(() => ScrollTrigger.refresh(), 500)
    return () => {
      clearTimeout(id)
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, ...deps])
}

/** Image avec repli sur un dégradé de la couleur du projet si elle ne charge pas. */
export function CoverImage({ src, alt = '', color = '#5545A9', className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(!src)
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `radial-gradient(120% 120% at 20% 10%, ${color}, #070916 75%)` }}>
      {!failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`h-full w-full object-cover ${imgClassName}`} />
      )}
    </div>
  )
}

export function ChapterHead({ index, kicker }) {
  return (
    <div className="reveal mb-10 flex items-baseline gap-5 border-t border-star/10 pt-6">
      <span className="data text-xs text-glow">{index}</span>
      <span className="eyebrow text-muted">{kicker}</span>
    </div>
  )
}

const SOCIALS = [
  ['GitHub', contact.github],
  ['LinkedIn', contact.linkedin],
  ['Facebook', contact.facebook],
]

export function SocialLinks({ className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-6 ${className}`}>
      {SOCIALS.map(([n, href]) => (
        <li key={n}>
          <a href={href} target="_blank" rel="noopener noreferrer" className="btn-ghost group inline-flex items-center gap-2">
            {n}
            <span aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              ↗
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 border-t border-star/10 px-5 py-14 pb-28 md:flex-row md:items-center md:justify-between md:px-10">
      <div>
        <p className="font-display text-sm tracking-[0.32em] text-star">FANOJOTIANA</p>
        <p className="data mt-2 text-xs text-muted">
          © {new Date().getFullYear()} {profile.fullName} · {profile.role}
        </p>
      </div>
      <SocialLinks />
    </footer>
  )
}
