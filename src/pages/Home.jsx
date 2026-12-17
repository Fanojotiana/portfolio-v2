import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import SpaceCanvas from '../components/SpaceCanvas.jsx'
import SplitTitle from '../components/SplitTitle.jsx'
import Starfield from '../three/Starfield.jsx'
import Planet from '../three/Planet.jsx'
import { NebulaBackdrop } from '../three/Nebula.jsx'
import { useExperience } from '../context/Experience.jsx'
import { ROUTES } from '../components/Nav.jsx'
import { contact, experiences, profile, projectRows } from '../data/portfolio.js'

const WORLD = {
  options: {
    palette: ['#10123a', '#1d2266', '#2f3192', '#5545A9', '#7465d6', '#9B8CFF', '#b9c8ff', '#e6ecff'],
    seed: 2026,
    bands: 6,
    turbulence: 0.36,
    storm: { x: -0.55, y: -0.28, z: 0.78, r: 0.14, color: '#e8ecff' },
  },
  rings: { inner: 2.2, outer: 3.4, palette: ['#1d2266', '#9B8CFF', '#D9E4FF', '#5545A9'], tilt: 0, id: 'fano', opacity: 0.8 },
}
const MOON = { palette: ['#1b1d33', '#4a4d6e', '#8a8fb5', '#c9cfee'], seed: 12, scale: 3 }

function Rig({ warp, motion }) {
  const { camera, size } = useThree()
  const intro = useRef({ v: motion ? 1 : 0 })
  const look = useMemo(() => new THREE.Vector3(0, 0.2, 0), [])

  useLayoutEffect(() => {
    if (!motion) return
    const t = gsap.to(intro.current, { v: 0, duration: 3.2, ease: 'expo.out', delay: 0.2 })
    return () => t.kill()
  }, [motion])

  useFrame((state, delta) => {
    const portrait = size.width / size.height < 0.9
    const baseZ = portrait ? 12.5 : 8.4
    const k = 1 - Math.exp(-delta * 2.2)
    const px = motion ? state.pointer.x : 0
    const py = motion ? state.pointer.y : 0
    // On desktop the world sits on the right, leaving the left for the editorial copy
    const offsetX = portrait ? 0 : -2.3
    camera.position.x += (offsetX + px * 0.9 - camera.position.x) * k
    camera.position.y += ((portrait ? -1.2 : 0.4) + py * 0.55 - camera.position.y) * k
    camera.position.z = baseZ + intro.current.v * 10 - warp.current.push * (baseZ - 2.6)
    // Portrait: aim below the planet so it floats in the upper half, clear of the copy
    look.set(offsetX, portrait ? -2.4 : 0.2, 0)
    camera.lookAt(look)
  })
  return null
}

function World({ lite, motion, warp }) {
  const group = useRef()
  const moonPivot = useRef()
  useFrame((state, delta) => {
    if (!motion) return
    group.current.rotation.x += (-state.pointer.y * 0.12 - group.current.rotation.x) * 0.03
    group.current.rotation.z += (state.pointer.x * 0.08 - group.current.rotation.z) * 0.03
    moonPivot.current.rotation.y += delta * 0.18 * (1 + warp.current.push * 6)
  })
  return (
    <group ref={group} position={[0, 0.2, 0]}>
      <Planet
        id="fano-world"
        painter="gas"
        options={WORLD.options}
        radius={1.7}
        textureSize={lite ? 512 : 1024}
        segments={lite ? 48 : 96}
        spin={0.06}
        animate={motion}
        axialTilt={-0.3}
        rotation={[0.38, 0, 0]}
        atmosphere={{ color: '#9B8CFF', intensity: 1.35, halo: 1.22 }}
        rings={WORLD.rings}
      />
      <group ref={moonPivot} rotation={[0.3, 0.6, 0.2]}>
        <Planet id="fano-moon" painter="rocky" options={MOON} radius={0.2} position={[4.4, 0, 0]} spin={0.2} animate={motion} atmosphere={{ color: '#D9E4FF', intensity: 0.5, halo: 1.1 }} />
      </group>
    </group>
  )
}

