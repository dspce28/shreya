import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PROJECTS } from '../data.js'
import { FadeUp, RevealText, ease } from './Motion.jsx'

/* Big alternating rows for the live products: browser frame + phone frame, scroll parallax */
function FeatureRow({ p, i }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const yShot = useTransform(scrollYProgress, [0, 1], [60, -60])
  const yPhone = useTransform(scrollYProgress, [0, 1], [160, -160])
  const rot = useTransform(scrollYProgress, [0, 0.5, 1], [i % 2 ? -6 : 6, 0, i % 2 ? 4 : -4])
  const scale = useTransform(scrollYProgress, [0, 0.4], [0.9, 1])

  return (
    <article ref={ref} className={'feature' + (i % 2 ? ' flip' : '')}>
      <div className="feature-media">
        <motion.div className="browser" style={{ y: yShot, rotateY: rot, scale }}>
          <div className="browser-bar"><i /><i /><i /><span>{p.t.toLowerCase().replace(/\s+/g, '')}</span></div>
          <img src={p.img} alt={`${p.t} — ${p.s}`} loading="lazy" />
        </motion.div>
        {p.mobile && (
          <motion.div className="phone" style={{ y: yPhone }}>
            <img src={p.mobile} alt={`${p.t} on mobile`} loading="lazy" />
          </motion.div>
        )}
        <div className="feature-glow" style={{ background: `radial-gradient(circle, ${p.g[1]}66, transparent 65%)` }} />
      </div>
      <div className="feature-copy">
        <FadeUp className="feature-num">{String(i + 1).padStart(2, '0')} <span>/ Live product</span></FadeUp>
        <RevealText as="h3">{[p.t]}</RevealText>
        <FadeUp className="cat" delay={0.1}>{p.s}</FadeUp>
        <FadeUp as="p" delay={0.15}>{p.d}</FadeUp>
        <FadeUp as="ul" delay={0.2}>{p.b.slice(0, 4).map(b => <li key={b}>{b}</li>)}</FadeUp>
        <FadeUp className="chips" delay={0.25}>{p.c.map(c => <span key={c}>{c}</span>)}</FadeUp>
      </div>
    </article>
  )
}

export function Featured() {
  const live = PROJECTS.filter(p => p.live)
  return (
    <section id="featured" className="featured">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <FadeUp className="eyebrow">( 02 ) — Live products</FadeUp>
            <RevealText>{['Shipped,', { t: 'live & in use', em: true }]}</RevealText>
          </div>
          <FadeUp as="p" delay={0.2}>Five AI products I designed, prompted and built end to end — running in production today for advocates, doctors, assessors and creators.</FadeUp>
        </div>
        {live.map((p, i) => <FeatureRow key={p.t} p={p} i={i} />)}
      </div>
    </section>
  )
}

/* Two rows of images sliding in opposite directions as you scroll */
export function Gallery() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-35%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['-35%', '0%'])
  const imgs = PROJECTS.map(p => ({ src: p.img, t: p.t, s: p.s }))
  const rowA = [...imgs.slice(0, 9), ...imgs.slice(0, 3)]
  const rowB = [...imgs.slice(8), ...imgs.slice(0, 4)]
  return (
    <section ref={ref} className="gallery" aria-label="Project gallery">
      {[[rowA, x1], [rowB, x2]].map(([row, x], r) => (
        <motion.div key={r} className="gallery-row" style={{ x }}>
          {row.map((im, i) => (
            <figure key={i} className="g-item">
              <img src={im.src} alt={im.t} loading="lazy" />
              <figcaption><b>{im.t}</b><span>{im.s}</span></figcaption>
            </figure>
          ))}
        </motion.div>
      ))}
    </section>
  )
}

export { ease }
