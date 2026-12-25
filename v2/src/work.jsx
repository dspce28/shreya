import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, animate } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Search, X, RotateCw, LayoutGrid } from 'lucide-react'
import { EASE, useMotionOn } from './shared.js'
import projects from './data/projects.json'
import brands from './data/brands.json'

/* Small data arrays — edit these to retarget the section. */
const PRODUCT_CAT = 'AI Products'
const PRODUCTS = projects.filter(p => p.category === PRODUCT_CAT)
const OTHERS = projects.filter(p => p.category !== PRODUCT_CAT)
const PAGE = 6
const CATEGORIES = ['All', ...Array.from(new Set(OTHERS.map(p => p.category)))]

export function typeLabel(p) {
  if (p.live) return 'Live product'
  if (p.type === 'youtube' || p.type === 'drive') return 'Film'
  if (p.type === 'render') return 'Breakdown'
  if (p.category === 'Client AI') return 'Prototype'
  if (p.category === 'Experiences') return 'Experience'
  if (p.category === 'Design & Marketing') return 'Design'
  return 'Website'
}

/** Image with a styled placeholder when it fails to load. */
export function Img({ src, alt, width, height, className = '', eager = false, style }) {
  const [failed, setFailed] = useState(false)
  if (failed || !src) return <div className={'img-fallback ' + className} role="img" aria-label={alt} style={style}><span>{alt}</span></div>
  return <img className={className} src={src} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} style={style} />
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */
function WorkCard({ p, index, onOpen }) {
  const on = useMotionOn()
  const mx = useMotionValue(0.5), my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 160, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-7, 7]), { stiffness: 160, damping: 18 })
  const ix = useSpring(useTransform(mx, [0, 1], [10, -10]), { stiffness: 120, damping: 20 })
  const iy = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 120, damping: 20 })
  const move = e => {
    if (!on || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height)
  }
  const leave = () => { mx.set(0.5); my.set(0.5) }

  return (
    <motion.li
      className="wcard-li"
      layout={on ? 'position' : false}
      initial={on ? { opacity: 0, y: 32, filter: 'blur(8px)' } : false}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={on ? { opacity: 0, scale: 0.96, transition: { duration: 0.2 } } : undefined}
      transition={{ duration: 0.6, ease: EASE, delay: on ? (index % PAGE) * 0.04 : 0 }}
    >
      <motion.button
        type="button"
        className="wcard"
        onClick={e => onOpen(p, e.currentTarget)}
        onPointerMove={move}
        onPointerLeave={leave}
        style={on ? { rotateX: rx, rotateY: ry, transformPerspective: 900 } : undefined}
      >
        <span className="wcard-media">
          <motion.span className="wcard-img" style={on ? { x: ix, y: iy, scale: 1.08 } : undefined}>
            <Img src={p.image} alt="" width={p.width} height={p.height} />
          </motion.span>
          <span className={'wtag' + (p.live ? ' live' : '')}>{p.live && <i aria-hidden="true" />}{typeLabel(p)}</span>
          <span className="wcard-open" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </span>
        <span className="wcard-meta">
          <span className="wnum">{String(index + 1).padStart(2, '0')}</span>
          <span className="wtext">
            <span className="wtitle">{p.title}</span>
            <span className="wsub">{p.subtitle}</span>
          </span>
          <span className="wcat">{p.category}</span>
          <span className="sr-only">, open details</span>
        </span>
      </motion.button>
    </motion.li>
  )
}

