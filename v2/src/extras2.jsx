import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { ArrowUpRight, Mail, ScanLine, BellRing, Mic, FileText, CreditCard, Quote, Plus, Minus } from 'lucide-react'
import { EASE, useMotionOn } from './shared.js'
import brands from './data/brands.json'
import './extras2.css'

/* ------------------------------------------------------------------ */
/* Data — edit to retarget. Facts from Shreya's CV; process wording and */
/* the quote were written for her and approved by her.                  */
/* ------------------------------------------------------------------ */
const ROLES = ['AI Developer', 'Prompt Engineer', 'IT Solutions Leader', 'Business Development', 'Educator', 'Speaker']
const TOOLKIT = ['Google Apps Script', 'Google Gemini', 'Claude', 'Python', 'React', 'Three.js', 'GreenSock', 'PHP', 'Odoo', 'Google Sheets']
const PROCESS = [
  { t: 'Understand the workflow', d: 'Sit with the people doing the work and find the slow, repetitive part.' },
  { t: 'Map the data', d: 'Where it arrives, what shape it is in, and where it has to end up.' },
  { t: 'Prompt & prototype', d: 'Design the prompts and build a working version in days, not months.' },
  { t: 'Ship', d: 'Harden it — retries, limits, edge cases — and put it in front of real users.' },
  { t: 'Train & hand over', d: 'Teach the team to use it and own it. Teaching is half the job.' },
]
const QUOTE = 'Technology earns its place only when it gives people their time back.'

const STAGES = [
  { key: 'ingest', name: 'Ingest', tool: 'Gmail', text: 'Cause-list PDFs arrive by email and are picked up automatically.' },
  { key: 'process', name: 'Process', tool: 'Sarvam AI · Gemini', text: 'Hearings are read from Gujarati and English PDFs and turned into structured rows.' },
  { key: 'store', name: 'Store', tool: 'Google Sheets', text: 'Every advocate’s matters land in their own sheet.' },
  { key: 'serve', name: 'Serve', tool: 'Calendar · Web app', text: 'Hearings appear on the calendar, and the live board alerts as the serial number nears.' },
  { key: 'orchestrate', name: 'Orchestrate', tool: 'Apps Script triggers', text: 'Email and time triggers run the whole flow, checking the court board every 15 seconds.' },
]
const SOURCES = ['Gmail', 'Court board']

const AGENTS = [
  { name: 'ContentMRI', tag: 'Video analysis', text: 'Transcribes audio and samples frames in the browser, then returns timestamp-exact edit suggestions.', open: 'ContentMRI' },
  { name: 'AdScope', tag: 'Ad performance AI', text: 'Scores ad videos on hook strength and platform fit, and suggests budgets and A/B tests.', open: 'AdScope' },
  { name: 'EchoRoom', tag: 'Listener simulation', text: 'Tests scripts against synthetic listener personas before recording.', open: 'EchoRoom' },
  ...['Mood Board Generator', 'Drama Dial', 'Event Vibe Architect', 'Plot Twist Oracle', 'Collab Chemistry Engine', 'Villain Machine', 'Trend Time Machine', 'Content Roast + Rebrand', 'Viral Moment Radar']
    .map(n => ({ name: n, tag: 'StoryLab', text: 'One of nine AI tools built for OTT and entertainment teams, unified in StoryLab v2.', open: 'StoryLab' })),
]

const SPOT_FEATURES = [
  { icon: ScanLine, t: 'Cause-list automation', d: 'Reads court PDFs from email and syncs hearings to each advocate’s sheet and calendar.' },
  { icon: BellRing, t: 'Live court-board alerts', d: 'Watches the board every 15 seconds and alerts as the matter approaches.' },
  { icon: Mic, t: 'Live dictation', d: 'English, Hindi and Gujarati speech, cleaned into notes or drafts, exported to DOCX.' },
  { icon: FileText, t: 'PDF-to-Word', d: 'Gujarati + English legal PDFs converted in batches and edited page by page.' },
  { icon: CreditCard, t: 'Usage credits', d: 'Tiered subscriptions with per-module credits.' },
]

const openWork = (title, el) => window.dispatchEvent(new CustomEvent('open-work', { detail: { title, from: el } }))

