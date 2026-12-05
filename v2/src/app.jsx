import { useContext, useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Menu, Play, X, Pause, Sparkles, MapPin, Mail, Instagram, Phone, Send } from 'lucide-react'
import { EASE, MotionContext, useMotionOn, useMotionState } from './shared.js'
import { WorkSection } from './work.jsx'
import LivingPortrait from './portrait.jsx'
import { ThreeSides, ServicesBento } from './extras.jsx'
import { AboutFull, DataFlow, AgentsRail, Spotlight } from './extras2.jsx'
import { Journey, BuildingInPublic, LatestBuild, Footer } from './extras3.jsx'

/* ------------------------------------------------------------------ */
/* Owner data used by the core sections. Facts only — nothing invented. */
/* ------------------------------------------------------------------ */
const OWNER = {
  first: 'Shreya',
  last: 'Patel',
  email: 'dsp.ce28@gmail.com',
  city: 'Ahmedabad, India',
  clients: 'Clients across India, USA, Canada, UK, Ukraine, South Africa & Dubai',
  roles: ['AI Developer', 'Prompt Engineer', 'IT Solutions Leader'],
  statement: ['I build AI tools.', 'I make them useful.'],
  manifesto: 'Legal, health, retail, creators — every tool starts with a real workflow.',
  stats: [
    { big: '3', label: 'Disciplines', sub: 'AI · Business · Teaching' },
    { big: '2009', label: 'In tech since', sub: 'Engineer → educator → builder' },
    { big: 'AI', label: 'What ships', sub: 'Live AI products in production' },
  ],
  disciplines: ['AI Development', 'Prompt Engineering', 'LLM Automation', 'Legal-tech AI', 'Health-tech AI', 'Creator Tools', 'Web Design', 'IT Consulting', 'Teaching'],
}

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

/* ------------------------------------------------------------------ */
/* Shared building blocks                                              */
/* ------------------------------------------------------------------ */

/** Section entrance: y 32, blur 8, opacity 0 → in, 0.75s, replays on re-entry. Static when Motion is off. */
export function Reveal({ as = 'div', delay = 0, children, className, ...rest }) {
  const on = useMotionOn()
  const M = motion[as]
  if (!on) {
    const Tag = as
    return <Tag className={className} {...rest}>{children}</Tag>
  }
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: 32, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 0.75, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

/** Heading with one word swapped for the serif italic accent: <Heading pre="MADE TO" accent="move." /> */
export function Heading({ as: Tag = 'h2', pre, accent, post, className = '', id }) {
  return (
    <Tag id={id} className={'display ' + className}>
      {pre}{pre && ' '}<em className="accent">{accent}</em>{post && ' '}{post}
    </Tag>
  )
}

/** Button that leans toward the pointer (only with Motion on and a fine pointer). */
export function Magnetic({ children, className = '', strength = 0.3, ...rest }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const move = e => {
    if (!on || e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  const reset = () => { x.set(0); y.set(0) }
  return (
    <motion.a ref={ref} className={className} style={{ x, y }} onPointerMove={move} onPointerLeave={reset} {...rest}>
      {children}
    </motion.a>
  )
}

/* ------------------------------------------------------------------ */
/* Ambient layers                                                      */
/* ------------------------------------------------------------------ */
function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
    </div>
  )
}

function CursorGlow() {
  const on = useMotionOn()
  const ref = useRef(null)
  useEffect(() => {
    if (!on || !matchMedia('(pointer: fine)').matches) return
    const el = ref.current
    let raf = 0
    const move = e => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; el.style.opacity = 1 })
    }
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [on])
  if (!on) return null
  return <div ref={ref} className="cursor-glow" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */
function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const els = ids.map(id => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) }),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return active
}

function Header() {
  const { motion: on, toggle } = useContext(MotionContext)
  const active = useActiveSection(NAV.map(n => n.id))
  const [open, setOpen] = useState(false)
  const menuBtn = useRef(null)
  const firstLink = useRef(null)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    if (!open) return
    firstLink.current?.focus()
    const onKey = e => { if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus() } }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  return (
    <>
    <header className="site-header">
      <div className="hdr-inner">
        <a href="#top" className="wordmark">SHREYA<sup>™</sup></a>
        <nav className="nav" aria-label="Main">
          {NAV.map(n => (
            <a key={n.id} href={'#' + n.id} className={active === n.id ? 'is-active' : ''} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
          ))}
        </nav>
        <div className="hdr-actions">
          <button type="button" className="motion-btn" onClick={toggle} aria-pressed={on}>
            {on ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>Motion {on ? 'on' : 'off'}</span>
          </button>
          <a href="#contact" className="talk-btn" data-face-hearts>Let’s talk <ArrowUpRight size={15} aria-hidden="true" /></a>
          <button ref={menuBtn} type="button" className="menu-btn" aria-expanded={open} aria-controls="phone-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <motion.div className="progress" style={{ scaleX: on ? progress : scrollYProgress }} aria-hidden="true" />
    </header>
      <div id="phone-menu" className={'phone-menu' + (open ? ' open' : '')} hidden={!open}>
      <nav aria-label="Mobile">
        {NAV.map((n, i) => (
          <a key={n.id} ref={i === 0 ? firstLink : undefined} href={'#' + n.id} onClick={() => setOpen(false)}>
            <span className="pm-num">0{i + 1}</span>{n.label}
          </a>
        ))}
        <button type="button" className="motion-btn big" onClick={toggle} aria-pressed={on}>Motion {on ? 'on' : 'off'}</button>
      </nav>
    </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
function Wordmark() {
  const on = useMotionOn()
  const letters = 'PORTFOLIO'.split('')
  return (
    <div className="hero-wordmark" aria-hidden="true">
      {letters.map((l, i) => (
        <motion.span
          key={i}
          initial={on ? { y: '105%', opacity: 0 } : false}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.07 }}
        >{l}</motion.span>
      ))}
    </div>
  )
}

