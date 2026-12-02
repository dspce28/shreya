import { useRef, useState } from 'react'
import { motion, useScroll, useVelocity, useSpring, useTransform, useMotionValue, useAnimationFrame } from 'framer-motion'
import { ArrowUpRight, Instagram, Mail, Phone, ArrowUp, Plus, Minus, Award } from 'lucide-react'
import { useMotionOn } from './shared.js'
import './extras3.css'

/* ------------------------------------------------------------------ */
/* Data — facts from Shreya's CV only (no employer or college names).   */
/* ------------------------------------------------------------------ */
const JOURNEY = [
  { when: 'Now', role: 'AI Developer & Prompt Engineer', focus: 'Building AI products — DocketSync, MedSlay, Divyank and more — plus prototypes for clients in retail, healthcare and entertainment.' },
  { when: '2020 — Present', role: 'Lead Trainer', focus: 'Training programs in AI, Blockchain and Cyber Security for engineering, diploma, BCA, MCA and IT students; internship modules and pre-placement frameworks.' },
  { when: '2020 — 2026', role: 'Senior Business Development & Project Manager', focus: 'Full-cycle business development for cybersecurity, data-platform and digital-transformation work; managed 20+ professionals on global projects.' },
  { when: '2019 — 2020', role: 'Business & Technology Consultant', focus: 'National government digital-transformation programs — solution planning, documentation and governance frameworks.' },
  { when: '2014 — 2019', role: 'Senior Manager, Enterprise Solutions', focus: 'Enterprise IT services across India, the UAE, the USA and other markets — from pre-sales to commercial close.' },
  { when: '2009 — 2016', role: 'Assistant Professor & Academic Coordinator', focus: 'Taught operating systems, DBMS, cyber security and software engineering; exam coordination, labs and student counselling.' },
]

const WINS = [
  { title: 'Certified Prompt Engineer', sub: 'IBM Skills Network', year: '2026', text: 'Prompt Engineering for Everyone — IBM Skills Network / CognitiveClass.ai, April 2026.' },
  { title: 'IBM Blockchain Foundation Developer', sub: 'Scored 98%', text: 'IBM Developer Skills Network, BC0201EN — scored 98% in the blockchain development examination.' },
  { title: '20+ expert talks', sub: 'Speaker & panelist', text: 'Sessions on Blockchain, Cyber Security, Networking, Industry 4.0, AI and Generative technologies; Chief Guest and panelist at technical festivals across Gujarat.' },
  { title: 'Cyber Crime Cell trainer', sub: 'Ahmedabad & Gandhinagar', text: 'Technical training for the Cyber Crime Cell in Ahmedabad and Gandhinagar.' },
  { title: '1,000+ students mentored', sub: 'Engineering, BCA & MCA', text: 'Mentored more than a thousand students across engineering, BCA/MCA and computer-science streams.' },
  { title: 'National 1st position', sub: 'Concoct & Contrive', text: '1st position at the national-level Concoct & Contrive, 1st at a state-level model presentation, and 1st rank in the ISTE technical quiz.' },
]

const PUBLIC_WORDS = ['Prompts', 'Agents', 'Automations', 'Legal-tech', 'Health-tech', 'Websites', 'Teaching']

const openItem = (item, el) => window.dispatchEvent(new CustomEvent('open-item', { detail: { item, from: el } }))

