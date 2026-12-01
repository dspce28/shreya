import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import { PROJECTS, XP, SKILLS, FILTERS, MARQUEE } from './data.js'
import { Featured, Gallery } from './components/Showcase.jsx'
import { RevealText, FadeUp, Magnetic, Tilt, CountUp, Cursor, Preloader, ease } from './components/Motion.jsx'

const Hero3D = lazy(() => import('./components/Hero3D.jsx'))
const EMAIL = 'dsp.ce28@gmail.com'

function Header() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(scrollY > 40)
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <motion.header className={scrolled ? 'scrolled' : ''} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease, delay: 2.4 }}>
      <div className="wrap hdr">
        <a href="#top" className="logo">Shreya.</a>
        <div className="status">
          <span><i className="dot" />Taking on new projects / <b>Open</b></span>
          <span className="sep" />
          <span>
            <svg width="12" height="14" viewBox="0 0 12 14" fill="#f4f3ef"><path d="M6 0a6 6 0 0 0-6 6c0 4.5 6 8 6 8s6-3.5 6-8a6 6 0 0 0-6-6zm0 8.2A2.2 2.2 0 1 1 6 3.8a2.2 2.2 0 0 1 0 4.4z" /></svg>
            Lives in / <b>Ahmedabad, India</b>
          </span>
        </div>
        <nav className="menu">
          {['About', 'Works', 'Experience', 'Contact'].map(l => <a key={l} href={'#' + l.toLowerCase()}>{l}</a>)}
        </nav>
      </div>
    </motion.header>
  )
}

function Hero({ ready }) {
  const { scrollY } = useScroll()
  const fade = useTransform(scrollY, [0, 600], [1, 0])
  const lift = useTransform(scrollY, [0, 600], [0, -120])
  return (
    <section className="hero" id="top">
      <motion.div className="hero-stage" style={{ opacity: fade }}>
        <Suspense fallback={null}>{ready && <Hero3D />}</Suspense>
      </motion.div>
      <motion.div className="hero-left" style={{ y: lift }}>
        <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.8 }}>Hi, I'm Shreya</motion.div>
        {ready && <RevealText as="h1" delay={0.9}>{['AI Developer &', { t: 'Prompt', em: true }, 'Engineer']}</RevealText>}
        <motion.div className="cta-row" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1, ease, delay: 1.6 }}>
          <Magnetic href="#contact" className="btn"><span className="ic">→</span>Begin a project</Magnetic>
          <Magnetic href="#works" className="btn ghost">See work</Magnetic>
        </motion.div>
      </motion.div>
      <motion.div className="hero-right" style={{ y: lift }} initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 1.2, delay: 2 }}>
        <p>“I help businesses turn <b>slow, manual work</b> into <b>calm, useful AI tools</b> — not more noise.”</p>
        <svg className="sign" viewBox="0 0 260 80"><motion.text x="4" y="58" initial={{ strokeDashoffset: 600 }} animate={ready ? { strokeDashoffset: 0 } : {}} transition={{ duration: 2.4, delay: 2.2, ease: 'easeInOut' }}>Shreya</motion.text></svg>
      </motion.div>
      <div className="scrollhint"><span />Scroll</div>
    </section>
  )
}

