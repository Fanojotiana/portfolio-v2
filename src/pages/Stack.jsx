import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import SpaceCanvas from '../components/SpaceCanvas.jsx'
import SplitTitle from '../components/SplitTitle.jsx'
import Starfield from '../three/Starfield.jsx'
import Sun from '../three/Sun.jsx'
import { ChapterHead, Footer, useReveal } from '../components/Shared.jsx'
import { useExperience } from '../context/Experience.jsx'
import { technos } from '../data/portfolio.js'

const TAU = Math.PI * 2
const RINGS = [
  { radius: 3.3, tilt: [0.18, 0, 0.08], speed: 0.12 },
  { radius: 5.1, tilt: [-0.1, 0, -0.12], speed: -0.08 },
  { radius: 6.9, tilt: [0.08, 0, 0.16], speed: 0.055 },
]
const STAR_COLORS = ['#5545A9', '#9B8CFF', '#ffffff']
const initials = (n) => n.replace(/[^A-Za-z0-9 ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function Chip({ item, active, onHover }) {
  return (
    <div
      className={`flex select-none flex-col items-center gap-1.5 transition-all duration-500 ${active === false ? 'opacity-30' : 'opacity-100'}`}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      <span
        className="grid h-11 w-11 place-items-center rounded-full border border-star/20 shadow-[0_0_24px_rgba(155,140,255,0.35)]"
        style={{ background: item.bgColor || '#171B40' }}
      >
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-6 w-6 object-contain" draggable={false} />
        ) : (
          <span className="font-display text-xs font-semibold text-white">{initials(item.name)}</span>
        )}
      </span>
      <span className="data whitespace-nowrap text-[0.55rem] uppercase tracking-[0.14em] text-star/80">{item.name}</span>
    </div>
  )
}

function Orbit({ ring, items, index, activeRing, paused, setPaused, motion }) {
  const group = useRef()
  const points = useMemo(
    () => Array.from({ length: 161 }, (_, i) => [Math.cos((i / 160) * TAU) * ring.radius, 0, Math.sin((i / 160) * TAU) * ring.radius]),
    [ring.radius]
  )
  useFrame((_, delta) => {
    if (motion && !paused) group.current.rotation.y += delta * ring.speed
  })
  const isActive = activeRing === null ? null : activeRing === index
  return (
    <group rotation={ring.tilt}>
      <Line points={points} color={isActive ? '#D9E4FF' : '#9B8CFF'} lineWidth={isActive ? 1.4 : 0.8} transparent opacity={isActive ? 0.8 : 0.28} />
      <group ref={group}>
        {items.map((item, i) => {
          const a = (i / items.length) * TAU + index * 0.7
          return (
            <Html key={item.name} position={[Math.cos(a) * ring.radius, 0, Math.sin(a) * ring.radius]} center distanceFactor={11} zIndexRange={[20, 0]}>
              <Chip item={item} active={isActive === null ? null : isActive} onHover={setPaused} />
            </Html>
          )
        })}
      </group>
    </group>
  )
}

function Rig() {
  const { camera, size } = useThree()
  useFrame((state) => {
    const portrait = size.width / size.height < 0.9
    const ox = portrait ? 0 : -3.4
    const baseZ = portrait ? 25 : 17.5
    camera.position.x += (ox + state.pointer.x * 0.8 - camera.position.x) * 0.04
    camera.position.y += (6 + state.pointer.y * 0.6 - camera.position.y) * 0.04
    camera.position.z = baseZ
    camera.lookAt(ox, 0, 0)
  })
  return null
}

export default function Stack() {
  const { lite, motion } = useExperience()
  const [activeRing, setActiveRing] = useState(null)
  const [paused, setPaused] = useState(false)
  const root = useRef(null)
  const total = technos.rows.reduce((n, r) => n + r.items.length, 0)
  useReveal(root)

  return (
    <div ref={root} className="relative">
      <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden" aria-labelledby="stack-title">
        <SpaceCanvas camera={{ position: [0, 6, 16], fov: 45 }} label={`Système orbital de ${total} technologies réparties en ${technos.rows.length} catégories`}>
          <Starfield count={lite ? 2000 : 6000} radius={300} />
          <Sun radius={1.2} colors={STAR_COLORS} corona="#9B8CFF" coronaScale={5} light={false} animate={motion} />
          {technos.rows.map((row, i) => (
            <Orbit key={row.title} ring={RINGS[i % RINGS.length]} items={row.items} index={i} activeRing={activeRing} paused={paused} setPaused={setPaused} motion={motion} />
          ))}
          <Rig />
        </SpaceCanvas>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2 bg-gradient-to-t from-void to-transparent" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-16 md:px-10 md:pb-14 lg:max-w-2xl">
          <p data-hero className="eyebrow">
            03 — Stack
          </p>
          <SplitTitle lines={['Mon stack', 'de combat.']} className="display mt-5 text-[clamp(2.4rem,min(7vw,10vh),6.5rem)] font-medium" lineClassName="last:text-glow" />
          <p data-hero className="mt-6 max-w-lg text-sm leading-relaxed text-star/75 md:text-base">
            {technos.text}
          </p>
        </div>

        <nav aria-label="Catégories" className="absolute bottom-24 right-10 z-30 hidden lg:block">
          <ol className="space-y-2 text-right">
            {technos.rows.map((row, i) => (
              <li key={row.title}>
                <a
                  href={`#cat-${i}`}
                  onPointerEnter={() => setActiveRing(i)}
                  onPointerLeave={() => setActiveRing(null)}
                  onFocus={() => setActiveRing(i)}
                  onBlur={() => setActiveRing(null)}
                  className="group flex items-center justify-end gap-4 py-2"
                >
                  <span className={`font-display text-sm transition-colors ${activeRing === i ? 'text-star' : 'text-star/50 group-hover:text-star'}`}>{row.title}</span>
                  <span className="data w-6 text-[0.6rem] text-muted">{String(row.items.length).padStart(2, '0')}</span>
                  <span className={`block h-px transition-all duration-700 ${activeRing === i ? 'w-12 bg-glow' : 'w-5 bg-star/30'}`} />
                </a>
              </li>
            ))}
          </ol>
          <p className="data mt-6 text-[0.6rem] tracking-wider text-muted">Survolez une orbite · {total} technologies</p>
        </nav>
      </section>

      {/* Liste lisible */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 py-24 md:px-10" aria-label="Technologies par catégorie">
        {technos.rows.map((row, i) => (
          <div key={row.title} id={`cat-${i}`} className="mb-20 scroll-mt-28 last:mb-0">
            <ChapterHead index={`0${i + 1}`} kicker={`${row.items.length} outils`} />
            <h2 className="reveal display mb-10 text-[clamp(2rem,4.5vw,3.6rem)] font-medium">{row.title}</h2>
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-star/10 bg-star/10 sm:grid-cols-3 lg:grid-cols-5">
              {row.items.map((it) => (
                <li key={it.name} className="reveal group flex items-center gap-4 bg-void p-5 transition-colors hover:bg-deep/60">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-star/10" style={{ background: it.bgColor }}>
                    {it.imageUrl ? (
                      <img src={it.imageUrl} alt="" loading="lazy" className="h-5 w-5 object-contain" />
                    ) : (
                      <span className="font-display text-[0.65rem] font-semibold text-white">{initials(it.name)}</span>
                    )}
                  </span>
                  <span className="text-sm text-star/85 group-hover:text-star">{it.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <Footer />
    </div>
  )
}
