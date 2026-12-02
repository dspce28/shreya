import { useContext, useEffect, useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Mail, Instagram, Phone, MapPin, Send, Pause, Play } from 'lucide-react'
import { MotionContext, useMotionOn, useMotionState } from './shared.js'
import { WorkSection, WorkDialog, Img } from './work.jsx'
import projects from './data/projects.json'

/* ------------------------------------------------------------------ */
/* Owner data — facts only. Edit here to retarget the page.            */
/* ------------------------------------------------------------------ */
const OWNER = {
  name: 'Shreya',
  email: 'dsp.ce28@gmail.com',
  instagram: 'shreya.unstoppable',
  phone: '+91 96010 50241',
  whatsapp: '919601050241',
  city: 'Ahmedabad, India',
  heroLine: 'an AI developer turning slow, manual work into calm, useful tools',
  about:
    'For more than fifteen years I have worked across technology, business and teaching — from computer-science classrooms to enterprise and government IT programs. Today I build AI tools that take slow, manual work off the desks of advocates, doctors, retailers and creators. Let’s build something useful together!',
}

const SERVICES = [
  { name: 'AI Tool Development', text: 'Custom AI applications built around one real workflow — from prompt design to a deployed tool your team uses every day.' },
  { name: 'Workflow Automation', text: 'Email, documents, sheets and calendars wired together with AI, so repetitive work runs on its own and people review instead of retype.' },
  { name: 'AI-Powered Websites', text: 'Fast, modern websites with motion and 3D, designed and shipped end to end — from first sketch to live hosting.' },
  { name: 'Business & Technology Strategy', text: 'Solution design, proposals and RFPs, and delivery planning that connect commercial goals to the right technical choices.' },
  { name: 'Teaching & Mentorship', text: 'Workshops, expert talks and hands-on training in AI, blockchain and cyber security for students, faculty and teams.' },
]

/* The three stacked case studies: [small top, small bottom, tall right] images from Asset/work. */
const STACK = [
  { title: 'DocketSync', category: 'Legal-tech · AI Product', images: ['docketsync-2.webp', 'docketsync-m.webp', 'docketsync.webp'] },
  { title: 'MedSlay', category: 'Health-tech · AI Product', images: ['medslay-2.webp', 'medslay-m.webp', 'medslay.webp'] },
  { title: 'Divyank', category: 'Health-tech · AI Product', images: ['divyank-2.webp', 'divyank-m.webp', 'divyank.webp'] },
]

const NAV = ['About', 'Services', 'Projects', 'Contact']
const EASE = [0.25, 0.1, 0.25, 1]

/* ------------------------------------------------------------------ */
/* Reusable components                                                  */
/* ------------------------------------------------------------------ */

/** FadeIn wrapper: whileInView, once, margin 50px. Static when Motion is off. */
export function FadeIn({ as = 'div', delay = 0, duration = 0.7, x = 0, y = 30, children, ...rest }) {
  const on = useMotionOn()
  if (!on) { const Tag = as; return <Tag {...rest}>{children}</Tag> }
  const M = motion[as]
  return (
    <M initial={{ opacity: 0, x, y }} whileInView={{ opacity: 1, x: 0, y: 0 }} viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration, delay, ease: EASE }} {...rest}>
      {children}
    </M>
  )
}

/** Magnetic hover: follows the pointer when it is within `padding` px of the element. */
function Magnet({ children, padding = 80, strength = 3, className = '' }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const [t, setT] = useState({ x: 0, y: 0, active: false })
  useEffect(() => {
    if (!on || !matchMedia('(pointer: fine)').matches) return
    const move = e => {
      const el = ref.current; if (!el) return
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const inside = Math.abs(e.clientX - cx) < r.width / 2 + padding && Math.abs(e.clientY - cy) < r.height / 2 + padding
      setT(inside ? { x: (e.clientX - cx) / strength, y: (e.clientY - cy) / strength, active: true } : { x: 0, y: 0, active: false })
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [on, padding, strength])
  return (
    <div ref={ref} className={className} style={{
      transform: `translate3d(${t.x}px, ${t.y}px, 0)`, willChange: 'transform',
      transition: t.active ? 'transform 0.3s ease-out' : 'transform 0.6s ease-in-out',
    }}>{children}</div>
  )
}

function ContactButton({ label = 'Contact me', href = '#contact' }) {
  return (
    <Magnet className="magnet-inline">
      <a href={href} className="contact-btn">{label} <ArrowUpRight size={16} aria-hidden="true" /></a>
    </Magnet>
  )
}

/** Character-by-character scroll reveal (opacity 0.2 → 1). Words never break mid-word. */
function AnimatedText({ text, className }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] })
  if (!on) return <p ref={ref} className={className}>{text}</p>
  const words = text.split(' ')
  const total = text.length
  let pos = 0
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, wi) => {
        const chars = (w + (wi < words.length - 1 ? ' ' : '')).split('')
        const el = (
          <span key={wi} className="aw" aria-hidden="true">
            {chars.map((c, ci) => { const start = (pos + ci) / total; return <Char key={ci} c={c} p={scrollYProgress} range={[start, Math.min(1, start + 1 / total * 8)]} /> })}
          </span>
        )
        pos += chars.length
        return el
      })}
    </p>
  )
}
function Char({ c, p, range }) {
  const opacity = useTransform(p, range, [0.2, 1])
  return <span className="ac"><span className="ac-ghost">{c}</span><motion.span className="ac-live" style={{ opacity }}>{c}</motion.span></span>
}