function About() {
  return (
    <section id="about">
      <div className="wrap">
        <FadeUp className="eyebrow">( 01 ) — About</FadeUp>
        <div className="about-grid">
          <RevealText as="p" className="about-lead">
            {['Fifteen years across', { t: 'academia, enterprise IT and business development', em: true }, '— now building AI products for', { t: 'lawyers, hospitals, retailers, creators', em: true }, 'and marketers.']}
          </RevealText>
          <FadeUp className="about-side" delay={0.2}>
            <Tilt className="about-portrait" max={8}>
              <img src="/avatar.webp" alt="Shreya Patel" loading="lazy" />
              <div className="ap-tag"><i className="dot" />Available for AI projects</div>
            </Tilt>
            <p>I'm an AI developer and IBM-certified prompt engineer. I design, prompt and ship working AI applications end to end — from the first conversation with a client to a deployed product they use every day.</p>
            <p>Before building, I spent years selling and delivering cybersecurity, cloud, data-platform and digital-transformation programs for enterprise and government clients across India, the UAE, the US and the UK — and teaching computer science to over a thousand students. That mix is why my tools are built around how people actually work.</p>
            <p>M.E. Computer Engineering (IT &amp; Network Security) · B.E. Computer Engineering · English, Hindi, Gujarati.</p>
          </FadeUp>
        </div>
        <div className="stats">
          {[[15, 'Years experience'], [20, 'AI products & tools'], [15, 'Production websites'], [1000, 'Students mentored']].map(([n, l], i) => (
            <FadeUp key={l} className="stat" delay={i * 0.1}>
              <div className="n"><CountUp to={n} /></div>
              <div className="l">{l}</div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  return (
    <div className="marquee">
      <div className="track">{[...MARQUEE, ...MARQUEE].map((w, i) => <span key={i}>{w}</span>)}</div>
    </div>
  )
}

function Works() {
  const [f, setF] = useState('all')
  const list = PROJECTS.map((p, i) => ({ ...p, i })).filter(p => f === 'all' || p.f.includes(f))
  return (
    <section id="works">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <FadeUp className="eyebrow">( 03 ) — All work</FadeUp>
            <RevealText>{['Things I’ve', { t: 'built & shipped', em: true }]}</RevealText>
          </div>
          <FadeUp as="p" delay={0.2}>AI SaaS products, client prototypes, marketing automations and production websites — each one built around a specific workflow and a specific user.</FadeUp>
        </div>
        <FadeUp className="filters">
          {FILTERS.map(x => (
            <button key={x.id} className={f === x.id ? 'on' : ''} onClick={() => setF(x.id)}>
              {f === x.id && <motion.span layoutId="pill" className="pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{x.label}</span>
            </button>
          ))}
        </FadeUp>
        <div className="works">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map(p => (
              <motion.div
                key={p.t}
                className={'work-wrap' + (p.big ? ' big' : '')}
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                viewport={{ once: true, margin: '-5% 0px' }}
                transition={{ duration: 0.7, ease }}
              >
                <Tilt className="work" max={5}>
                  <div className="thumb">
                    <img src={p.img} alt={p.t} loading="lazy" />
                    {p.f.includes('new') && <span className="tag-new">New</span>}
                    {p.live && <span className="tag-live"><i />Live</span>}
                    <span className="thumb-num">{String(p.i + 1).padStart(2, '0')}</span>
                    <div className="shine" />
                  </div>
                  <div className="body">
                    <div className="cat">{p.s}</div>
                    <h3>{p.t}</h3>
                    <p>{p.d}</p>
                    {!p.live && p.b.length > 2 && <ul>{p.b.slice(0, 2).map(x => <li key={x}>{x}</li>)}</ul>}
                    <div className="chips">{p.c.map(x => <span key={x}>{x}</span>)}</div>
                  </div>
                </Tilt>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <FadeUp className="eyebrow">( 04 ) — Experience</FadeUp>
            <RevealText>{['Fifteen years,', { t: 'three worlds', em: true }]}</RevealText>
          </div>
          <FadeUp as="p" delay={0.2}>Academia, enterprise IT and AI product building — each one sharpened the next.</FadeUp>
        </div>
        <div className="xp">
          {XP.map((x, i) => (
            <FadeUp key={x.r} className="xp-row" delay={i * 0.05}>
              <div className="yr">{x.y}</div>
              <h3>{x.r}<small>{x.o}</small></h3>
              <ul>{x.b.map(b => <li key={b}>{b}</li>)}</ul>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="tight">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <FadeUp className="eyebrow">( 05 ) — Capabilities</FadeUp>
            <RevealText>{['The', { t: 'toolkit', em: true }]}</RevealText>
          </div>
        </div>
        <div className="skills">
          {SKILLS.map((s, i) => (
            <FadeUp key={s.h} delay={(i % 3) * 0.1}>
              <Tilt className="skill" max={6}>
                <h4>{s.h}</h4><span className="eyebrow">{s.e}</span>
                <div className="chips">{s.c.map(c => <span key={c}>{c}</span>)}</div>
              </Tilt>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

function Recognition() {
  return (
    <section id="recognition" className="tight">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <FadeUp className="eyebrow">( 06 ) — Recognition</FadeUp>
            <RevealText>{['Certifications', { t: '& talks', em: true }]}</RevealText>
          </div>
        </div>
        <div className="rec">
          <FadeUp className="rec-card">
            <h4>Certifications</h4>
            <ul>
              <li>Prompt Engineering for Everyone — IBM Skills Network <b>2026</b></li>
              <li>IBM Blockchain Foundation Developer <b>98%</b></li>
              <li>Blockchain Essentials — IBM developerWorks <b>BC0101EN</b></li>
              <li>Microsoft .NET Exam <b>85%</b></li>
            </ul>
          </FadeUp>
          <FadeUp className="rec-card" delay={0.15}>
            <h4>Speaking &amp; mentoring</h4>
            <ul>
              <li>Expert talks on AI, Generative AI, Blockchain, Cyber Security &amp; Industry 4.0 <b>20+</b></li>
              <li>Technical trainer for the Cyber Crime Cell, Ahmedabad &amp; Gandhinagar <b>Trainer</b></li>
              <li>Chief Guest &amp; panelist at technical festivals across Gujarat <b>Panelist</b></li>
              <li>Students mentored across engineering, BCA &amp; MCA <b>1,000+</b></li>
              <li>1st — State-level model presentation · 1st — National-level Concoct &amp; Contrive <b>Awards</b></li>
            </ul>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <FadeUp className="eyebrow">( 07 ) — Contact</FadeUp>
        <RevealText>{['Let’s build', 'something', { t: 'useful.', em: true }]}</RevealText>
        <FadeUp><a className="mail" href={'mailto:' + EMAIL}>{EMAIL}</a></FadeUp>
        <FadeUp delay={0.2} className="cta-row center">
          <Magnetic href={`mailto:${EMAIL}?subject=New%20project`} className="btn"><span className="ic">→</span>Begin a project</Magnetic>
        </FadeUp>
      </div>
    </section>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, anchors: true })
    let id
    const raf = t => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [])

  return (
    <>
      <AnimatePresence>{!ready && <Preloader key="pre" onDone={() => setReady(true)} />}</AnimatePresence>
      <Cursor />
      <div className="grain" />
      <Header />
      <main>
        <Hero ready={ready} />
        <About />
        <Marquee />
        <Featured />
        <Gallery />
        <Works />
        <Experience />
        <Skills />
        <Recognition />
        <Contact />
      </main>
      <footer><div className="wrap"><span>© {new Date().getFullYear()} Shreya Patel</span><span>AI Developer · Prompt Engineer</span><span>Ahmedabad, India</span></div></footer>
    </>
  )
}