/* ------------------------------------------------------------------ */
/* Work archive                                                        */
/* ------------------------------------------------------------------ */
export function WorkSection({ Reveal, Heading }) {
  const on = useMotionOn()
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState(null)
  const returnFocus = useRef(null)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return OTHERS.filter(p =>
      (cat === 'All' || p.category === cat) &&
      (!s || [p.title, p.subtitle, p.description, p.category, ...(p.tags || [])].join(' ').toLowerCase().includes(s))
    )
  }, [cat, q])
  useEffect(() => setShown(PAGE), [cat, q])

  const list = filtered.slice(0, shown)
  const openItem = useCallback((p, el) => { returnFocus.current = el; setOpen(p) }, [])
  const close = useCallback(() => { setOpen(null); requestAnimationFrame(() => returnFocus.current?.focus()) }, [])
  useEffect(() => {
    const h = e => { const p = projects.find(x => x.title === e.detail.title); if (p) openItem(p, e.detail.from) }
    const h2 = e => openItem(e.detail.item, e.detail.from)
    window.addEventListener('open-work', h)
    window.addEventListener('open-item', h2)
    return () => { window.removeEventListener('open-work', h); window.removeEventListener('open-item', h2) }
  }, [openItem])

  return (
    <section id="work" className="work" aria-labelledby="work-h">
      <div className="sec-head">
        <Reveal>
          <p className="eyebrow">01 / Selected work</p>
          <Heading id="work-h" pre="WORK THAT" accent="moves." />
        </Reveal>
        <Reveal delay={0.1} className="sec-head-side">
          <p className="sec-lead">My own AI products first, then the client projects, prototypes, experiences and websites — each one built around a real workflow.</p>
          <div className="work-jump">
            <a className="pill-btn" href="#products">Products ({PRODUCTS.length})</a>
            <a className="pill-btn ghost" href="#projects">Projects ({OTHERS.length})</a>
          </div>
        </Reveal>
      </div>

      <div id="products" className="wpart" role="region" aria-labelledby="products-h">
        <Reveal className="wpart-head">
          <h3 id="products-h"><span className="wpart-n">A</span> Products</h3>
          <p>AI tools I designed, built and run myself — open each one to try it live.</p>
        </Reveal>
        <ul className="wgrid">
          {PRODUCTS.map((p, i) => <WorkCard key={p.title} p={p} index={i} onOpen={openItem} />)}
        </ul>
      </div>

      <div id="projects" className="wpart" role="region" aria-labelledby="projects-h">
        <Reveal className="wpart-head">
          <h3 id="projects-h"><span className="wpart-n">B</span> Projects</h3>
          <p>Client AI prototypes, interactive experiences, websites and design work.</p>
        </Reveal>
        <div className="work-tools">
          <div className="filters" role="tablist" aria-label="Filter projects by category">
            {CATEGORIES.map(c => (
              <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
                {c}
                {cat === c && <motion.span layoutId="filter-underline" className="underline" transition={on ? { duration: 0.45, ease: EASE } : { duration: 0 }} />}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search projects</span>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search title or category" />
          </label>
        </div>

        <p className="sr-only" aria-live="polite">{filtered.length} projects shown</p>

        <ul id="work-grid" className="wgrid">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => <WorkCard key={p.title} p={p} index={i} onOpen={openItem} />)}
          </AnimatePresence>
        </ul>

        {filtered.length === 0 && <p className="empty">Nothing matches “{q}”. Try another word or category.</p>}
        {shown < filtered.length && (
          <div className="more-row">
            <button type="button" className="pill-btn" onClick={() => setShown(s => s + PAGE)}>Show more ({filtered.length - shown} left)</button>
          </div>
        )}
      </div>

      <ToolsRail />

      <AnimatePresence>{open && <WorkDialog key={open.title} item={open} onClose={close} />}</AnimatePresence>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Tools rail                                                          */
/* ------------------------------------------------------------------ */
function ToolsRail() {
  const on = useMotionOn()
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [grid, setGrid] = useState(false)
  const view = useRef(null)
  const track = useRef(null)
  const x = useMotionValue(0)
  const items = [...brands, ...brands]

  useEffect(() => {
    if (!on || grid) { x.set(0); return }
    let raf, last = performance.now()
    const tick = t => {
      const dt = Math.min(64, t - last); last = t
      if (!paused && !hover && track.current) {
        const half = track.current.scrollWidth / 2
        let nx = x.get() - dt * 0.035
        if (nx <= -half) nx += half
        x.set(nx)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, paused, hover, grid])

  const step = dir => {
    if (!on) { view.current?.scrollBy({ left: dir * 240, behavior: 'auto' }); return }
    const half = track.current.scrollWidth / 2
    let target = x.get() - dir * 240
    if (target > 0) { x.set(x.get() - half); target -= half }
    if (target <= -half) { x.set(x.get() + half); target += half }
    animate(x, target, { duration: 0.6, ease: EASE })
  }

  return (
    <div className="tools" aria-labelledby="tools-h">
      <div className="tools-head">
        <h3 id="tools-h" className="tools-title">Tools I build with <span>({brands.length})</span></h3>
        <div className="tools-ctrl">
          {!grid && <>
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous tools"><ChevronLeft size={18} /></button>
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next tools"><ChevronRight size={18} /></button>
            {on && <button type="button" className="icon-btn" onClick={() => setPaused(p => !p)} aria-pressed={paused} aria-label={paused ? 'Play tools rail' : 'Pause tools rail'}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
          </>}
          <button type="button" className="pill-btn sm" onClick={() => setGrid(g => !g)} aria-expanded={grid}>
            <LayoutGrid size={14} aria-hidden="true" /> {grid ? 'Back to rail' : 'See all'}
          </button>
        </div>
      </div>

      {grid ? (
        <ul className="tools-grid">
          {brands.map(b => <li key={b.name}><Brand b={b} /></li>)}
        </ul>
      ) : (
        <div
          ref={view}
          className={'tools-view' + (on ? '' : ' native')}
          onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)} onBlur={() => setHover(false)}
        >
          <motion.ul ref={track} className="tools-track" style={on ? { x } : undefined}>
            {(on ? items : brands).map((b, i) => (
              <li key={i} aria-hidden={on && i >= brands.length ? 'true' : undefined}><Brand b={b} focusable={!(on && i >= brands.length)} /></li>
            ))}
          </motion.ul>
        </div>
      )}
    </div>
  )
}

function Brand({ b, focusable = true }) {
  return (
    <span className="brand" tabIndex={focusable ? 0 : undefined}>
      {b.file ? <img src={b.file} alt="" width="22" height="22" loading="lazy" /> : <span className="brand-dot" aria-hidden="true">✦</span>}
      <span>{b.name}</span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Dialog — one accessible dialog for all work                         */
/* ------------------------------------------------------------------ */
function EmbedPlayer({ item }) {
  const [state, setState] = useState('loading') // loading | ready | timeout
  const [key, setKey] = useState(0)
  useEffect(() => {
    setState('loading')
    const t = setTimeout(() => setState(s => (s === 'loading' ? 'timeout' : s)), 12000)
    return () => clearTimeout(t)
  }, [key])
  const src = item.type === 'youtube'
    ? `https://www.youtube-nocookie.com/embed/${item.media}?rel=0&modestbranding=1`
    : `https://drive.google.com/file/d/${item.media}/preview`
  return (
    <div className="embed">
      {state !== 'ready' && (
        <div className="embed-state" role="status">
          {state === 'loading' ? <><span className="ring" aria-hidden="true" />Loading film…</> : (
            <>Taking too long. <button type="button" className="pill-btn sm" onClick={() => setKey(k => k + 1)}><RotateCw size={14} aria-hidden="true" /> Retry</button></>
          )}
        </div>
      )}
      <iframe key={key} src={src} title={item.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen onLoad={() => setState('ready')} />
    </div>
  )
}

function RenderFrames({ item }) {
  const [i, setI] = useState(0)
  const [mode, setMode] = useState('final')
  const r = item.renders[i]
  return (
    <div className="renders">
      <Img src={r[mode]} alt={`${item.title} — frame ${i + 1}, ${mode}`} />
      <div className="render-ctrl" role="group" aria-label="Frame mode">
        {['solid', 'final'].map(m => <button key={m} type="button" className={'pill-btn sm' + (mode === m ? ' on' : '')} aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>)}
        {item.renders.map((_, k) => <button key={k} type="button" className={'pill-btn sm' + (i === k ? ' on' : '')} aria-pressed={i === k} onClick={() => setI(k)}>{k + 1}</button>)}
      </div>
    </div>
  )
}

export function WorkDialog({ item, onClose }) {
  const on = useMotionOn()
  const ref = useRef(null)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const node = ref.current
    node.querySelector('[data-autofocus]')?.focus()
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      if (e.key === 'Tab') {
        const f = [...node.querySelectorAll('a[href],button:not([disabled]),iframe,input,[tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null)
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  let media
  if (item.type === 'youtube' || item.type === 'drive') media = <EmbedPlayer item={item} />
  else if (item.type === 'render') media = <RenderFrames item={item} />
  else if (item.type === 'website') media = (
    <div className="dlg-site">
      <div className="browser"><div className="browser-bar"><i /><i /><i /></div><Img src={item.image} alt={`${item.title} home page`} width={item.width} height={item.height} eager /></div>
      {item.mobile && <div className="phone"><Img src={item.mobile} alt={`${item.title} on a phone`} eager /></div>}
    </div>
  )
  else if (item.image) media = <Img src={item.image} alt={item.title} width={item.width} height={item.height} eager className="dlg-still" />
  else media = null

  return createPortal(
    <motion.div className="dlg-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
      initial={on ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={on ? { opacity: 0 } : undefined} transition={{ duration: 0.3 }}>
      <motion.div ref={ref} className="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title"
        initial={on ? { opacity: 0, y: 40, scale: 0.97 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} exit={on ? { opacity: 0, y: 30, scale: 0.98 } : undefined}
        transition={{ duration: 0.5, ease: EASE }}>
        <button type="button" className="dlg-close icon-btn" onClick={onClose} aria-label="Close" data-autofocus><X size={20} /></button>
        {media && <div className="dlg-media">{media}</div>}
        <div className="dlg-foot">
          <div className="dlg-main">
            <p className="eyebrow">{typeLabel(item)} · {item.category}{item.year ? ` · ${item.year}` : ''}</p>
            <h2 id="dlg-title" className="dlg-title">{item.title}</h2>
            <p className="dlg-sub">{item.subtitle}</p>
            <p className="dlg-desc">{item.description}</p>
            {item.points?.length > 0 && <ul className="dlg-points">{item.points.map(x => <li key={x}>{x}</li>)}</ul>}
          </div>
          <div className="dlg-side">
            {item.role && <><p className="dlg-label">{item.type === 'note' ? 'Year' : 'Role'}</p><p className="dlg-role">{item.role}</p></>}
            {item.tags?.length > 0 && <><p className="dlg-label">Built with</p><ul className="dlg-tags">{item.tags.map(t => <li key={t}>{t}</li>)}</ul></>}
            {item.links?.length
              ? <div className="dlg-links">{item.links.map(l => <a key={l.url} className="cta sm" href={l.url} target="_blank" rel="noopener noreferrer">{l.label} <ArrowUpRight size={15} aria-hidden="true" /></a>)}</div>
              : item.url && <a className="cta sm" href={item.url} target="_blank" rel="noopener noreferrer">{item.type === 'website' ? 'Visit website' : 'Open original'} <ArrowUpRight size={15} aria-hidden="true" /></a>}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  )
}