/* ------------------------------------------------------------------ */
/* Sections                                                             */
/* ------------------------------------------------------------------ */
function Hero() {
  const on = useMotionOn()
  return (
    <section className="hero" id="top">
      <FadeIn as="nav" className="topnav" y={-20} delay={0} aria-label="Main">
        {NAV.map(n => <a key={n} href={'#' + n.toLowerCase()}>{n}</a>)}
      </FadeIn>

      <div className="hero-head-wrap">
        <FadeIn as="h1" className="hero-heading hero-h1" delay={0.15} y={40}>Hi, i&apos;m {OWNER.name}</FadeIn>
      </div>

      {/* The living portrait goes here once the 13 face pictures exist; until then, the still portrait. */}
      <div className="hero-portrait">
        <FadeIn className="hero-portrait-inner" delay={0.6} y={30}>
          <img src="/Asset/portrait.webp" width="666" height="1042" alt="Shreya Patel, smiling, in a blue and magenta silk saree" fetchpriority="high" />
        </FadeIn>
      </div>

      <div className="hero-bottom">
        <FadeIn as="p" className="hero-line" delay={0.35} y={20}>{OWNER.heroLine}</FadeIn>
        <FadeIn delay={0.5} y={20}><ContactButton /></FadeIn>
      </div>
      {!on && <span className="sr-only">Animations are off.</span>}
    </section>
  )
}

function MarqueeSection() {
  const on = useMotionOn()
  const ref = useRef(null)
  const [offset, setOffset] = useState(200)
  useEffect(() => {
    if (!on) { setOffset(200); return }
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const top = ref.current.getBoundingClientRect().top + scrollY
        setOffset((scrollY - top + innerHeight) * 0.3)
      })
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [on])
  const imgs = projects.map(p => ({ src: p.image, alt: p.title, w: p.width, h: p.height }))
  const row1 = imgs.slice(0, 9), row2 = imgs.slice(9)
  const Row = ({ items, x }) => (
    <div className="mq-row" style={{ transform: `translateX(${x}px)`, willChange: 'transform' }}>
      {[...items, ...items, ...items].map((im, i) => (
        <figure className="mq-tile" key={i} aria-hidden={i >= items.length ? 'true' : undefined}>
          <Img src={im.src} alt={i < items.length ? im.alt : ''} width={im.w} height={im.h} />
        </figure>
      ))}
    </div>
  )
  return (
    <section className="marquee" ref={ref} aria-label="Project gallery">
      <Row items={row1} x={offset - 200 - 1200} />
      <Row items={row2} x={-(offset - 200) - 600} />
    </section>
  )
}

function AboutSection() {
  const icons = [
    { src: '/Asset/icons/claude.svg', name: 'Claude', cls: 'tl', x: -80, d: 0.1 },
    { src: '/Asset/icons/gemini.svg', name: 'Gemini', cls: 'bl', x: -80, d: 0.25 },
    { src: '/Asset/icons/python.svg', name: 'Python', cls: 'tr', x: 80, d: 0.15 },
    { src: '/Asset/icons/apps-script.svg', name: 'Apps Script', cls: 'br', x: 80, d: 0.3 },
  ]
  return (
    <section className="about" id="about">
      {icons.map(i => (
        <FadeIn key={i.cls} className={'orb orb-' + i.cls} x={i.x} y={0} delay={i.d} duration={0.9} aria-hidden="true">
          <span className="orb-glass"><img src={i.src} alt="" width="64" height="64" loading="lazy" /></span>
          <span className="orb-label">{i.name}</span>
        </FadeIn>
      ))}
      <div className="about-inner">
        <FadeIn as="h2" className="hero-heading sec-h" y={40}>About me</FadeIn>
        <AnimatedText className="about-text" text={OWNER.about} />
        <ContactButton />
      </div>
    </section>
  )
}

function ServicesSection() {
  return (
    <section className="services" id="services">
      <FadeIn as="h2" className="services-h">Services</FadeIn>
      <ol className="svc-list">
        {SERVICES.map((s, i) => (
          <FadeIn as="li" key={s.name} className="svc" delay={i * 0.1}>
            <span className="svc-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3 className="svc-name">{s.name}</h3>
              <p className="svc-text">{s.text}</p>
            </div>
          </FadeIn>
        ))}
      </ol>
    </section>
  )
}