/* ------------------------------------------------------------------ */
/* About                                                                */
/* ------------------------------------------------------------------ */
export function AboutFull({ Reveal, Heading, AnimatedText, bio }) {
  const on = useMotionOn()
  const list = useRef(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.8', 'end 0.55'] })
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1])
  const icons = brands.filter(b => TOOLKIT.includes(b.name))
  return (
    <section id="about" className="about2" aria-labelledby="about-h">
      <Reveal>
        <p className="eyebrow">04 / About</p>
        <Heading id="about-h" pre="THE PERSON" accent="behind it." />
      </Reveal>
      <AnimatedText className="about-text" text={bio} />

      <div className="about-grid2">
        <Reveal className="panel roles-panel">
          <p className="panel-label">Roles</p>
          <ul className="tag-list">{ROLES.map(r => <li key={r}>{r}</li>)}</ul>
          <p className="panel-label">Toolkit</p>
          <ul className="tool-list">
            {icons.map(b => <li key={b.name}>{b.file && <img src={b.file} alt="" width="18" height="18" loading="lazy" />}{b.name}</li>)}
          </ul>
        </Reveal>

        <Reveal className="panel process-panel" delay={0.08}>
          <p className="panel-label">How I work</p>
          <ol className="process" ref={list}>
            <span className="process-track" aria-hidden="true"><motion.span className="process-line" style={{ scaleY: on ? draw : 1 }} /></span>
            {PROCESS.map((p, i) => (
              <li key={p.t}>
                <span className="process-dot" aria-hidden="true">{i + 1}</span>
                <div><b>{p.t}</b><span>{p.d}</span></div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="panel quote-panel" delay={0.16}>
          <Quote size={34} aria-hidden="true" />
          <blockquote>{QUOTE}</blockquote>
          <p className="quote-by">— Shreya Patel</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Data that flows                                                      */
/* ------------------------------------------------------------------ */
export function DataFlow({ Reveal, Heading }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!on || !inView || held) return
    const t = setInterval(() => setActive(a => (a + 1) % STAGES.length), 3600)
    return () => clearInterval(t)
  }, [on, inView, held])

  const orch = STAGES[active].key === 'orchestrate'
  const pick = i => { setHeld(true); setActive(i) }

  return (
    <section id="flow" className="flow" aria-labelledby="flow-h" ref={ref}>
      <div className="sec-head">
        <Reveal>
          <p className="eyebrow">05 / How DocketSync works</p>
          <Heading id="flow-h" pre="DATA THAT" accent="flows." />
        </Reveal>
        <Reveal delay={0.1} className="sec-head-side"><p className="sec-lead">From a PDF in an inbox to an alert on an advocate’s phone — no one retypes anything.</p></Reveal>
      </div>

      <div className="flow-grid" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)}>
        <div className={'diagram' + (orch ? ' orch' : '') + (on ? ' moving' : '')} aria-hidden="true">
          <div className={'orch-bar' + (orch ? ' on' : '')}><span>Orchestrate</span><small>Apps Script triggers</small></div>
          <div className="pipe">
            <div className="sources">{SOURCES.map(s => <span key={s}>{s}</span>)}</div>
            {STAGES.slice(0, 4).map((s, i) => (
              <div key={s.key} className="pipe-step">
                <span className="wire"><i className="packet" style={{ animationDelay: `${i * 0.45}s` }} /></span>
                <div className={'stage' + (i === active ? ' on' : '')}>
                  <span className="drop" />
                  <b>{s.name}</b><small>{s.tool}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="accordion">
          {STAGES.map((s, i) => (
            <div key={s.key} className={'acc' + (i === active ? ' open' : '')}>
              <h3>
                <button type="button" aria-expanded={i === active} aria-controls={'acc-' + s.key} onClick={() => pick(i)}>
                  <span className="acc-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="acc-name">{s.name}</span>
                  <span className="acc-tool">{s.tool}</span>
                  {i === active ? <Minus size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                </button>
              </h3>
              <div id={'acc-' + s.key} className="acc-body" hidden={i !== active}><p>{s.text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Agents rail — pins and slides sideways on wide screens               */
/* ------------------------------------------------------------------ */
export function AgentsRail({ Reveal, Heading }) {
  const on = useMotionOn()
  const sec = useRef(null), track = useRef(null)
  const [pin, setPin] = useState(false)
  const [dist, setDist] = useState(0)

  useEffect(() => {
    const measure = () => {
      const wide = innerWidth > 1100 && on
      setPin(wide)
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth))
    }
    measure()
    addEventListener('resize', measure)
    addEventListener('load', measure)
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    return () => { removeEventListener('resize', measure); removeEventListener('load', measure); ro.disconnect() }
  }, [on])

  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist])

  // keyboard: when a card receives focus while pinned, scroll the page so that card is on screen
  const focusCard = e => {
    if (!pin || !dist) return
    const li = e.currentTarget.closest('li')
    const view = track.current.parentElement.clientWidth
    const want = Math.min(dist, Math.max(0, li.offsetLeft - (view - li.offsetWidth) / 2))
    const s = sec.current, topY = s.getBoundingClientRect().top + scrollY
    scrollTo({ top: topY + (want / dist) * (s.offsetHeight - innerHeight), behavior: 'auto' })
  }

  return (
    <section id="agents" ref={sec} className={'agents' + (pin ? ' pinned' : '')} style={pin ? { height: `calc(100vh + ${dist}px)` } : undefined} aria-labelledby="agents-h">
      <div className="agents-stage">
        <div className="sec-head">
          <Reveal>
            <p className="eyebrow">06 / AI tools</p>
            <Heading id="agents-h" pre="A BENCH OF" accent="agents." />
          </Reveal>
          <Reveal delay={0.1} className="sec-head-side"><p className="sec-lead">{AGENTS.length} AI tools built for creators, marketers and entertainment teams.{pin ? ' Keep scrolling.' : ' Swipe to see them all.'}</p></Reveal>
        </div>
        <div className="agents-view">
          <motion.ul ref={track} className="agents-track" style={pin ? { x } : undefined}>
            {AGENTS.map((a, i) => (
              <li key={a.name}>
                <button type="button" className="agent" onFocus={focusCard} onClick={e => openWork(a.open, e.currentTarget)}>
                  <span className="agent-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="agent-tag">{a.tag}</span>
                  <span className="agent-name">{a.name}</span>
                  <span className="agent-text">{a.text}</span>
                  <span className="agent-cta">Open <ArrowUpRight size={14} aria-hidden="true" /></span>
                </button>
              </li>
            ))}
            <li>
              <a className="agent agent-all" href="#work" onFocus={focusCard}>
                <span className="agent-name">See all work</span>
                <span className="agent-text">The full archive, with filters and search.</span>
                <span className="agent-cta">Go <ArrowUpRight size={14} aria-hidden="true" /></span>
              </a>
            </li>
          </motion.ul>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Product spotlight — DocketSync                                       */
/* ------------------------------------------------------------------ */
export function Spotlight({ Reveal }) {
  const on = useMotionOn()
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.3 })
  const run = on && inView
  return (
    <section id="spotlight" className="spot" ref={ref} aria-labelledby="spot-h">
      <div className="spot-copy">
        <Reveal><p className="eyebrow">07 / Product spotlight</p></Reveal>
        <Reveal><h2 id="spot-h" className="spot-name">DocketSync</h2></Reveal>
        <Reveal delay={0.06}><p className="spot-lead">You argue. <em className="accent">The paperwork takes care of itself.</em></p></Reveal>
        <ul className="spot-feats">
          {SPOT_FEATURES.map((f, i) => {
            const I = f.icon
            return (
              <Reveal as="li" key={f.t} delay={0.08 + i * 0.05}>
                <span className="spot-ic"><I size={18} aria-hidden="true" /></span>
                <div><b>{f.t}</b><span>{f.d}</span></div>
              </Reveal>
            )
          })}
        </ul>
        <Reveal delay={0.3}>
          <button type="button" className="cta" onClick={e => openWork('DocketSync', e.currentTarget)}>See DocketSync <ArrowUpRight size={16} aria-hidden="true" /></button>
        </Reveal>
      </div>
      <Reveal className="spot-phone-wrap" delay={0.1}>
        <figure className={'spot-phone' + (run ? ' run' : '')}>
          <div className="spot-screen">
            <img src="/Asset/work/docketsync-m.webp" alt="DocketSync on a phone" width="390" height="844" loading="lazy" />
            <span className="scan-line" aria-hidden="true" />
            <span className="det det1" aria-hidden="true"><i>Hearing · 14</i></span>
            <span className="det det2" aria-hidden="true"><i>Hearing · 27</i></span>
            <span className="det det3" aria-hidden="true"><i>Hearing · 31</i></span>
            <span className="rings" aria-hidden="true">
              {['Read', 'Synced', 'Alerts'].map((r, k) => (
                <span key={r} className="ring-item"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle className="fill" cx="18" cy="18" r="15" style={{ animationDelay: `${k * 0.5}s` }} /></svg>{r}</span>
              ))}
            </span>
          </div>
        </figure>
        <figcaption className="spot-cap">Scan animation is an illustration of the cause-list flow, over the real DocketSync mobile screen.</figcaption>
      </Reveal>
    </section>
  )
}
