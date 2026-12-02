import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Bot, Workflow, Globe, Briefcase, GraduationCap } from 'lucide-react'
import { EASE, useMotionOn } from './shared.js'
import './extras.css'

/* ------------------------------------------------------------------ */
/* Data — facts from Shreya's resume and CV only. Edit to retarget.    */
/* ------------------------------------------------------------------ */
const SIDES = [
  {
    prefix: 'AI developer by', word: 'craft', num: '01',
    line: 'I design the prompts, wire the APIs and ship AI tools that people use every day.',
    rows: [
      { kind: 'outline', text: 'PROMPTS' },
      { kind: 'gradient', text: 'AGENTS' },
      { kind: 'mono', text: 'CLAUDE · GEMINI · APPS SCRIPT · PYTHON' },
      { kind: 'solid', text: 'AUTOMATION' },
      { kind: 'serif', text: 'that actually ships.', pills: ['Legal-tech', 'Health-tech', 'Creators'] },
    ],
  },
  {
    prefix: 'Strategist by', word: 'experience', num: '02',
    line: 'Fifteen years of RFPs, CXO rooms and delivery — for clients across India, the USA, Canada, the UK, Ukraine, South Africa and Dubai.',
    rows: [
      { kind: 'solid', text: 'RFPS' },
      { kind: 'outline', text: 'PROPOSALS' },
      { kind: 'mono', text: 'B2B · B2G · INTERNATIONAL IT' },
      { kind: 'gradient', text: 'DELIVERY' },
      { kind: 'serif', text: 'from first call to close.', pills: ['India', 'USA', 'Canada', 'UK', 'Ukraine', 'South Africa', 'Dubai'] },
    ],
  },
  {
    prefix: 'Educator by', word: 'heart', num: '03',
    line: 'More than 1,000 students mentored, 20+ expert talks, and technical training for the Cyber Crime Cell.',
    rows: [
      { kind: 'gradient', text: 'STUDENTS' },
      { kind: 'solid', text: 'TALKS' },
      { kind: 'mono', text: 'AI · BLOCKCHAIN · CYBER SECURITY' },
      { kind: 'outline', text: 'MENTORING' },
      { kind: 'serif', text: 'learning out loud.', pills: ['1,000+ mentored', '20+ talks', 'Workshops'] },
    ],
  },
]

const SERVICES = [
  { icon: Bot, name: 'AI Tool Development', text: 'Custom AI applications built around one real workflow — from prompt design to a tool your team uses every day.', big: true, image: '/Asset/work/docketsync.webp', open: 'DocketSync', cta: 'See DocketSync' },
  { icon: Workflow, name: 'Workflow Automation', text: 'Email, documents, sheets and calendars wired together with AI, so repetitive work runs itself.', open: 'Digital Marketing & AI Automations', cta: 'See the automations' },
  { icon: Globe, name: 'AI-Powered Websites', text: 'Fast, modern sites with motion and 3D, designed and shipped end to end.', big: true, image: '/Asset/work/apnacatering.webp', open: 'Apna Catering', cta: 'See Apna Catering' },
  { icon: Briefcase, name: 'Business & Technology Strategy', text: 'Solution design, proposals and RFPs, and delivery plans that connect goals to the right tech.', jump: '#about', cta: 'How I work' },
  { icon: GraduationCap, name: 'Teaching & Mentorship', text: 'Workshops, expert talks and hands-on training in AI, blockchain and cyber security.', jump: '#about', cta: 'About me' },
]