function StackCard({ item, index, total, progress, onOpen }) {
  const on = useMotionOn()
  const p = projects.find(x => x.title === item.title)
  const targetScale = 1 - (total - 1 - index) * 0.03
  const scale = useTransform(progress, [index / total, 1], [1, targetScale])
  return (
    <div className="stack-slot">
      <motion.article className="stack-card" style={{ scale: on ? scale : 1, top: `${index * 28}px` }}>
        <div className="sc-top">
          <span className="sc-num">{String(index + 1).padStart(2, '0')}</span>
          <div className="sc-titles">
            <span className="sc-cat">{item.category}</span>
            <h3 className="sc-name">{item.title}</h3>
          </div>
          <button type="button" className="live-btn" onClick={e => onOpen(p, e.currentTarget)}>Live project</button>
        </div>
        <div className="sc-grid">
          <div className="sc-col1">
            <Img src={'/Asset/work/' + item.images[0]} alt={`${item.title} detail`} className="sc-img sc-a" />
            <Img src={'/Asset/work/' + item.images[1]} alt={`${item.title} on a phone`} className="sc-img sc-b" />
          </div>
          <Img src={'/Asset/work/' + item.images[2]} alt={`${item.title} home page`} className="sc-img sc-c" />
        </div>
      </motion.article>
    </div>
  )
}

function ProjectsSection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [open, setOpen] = useState(null)
  const back = useRef(null)
  const openItem = useCallback((p, el) => { back.current = el; setOpen(p) }, [])
  const close = useCallback(() => { setOpen(null); requestAnimationFrame(() => back.current?.focus()) }, [])
  return (
    <section className="projects" id="projects">
      <FadeIn as="h2" className="hero-heading sec-h left">Projects</FadeIn>
      <div ref={ref} className="stack">
        {STACK.map((it, i) => <StackCard key={it.title} item={it} index={i} total={STACK.length} progress={scrollYProgress} onOpen={openItem} />)}
      </div>
      <WorkSection />
      {open && <WorkDialog item={open} onClose={close} />}
    </section>
  )
}

function ContactSection() {
  const [form, setForm] = useState({ name: '', type: 'AI tool', message: '' })
  const send = e => {
    e.preventDefault()
    const text = `Hi Shreya, I'm ${form.name || '—'}. Project type: ${form.type}.\n\n${form.message}`
    window.open(`https://wa.me/${OWNER.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  return (
    <section className="contact" id="contact">
      <FadeIn as="h2" className="hero-heading sec-h">Let&apos;s talk</FadeIn>
      <div className="contact-grid">
        <FadeIn className="contact-links">
          <a href={`mailto:${OWNER.email}`}><Mail size={18} aria-hidden="true" /><span>{OWNER.email}</span></a>
          <a href={`https://www.instagram.com/${OWNER.instagram}/`} target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden="true" /><span>@{OWNER.instagram}</span></a>
          <a href={`tel:${OWNER.phone.replace(/\s/g, '')}`}><Phone size={18} aria-hidden="true" /><span>{OWNER.phone}</span></a>
          <p><MapPin size={18} aria-hidden="true" /><span>{OWNER.city}</span></p>
        </FadeIn>
        <FadeIn as="form" className="contact-form" delay={0.15} onSubmit={send}>
          <label>Your name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" required /></label>
          <label>Project type
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {['AI tool', 'Automation', 'Website', 'Strategy / consulting', 'Training / talk', 'Something else'].map(o => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label>Message<textarea rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required /></label>
          <button type="submit" className="contact-btn"><Send size={16} aria-hidden="true" /> Open WhatsApp draft</button>
          <p className="form-note">This opens WhatsApp with your message written out — nothing is sent until you press send there.</p>
        </FadeIn>
      </div>
    </section>
  )
}

function MotionToggle() {
  const { motion: on, toggle } = useContext(MotionContext)
  const [inHero, setInHero] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInHero(e.isIntersecting), { threshold: 0.15 })
    io.observe(document.getElementById('top'))
    return () => io.disconnect()
  }, [])
  return (
    <button type="button" className={'motion-fab' + (inHero ? ' hide' : '')} onClick={toggle} aria-pressed={on} tabIndex={inHero ? -1 : 0}>
      {on ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />} Motion {on ? 'on' : 'off'}
    </button>
  )
}

function FooterMotion() {
  const { motion: on, toggle } = useContext(MotionContext)
  return <button type="button" className="motion-inline" onClick={toggle} aria-pressed={on}>Animations: {on ? 'on' : 'off'}</button>
}

export default function App() {
  const state = useMotionState()
  return (
    <MotionContext.Provider value={state}>
      <a href="#main" className="skip">Skip to content</a>
      <main id="main" className="wrapper">
        <Hero />
        <MarqueeSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <footer className="footer">
        <span>© {new Date().getFullYear()} Shreya Patel</span>
        <span>AI Developer · Prompt Engineer · {OWNER.city}</span>
        <FooterMotion />
      </footer>
      <MotionToggle />
    </MotionContext.Provider>
  )
}
