import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import SplitTitle from '../components/SplitTitle.jsx'
import { Backdrop, ChapterHead, Footer, SocialLinks, useReveal } from '../components/Shared.jsx'
import { contact, services } from '../data/portfolio.js'

const ICONS = [
  // Développement web
  <path key="a" d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" />,
  // Git & GitHub
  <g key="b">
    <circle cx="6" cy="6" r="2" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="9" r="2" />
    <path d="M6 8v8M18 11c0 4-6 3-12 5" />
  </g>,
  // Design graphique
  <path key="c" d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 7l3 3" />,
  // Conseil
  <path key="d" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
]

const EMPTY = { name: '', email: '', subject: '', message: '' }

function Field({ label, name, type = 'text', value, onChange, textarea }) {
  const id = `f-${name}`
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div className="group relative">
      <label htmlFor={id} className="data text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors group-focus-within:text-glow">
        {label}
      </label>
      <Tag
        id={id}
        name={name}
        type={textarea ? undefined : type}
        rows={textarea ? 5 : undefined}
        required
        value={value}
        onChange={onChange}
        className="mt-2 w-full resize-none border-0 border-b border-star/20 bg-transparent pb-3 text-lg text-star outline-none transition-colors placeholder:text-star/25 focus:border-glow"
      />
    </div>
  )
}

export default function Contact() {
  const root = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle')
  useReveal(root)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const { serviceId, templateId, publicKey } = contact.emailjs
      await emailjs.send(serviceId, templateId, form, publicKey)
      setStatus('success')
      setForm(EMPTY)
    } catch (err) {
      console.error('EmailJS :', err)
      setStatus('error')
    }
  }

  return (
    <div ref={root} className="relative">
      <Backdrop colorB="#5545A9" />
      <div className="relative z-10">
        <header className="mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-32 md:px-10">
          <p data-hero className="eyebrow">
            05 — Contact
          </p>
          <SplitTitle lines={['Parlons de', 'votre projet.']} className="display mt-6 text-[clamp(3rem,10vw,9rem)] font-medium" lineClassName="last:text-glow" />
          <p data-hero className="mt-8 max-w-xl font-display text-xl font-light leading-snug text-star/80">
            {contact.text}
          </p>
        </header>

        {/* Services */}
        <section className="mx-auto max-w-6xl px-5 py-20 md:px-10" aria-labelledby="services-t">
          <ChapterHead index="01" kicker="Services" />
          <h2 id="services-t" className="reveal display mb-12 text-[clamp(2.2rem,5.5vw,4.6rem)] font-medium">
            {services.title}
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-3xl border border-star/10 bg-star/10 sm:grid-cols-2">
            {services.list.map((s, i) => (
              <li key={s.title} className="reveal group relative bg-void p-8 transition-colors hover:bg-deep/50 md:p-10">
                <div className="flex items-start justify-between">
                  <svg viewBox="0 0 24 24" className="h-9 w-9 fill-none stroke-glow" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICONS[i % ICONS.length]}
                  </svg>
                  <span className="data text-xs text-muted">0{i + 1}</span>
                </div>
                <h3 className="display mt-10 text-3xl font-medium transition-colors group-hover:text-glow">{s.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{s.description}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Contact */}
        <section className="mx-auto max-w-6xl px-5 py-24 md:px-10" aria-labelledby="contact-t">
          <ChapterHead index="02" kicker="Écrire" />
          <div className="grid gap-16 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <h2 id="contact-t" className="reveal display text-[clamp(2.2rem,5vw,4rem)] font-medium">
                {contact.title}
              </h2>
              <dl className="reveal mt-12 space-y-7">
                {[
                  ['E-mail', contact.email, `mailto:${contact.email}`],
                  ['Téléphone', contact.phoneDisplay, `tel:${contact.phoneIntl}`],
                  ['Localisation', contact.location],
                ].map(([k, v, href]) => (
                  <div key={k} className="border-t border-star/10 pt-4">
                    <dt className="data text-[0.6rem] uppercase tracking-[0.2em] text-muted">{k}</dt>
                    <dd className="mt-2 font-display text-xl text-star">
                      {href ? (
                        <a href={href} className="transition-colors hover:text-glow">
                          {v}
                        </a>
                      ) : (
                        v
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <SocialLinks className="reveal mt-10" />
            </div>

            <form onSubmit={onSubmit} className="reveal space-y-8" aria-describedby="form-status">
              <div className="grid gap-8 sm:grid-cols-2">
                <Field label="Nom" name="name" value={form.name} onChange={onChange} />
                <Field label="E-mail" name="email" type="email" value={form.email} onChange={onChange} />
              </div>
              <Field label="Sujet" name="subject" value={form.subject} onChange={onChange} />
              <Field label="Votre message" name="message" value={form.message} onChange={onChange} textarea />
              <div className="flex flex-wrap items-center gap-6">
                <button type="submit" className="btn-cosmic disabled:opacity-50" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Envoi en cours…' : 'Envoyer le message →'}
                </button>
                <p id="form-status" role="status" className="data text-xs">
                  {status === 'success' && <span className="text-glow">Votre message a bien été envoyé, merci !</span>}
                  {status === 'error' && <span className="text-[#ff9b9b]">L'envoi a échoué. Réessayez ou écrivez-moi directement par e-mail.</span>}
                </p>
              </div>
            </form>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  )
}