/* ------------------------------------------------------------------ */
/* One builder, three sides — sticky stage driven by scroll            */
/* ------------------------------------------------------------------ */
export function ThreeSides({ Reveal }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const [i, setI] = useState(0)
  const [prog, setProg] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', v => {
    setProg(v)
    const n = Math.min(SIDES.length - 1, Math.floor(v * SIDES.length * 0.999))
    setI(n)
  })

  const goTo = k => {
    if (!on) { setI(k); return }
    const el = ref.current
    const top = el.getBoundingClientRect().top + scrollY
    const span = el.offsetHeight - innerHeight
    scrollTo({ top: top + span * ((k + 0.5) / SIDES.length), behavior: 'smooth' })
  }
  const s = SIDES[i]

  return (
    <section id="sides" ref={ref} className={'sides' + (on ? '' : ' static')} aria-labelledby="sides-h">
      <ul className="sr-only">
        {SIDES.map(x => <li key={x.num}>{x.prefix} {x.word}: {x.line} {x.rows.map(r => r.text).join(', ')}.</li>)}
      </ul>
      <div className="sides-stage">
        <div className="sides-copy">
          <p className="eyebrow" id="sides-h">03 / One builder, three sides</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={s.num} className="sides-text" aria-hidden="true"
              initial={on ? { opacity: 0, y: 30, filter: 'blur(8px)' } : false}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={on ? { opacity: 0, y: -20, filter: 'blur(6px)' } : undefined}
              transition={{ duration: 0.55, ease: EASE }}>
              <p className="sides-prefix">{s.prefix}</p>
              <p className="sides-word" style={{ '--wlen': s.word.length }}>{s.word.toUpperCase()}</p>
              <p className="sides-line">{s.line}</p>
            </motion.div>
          </AnimatePresence>
          <div className="sides-tabs" role="tablist" aria-label="Chapters">
            {SIDES.map((x, k) => (
              <button key={x.num} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => goTo(k)}>
                <span>{x.num}</span>{x.word}
              </button>
            ))}
          </div>
          <div className="sides-bar" aria-hidden="true"><span style={{ transform: `scaleX(${on ? prog : (i + 1) / SIDES.length})` }} /></div>
        </div>

        <div className="sides-art" aria-hidden="true">
          <span className="sides-num">{s.num}</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={s.num} className="sides-rows" exit={on ? { opacity: 0, transition: { duration: 0.2 } } : undefined}>
              {s.rows.map((r, k) => (
                <motion.div key={k} className={'srow srow-' + r.kind}
                  initial={on ? { opacity: 0, y: 26, filter: 'blur(10px)' } : false}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6, ease: EASE, delay: on ? 0.08 + k * 0.09 : 0 }}>
                  <span>{r.text}</span>
                  {r.pills && <span className="spills">{r.pills.map(p => <i key={p}>{p}</i>)}</span>}
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* What I build — bento with a pointer spotlight                       */
/* ------------------------------------------------------------------ */
function ServiceCard({ s, idx }) {
  const Icon = s.icon
  const move = e => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const act = e => {
    if (s.open) window.dispatchEvent(new CustomEvent('open-work', { detail: { title: s.open, from: e.currentTarget } }))
    else if (s.jump) document.querySelector(s.jump)?.scrollIntoView({ behavior: document.documentElement.dataset.motion === 'off' ? 'auto' : 'smooth' })
  }
  return (
    <button type="button" className={'bento-card' + (s.big ? ' big' : '')} onPointerMove={move} onClick={act}>
      <span className="bento-spot" aria-hidden="true" />
      <span className="bento-top">
        <span className="bento-icon"><Icon size={22} aria-hidden="true" /></span>
        <span className="bento-idx">{String(idx + 1).padStart(2, '0')}</span>
      </span>
      {s.image && <span className="bento-img"><img src={s.image} alt="" loading="lazy" width="1440" height="900" /></span>}
      <span className="bento-name">{s.name}</span>
      <span className="bento-text">{s.text}</span>
      <span className="bento-cta">{s.cta} <ArrowUpRight size={15} aria-hidden="true" /></span>
    </button>
  )
}

export function ServicesBento({ Reveal, Heading }) {
  return (
    <section id="services" className="bento-sec" aria-labelledby="svc-h">
      <div className="sec-head">
        <Reveal>
          <p className="eyebrow">02 / Services</p>
          <Heading id="svc-h" pre="WHAT I" accent="build." />
        </Reveal>
        <Reveal delay={0.1} className="sec-head-side"><p className="sec-lead">Five ways I help teams. Every card opens real work.</p></Reveal>
      </div>
      <div className="bento">
        {SERVICES.map((s, k) => <Reveal key={s.name} delay={k * 0.06} className={'bento-cell' + (s.big ? ' big' : '')}><ServiceCard s={s} idx={k} /></Reveal>)}
      </div>
    </section>
  )
}
