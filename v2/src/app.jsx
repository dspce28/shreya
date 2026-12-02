import { useContext, useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring, useTransform, useMotionValue } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Menu, Play, X, Pause, Sparkles, MapPin } from 'lucide-react'
import { EASE, MotionContext, useMotionOn, useMotionState } from './shared.js'
import { WorkSection } from './work.jsx'

/* ------------------------------------------------------------------ */
/* Owner data used by the core sections. Facts only — nothing invented. */
/* ------------------------------------------------------------------ */
const OWNER = {
  first: 'Shreya',
  last: 'Patel',
  email: 'dsp.ce28@gmail.com',
  city: 'Ahmedabad, India',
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
        <a href="#top" className="wordmark" aria-label="Shreya Patel — home">SHREYA<sup>™</sup></a>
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
          <a href="#contact" className="talk-btn">Let’s talk <ArrowUpRight size={15} aria-hidden="true" /></a>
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

      <motion.figure className="portrait" style={on ? { y: drift, scale } : undefined} {...(on ? { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease: EASE, delay: 0.3 } } : {})}>
        <div className="portrait-light" aria-hidden="true" />
        <img src="/Asset/portrait.webp" width="666" height="1042" alt="Shreya Patel in a blue and magenta silk saree, smiling" fetchpriority="high" />
      </motion.figure>

      <div className="hero-left">
        <motion.p className="hello" {...rise(0.2)}>Hello, I’m</motion.p>
        <motion.h1 id="hero-name" className="hero-name" {...rise(0.3)}>
          <span>{OWNER.first}</span>
          <span>{OWNER.last}<b className="dot">.</b></span>
        </motion.h1>
        <motion.p className="roles" {...rise(0.45)}>{OWNER.roles.join(' & ').replace(' & ', ', ')}</motion.p>
        <motion.p className="statement" {...rise(0.55)}>{OWNER.statement[0]}<br />{OWNER.statement[1]}</motion.p>
        <motion.div {...rise(0.65)}>
          <Magnetic href="#work" className="cta">See my work <ArrowDown size={16} aria-hidden="true" /></Magnetic>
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
function Stub({ id, pre, accent, note }) {
  return (
    <section id={id} className="stub">
      <Reveal>
        <p className="eyebrow">{note}</p>
        <Heading pre={pre} accent={accent} />
      </Reveal>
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
        <Stub id="services" pre="WHAT I" accent="build." note="Phase 3 — services" />
        <Stub id="about" pre="ONE BUILDER," accent="three" note="Phase 4 — about" />
        <Stub id="contact" pre="LET’S WORK" accent="together." note="Phase 5 — contact" />
      </main>
    </MotionContext.Provider>
  )
}