/* ------------------------------------------------------------------ */
/* Journey                                                              */
/* ------------------------------------------------------------------ */
export function Journey({ Reveal, Heading }) {
  const [open, setOpen] = useState(0)
  return (
    <section id="journey" className="journey" aria-labelledby="journey-h">
      <div className="sec-head">
        <Reveal>
          <p className="eyebrow">08 / Journey</p>
          <Heading id="journey-h" pre="FIFTEEN YEARS," accent="one thread." />
        </Reveal>
      </div>
      <div className="journey-grid">
        <div className="jacc">
          {JOURNEY.map((j, i) => (
            <Reveal key={j.role} className={'jrow' + (open === i ? ' open' : '')} delay={i * 0.04}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={'j-' + i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="jwhen">{j.when}</span>
                  <span className="jrole">{j.role}</span>
                  {open === i ? <Minus size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                </button>
              </h3>
              <div id={'j-' + i} className="jbody" hidden={open !== i}><p>{j.focus}</p></div>
            </Reveal>
          ))}
        </div>
        <Reveal className="wins" delay={0.1}>
          <p className="wins-h">Little wins. <em className="accent">Big meaning.</em></p>
          <ul>
            {WINS.map(w => (
              <li key={w.title}>
                <button type="button" onClick={e => openItem({ type: 'note', title: w.title, subtitle: w.sub, description: w.text, category: 'Milestone', tags: [], role: w.year || '' }, e.currentTarget)}>
                  <Award size={16} aria-hidden="true" />
                  <span><b>{w.title}</b><small>{w.sub}</small></span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Building in public — marquees driven by scroll velocity              */
/* ------------------------------------------------------------------ */
function VelocityRow({ words, base, className }) {
  const on = useMotionOn()
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [-1000, 0, 1000], [-4, 0, 4], { clamp: false })
  const dir = useRef(1)
  const row = useRef(null)
  useAnimationFrame((t, delta) => {
    if (!on || !row.current) return
    const f = factor.get()
    if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1
    let move = dir.current * base * (delta / 1000) * (1 + Math.abs(f))
    const half = row.current.scrollWidth / 2
    let nx = x.get() - move
    if (nx <= -half) nx += half
    if (nx > 0) nx -= half
    x.set(nx)
  })
  const items = [...words, ...words, ...words, ...words]
  return (
    <div className={'vrow ' + className} aria-hidden="true">
      <motion.div ref={row} className="vtrack" style={{ x }}>
        {items.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}
      </motion.div>
    </div>
  )
}

export function BuildingInPublic() {
  return (
    <section className="public" aria-labelledby="public-h">
      <h2 id="public-h" className="sr-only">Building in public: {PUBLIC_WORDS.join(', ')}</h2>
      <VelocityRow words={PUBLIC_WORDS} base={60} className="vrow-grad" />
      <VelocityRow words={[...PUBLIC_WORDS].reverse()} base={-45} className="vrow-outline" />
      <div className="public-copy">
        <p>I share what I build, while I build it.</p>
        <a className="pill-btn" href="https://www.instagram.com/shreya.unstoppable/" target="_blank" rel="noopener noreferrer"><Instagram size={16} aria-hidden="true" /> Follow @shreya.unstoppable</a>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Latest build card (used inside Contact) and footer                   */
/* ------------------------------------------------------------------ */
export function LatestBuild() {
  return (
    <button type="button" className="reel" onClick={e => window.dispatchEvent(new CustomEvent('open-work', { detail: { title: 'DocketSync', from: e.currentTarget } }))}>
      <span className="reel-img"><img src="/Asset/work/docketsync.webp" alt="" width="1440" height="900" loading="lazy" /></span>
      <span className="reel-meta"><small>Latest build</small><b>DocketSync</b><span>AI legal workflow platform</span></span>
      <span className="reel-go" aria-hidden="true"><ArrowUpRight size={18} /></span>
    </button>
  )
}

export function Footer({ email, phone, instagram }) {
  return (
    <footer className="footer2">
      <a href="#top" className="footer-mark">SHREYA<sup>™</sup><span className="sr-only"> — back to top</span></a>
      <p className="footer-sign">Built with care in Ahmedabad. © {new Date().getFullYear()} Shreya Patel</p>
      <ul className="footer-links">
        <li><a href={`mailto:${email}`} aria-label="Email"><Mail size={18} /></a></li>
        <li><a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={18} /></a></li>
        <li><a href={`tel:${phone.replace(/\s/g, '')}`} aria-label="Phone"><Phone size={18} /></a></li>
        <li><a href="#top" aria-label="Back to top"><ArrowUp size={18} /></a></li>
      </ul>
    </footer>
  )
}