export default function Home() {
  const { go, motion, lite } = useExperience()
  const warp = useRef({ speed: 1, push: 0 })
  const root = useRef(null)
  const current = experiences[0]
  const projectCount = projectRows.reduce((n, r) => n + r.projects.length, 0)

  useLayoutEffect(() => {
    if (!motion) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.5 })
        .from('[data-char]', { yPercent: 115, rotate: 6, duration: 1.3, ease: 'expo.out', stagger: 0.025 })
        .from('[data-fade]', { opacity: 0, y: 18, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, '-=0.9')
        .from('[data-line]', { scaleX: 0, transformOrigin: 'left', duration: 1.4, ease: 'expo.inOut' }, '-=1.2')
    }, root)
    return () => ctx.revert()
  }, [motion])

  const warpTo = (to) => {
    if (!motion) return go(to)
    gsap
      .timeline()
      .to(warp.current, { speed: 70, push: 1, duration: 1.4, ease: 'power3.in' }, 0)
      .to('[data-ui]', { opacity: 0, y: -12, duration: 0.6, stagger: 0.04, ease: 'power2.in' }, 0)
      .add(() => go(to), 0.75)
  }

  return (
    <section ref={root} className="relative h-[100svh] min-h-[600px] w-full overflow-hidden" aria-labelledby="home-title">
      <SpaceCanvas camera={{ position: [0, 0.4, 18], fov: 42, near: 0.1, far: 1000 }} label="Planète violette à anneaux, signature visuelle du portfolio">
        <NebulaBackdrop animate={motion} intensity={1} />
        <Starfield count={lite ? 2500 : 9000} flow speedRef={warp} />
        <ambientLight intensity={0.06} />
        <directionalLight position={[-6, 3, 5]} intensity={2.6} color="#eef2ff" />
        <pointLight position={[6, -2, -6]} intensity={40} color="#5545A9" />
        <World lite={lite} motion={motion} warp={warp} />
        <Rig warp={warp} motion={motion} />
      </SpaceCanvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-void via-void/70 to-transparent lg:h-1/2" />
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-2/3 bg-gradient-to-r from-void/80 to-transparent lg:block" />

      <aside data-ui className="absolute bottom-36 right-10 hidden xl:block" aria-label="En bref">
        <dl data-fade className="data w-64 space-y-3 text-[0.66rem] uppercase tracking-[0.16em]">
          {[
            ['Poste', `${current.company}`],
            ['Base', 'Antananarivo, MG'],
            ['Projets', `${projectCount} réalisés`],
            ['Statut', 'Ouvert aux missions'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-star/10 pb-2">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right text-star">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <div className="absolute inset-0 flex flex-col justify-end px-5 pb-16 pt-24 md:px-10 md:pb-12 md:pt-28">
        <div data-ui>
          <p data-fade className="eyebrow mb-5">
            {profile.fullName} — {contact.country}
          </p>
          <SplitTitle id="home-title" lines={['Développeur', 'web fullstack']} className="display text-[clamp(2.4rem,min(8.2vw,11vh),8rem)] font-medium uppercase" lineClassName="last:text-glow" />
          <div data-line className="hairline mt-[clamp(1rem,3vh,2rem)] w-40" />
          <p data-fade className="mt-[clamp(1rem,3vh,1.5rem)] max-w-xl text-[0.95rem] leading-relaxed text-star/75 md:text-base">
            {profile.heroText.before} <span className="font-medium text-star">{profile.heroText.highlight}</span>
            {profile.heroText.after}
          </p>
          <div data-fade className="mt-[clamp(1.25rem,3.5vh,2rem)] flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => warpTo('/projets')} className="btn-cosmic">
              <span>Explorer mes projets</span>
              <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden="true">
                <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" strokeWidth="1" />
              </svg>
            </button>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault()
                go('/contact')
              }}
              className="btn-ghost px-4 py-3"
            >
              Me contacter →
            </a>
          </div>
        </div>

        <nav data-ui aria-label="Chapitres" className="no-scrollbar mt-10 hidden gap-8 overflow-x-auto border-t border-star/10 pt-5 md:flex [@media(max-height:760px)]:hidden">
          {ROUTES.slice(1).map((r, i) => (
            <a
              key={r.to}
              data-fade
              href={r.to}
              onClick={(e) => {
                e.preventDefault()
                go(r.to)
              }}
              className="btn-ghost flex shrink-0 items-baseline gap-2"
            >
              <span className="text-glow/70">0{i + 2}</span> {r.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