function Hero() {
  const on = useMotionOn()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [0, 90])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.07])
  const rise = (d = 0) => on ? { initial: { opacity: 0, y: 24, filter: 'blur(8px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: 0.8, ease: EASE, delay: d } } : {}

  return (
    <section id="top" ref={ref} className="hero" aria-labelledby="hero-name">
      <Wordmark />

      <figure className="portrait">
        <motion.div className="portrait-move" style={on ? { y: drift, scale } : undefined} {...(on ? { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease: EASE, delay: 0.3 } } : {})}>
          <LivingPortrait />
        </motion.div>
      </figure>

      <div className="hero-left">
        <motion.p className="hello" {...rise(0.2)}>Hello, I’m</motion.p>
        <motion.h1 id="hero-name" className="hero-name" {...(on ? { initial: { y: 24, filter: 'blur(6px)' }, animate: { y: 0, filter: 'blur(0px)' }, transition: { duration: 0.8, ease: EASE, delay: 0.1 } } : {})}>
          <span>{OWNER.first}</span>
          <span>{OWNER.last}<b className="dot">.</b></span>
        </motion.h1>
        <motion.p className="roles" {...rise(0.45)}>{OWNER.roles.join(' & ').replace(' & ', ', ')}</motion.p>
        <motion.p className="statement" {...rise(0.55)}>{OWNER.statement[0]}<br />{OWNER.statement[1]}</motion.p>
        <motion.div {...rise(0.65)}>
          <Magnetic href="#work" className="cta" data-face-hearts>See my work <ArrowDown size={16} aria-hidden="true" /></Magnetic>
        </motion.div>
        <motion.p className="manifesto" {...rise(0.75)}><Sparkles size={14} aria-hidden="true" /> {OWNER.manifesto}</motion.p>
      </div>

      <motion.aside className="hero-right" aria-label="At a glance" {...rise(0.8)}>
        <p className="tagline"><span className="spark" aria-hidden="true">✺</span> Fifteen years.<br />One thread: useful tech.</p>
        <ul className="stats">
          {OWNER.stats.map(s => (
            <li key={s.label}>
              <span className="stat-big">{s.big}</span>
              <span className="stat-txt"><b>{s.label}</b>{s.sub}</span>
            </li>
          ))}
        </ul>
        <p className="place"><MapPin size={14} aria-hidden="true" /> {OWNER.city}</p>
        <p className="place clients">{OWNER.clients}</p>
      </motion.aside>

      <div className="hero-bar">
        <button type="button" className="hb-item" onClick={e => window.dispatchEvent(new CustomEvent('open-work', { detail: { title: 'DocketSync', from: e.currentTarget } }))}><span className="hb-play"><Play size={11} aria-hidden="true" /></span>Open latest build</button>
        <a href="#work" className="hb-item hb-center">Scroll to discover <ArrowDown size={13} aria-hidden="true" /></a>
        <span className="hb-item hb-right">Edition 2026 / Ahmedabad</span>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Ticker                                                              */
/* ------------------------------------------------------------------ */
function Ticker() {
  const items = [...OWNER.disciplines, ...OWNER.disciplines]
  return (
    <div className="ticker-wrap">
    <div className="ticker" role="region" aria-label="Disciplines">
      <ul className="sr-only">{OWNER.disciplines.map(d => <li key={d}>{d}</li>)}</ul>
      <div className="ticker-track" aria-hidden="true">
        {items.map((d, i) => <span key={i}>{d}<i>✦</i></span>)}
      </div>
    </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Placeholders for the sections built in later phases                 */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* About · Services · Contact                                           */
/* ------------------------------------------------------------------ */
const ABOUT = 'For more than fifteen years I have worked across technology, business and teaching — from computer-science classrooms to enterprise and government IT programs. Today I build AI tools that take slow, manual work off the desks of advocates, doctors, retailers and creators. Let’s build something useful together.'
const SERVICES = [
  { name: 'AI Tool Development', text: 'Custom AI applications built around one real workflow — from prompt design to a deployed tool your team uses every day.' },
  { name: 'Workflow Automation', text: 'Email, documents, sheets and calendars wired together with AI, so repetitive work runs on its own and people review instead of retype.' },
  { name: 'AI-Powered Websites', text: 'Fast, modern websites with motion and 3D, designed and shipped end to end — from first sketch to live hosting.' },
  { name: 'Business & Technology Strategy', text: 'Solution design, proposals and RFPs, and delivery planning that connect commercial goals to the right technical choices.' },
  { name: 'Teaching & Mentorship', text: 'Workshops, expert talks and hands-on training in AI, blockchain and cyber security for students, faculty and teams.' },
]
const CONTACT = { email: 'dsp.ce28@gmail.com', instagram: 'shreya.unstoppable', phone: '+91 96010 50241', whatsapp: '919601050241' }

/** Character-by-character scroll reveal (opacity 0.2 → 1); plain text when Motion is off.
 *  One scroll value drives a CSS variable; every character works out its own opacity in CSS,
 *  so scrolling costs no React work and no per-character animation objects. */
function AnimatedText({ text, className }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.35'] })
  useMotionValueEvent(scrollYProgress, 'change', v => ref.current?.style.setProperty('--p', v.toFixed(4)))
  useEffect(() => { ref.current?.style.setProperty('--p', scrollYProgress.get().toFixed(4)) }, [on, scrollYProgress])
  if (!on) return <p ref={ref} className={className}>{text}</p>
  const words = text.split(' '), total = text.length
  let pos = 0
  return (
    <p ref={ref} className={className + ' atext'} style={{ '--w': (8 / total).toFixed(4) }}>
      <span className="sr-only">{text}</span>
      {words.map((w, wi) => {
        const chars = (w + (wi < words.length - 1 ? ' ' : '')).split('')
        const el = <span key={wi} className="aw" aria-hidden="true">{chars.map((c, ci) => <span key={ci} className="ac" style={{ '--s': ((pos + ci) / total).toFixed(4) }}>{c}</span>)}</span>
        pos += chars.length
        return el
      })}
    </p>
  )
}

function Contact() {
  const [form, setForm] = useState({ name: '', type: 'AI tool', message: '' })
  const send = e => {
    e.preventDefault()
    const text = `Hi Shreya, I'm ${form.name || '—'}. Project type: ${form.type}.\n\n${form.message}`
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <Reveal>
        <p className="eyebrow">09 / Contact</p>
        <Heading id="contact-h" pre="LET’S WORK" accent="together." />
      </Reveal>
      <div className="contact-grid">
        <Reveal className="contact-links">
          <a href={`mailto:${CONTACT.email}`}><Mail size={18} aria-hidden="true" /><span>{CONTACT.email}</span></a>
          <a href={`https://www.instagram.com/${CONTACT.instagram}/`} target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden="true" /><span>@{CONTACT.instagram}</span></a>
          <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}><Phone size={18} aria-hidden="true" /><span>{CONTACT.phone}</span></a>
          <p><MapPin size={18} aria-hidden="true" /><span>{OWNER.city}</span></p>
          <LatestBuild />
        </Reveal>
        <Reveal as="form" className="contact-form" delay={0.1} onSubmit={send}>
          <label>Your name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" required /></label>
          <label>Project type
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {['AI tool', 'Automation', 'Website', 'Strategy / consulting', 'Training / talk', 'Something else'].map(o => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label>Message<textarea rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required /></label>
          <button type="submit" className="cta"><Send size={16} aria-hidden="true" /> Open WhatsApp draft</button>
          <p className="form-note">This opens WhatsApp with your message written out — nothing is sent until you press send there.</p>
        </Reveal>
      </div>
    </section>
  )
}

export default function App() {
  const state = useMotionState()
  return (
    <MotionContext.Provider value={state}>
      <a href="#main" className="skip">Skip to content</a>
      <Aurora />
      <CursorGlow />
      <Header />
      <main id="main">
        <Hero />
        <Ticker />
        <WorkSection Reveal={Reveal} Heading={Heading} />
        <ServicesBento Reveal={Reveal} Heading={Heading} />
        <ThreeSides Reveal={Reveal} />
        <AboutFull Reveal={Reveal} Heading={Heading} AnimatedText={AnimatedText} bio={ABOUT} />
        <DataFlow Reveal={Reveal} Heading={Heading} />
        <AgentsRail Reveal={Reveal} Heading={Heading} />
        <Spotlight Reveal={Reveal} />
        <Journey Reveal={Reveal} Heading={Heading} />
        <BuildingInPublic />
        <Contact />
      </main>
      <Footer email={CONTACT.email} phone={CONTACT.phone} instagram={CONTACT.instagram} />
    </MotionContext.Provider>
  )
}
