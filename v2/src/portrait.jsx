import { useEffect, useRef, useState } from 'react'
import { useMotionOn } from './shared.js'

/*
  Living portrait — lite.
  Every state is a whole, pixel-aligned picture of the same face (made from one base image),
  so only ONE picture is ever on screen and nothing is drawn over the face.
  Available pictures: rest, right (looking to the screen's right), half lids, closed.
  Add more files to Asset/face and list them in FRAMES to unlock more behaviour.
*/
const FRAMES = ['rest', 'right', 'half', 'closed']
const src = n => `/Asset/face/${n}.webp`
const W = 848, H = 845

export default function LivingPortrait() {
  const on = useMotionOn()
  const img = useRef(null)
  const head = useRef(null)
  const [frame, setFrame] = useState(on ? 'closed' : 'rest')
  const [ready, setReady] = useState(false)

  // preload + decode every frame so swaps are instant
  useEffect(() => {
    let alive = true
    Promise.all(FRAMES.map(n => { const i = new Image(); i.src = src(n); return i.decode().catch(() => null) }))
      .then(() => alive && setReady(true))
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!on) { setFrame('rest'); if (head.current) head.current.style.transform = ''; return }
    if (!ready) return

    const S = {
      awake: false, gaze: 'rest', blink: false, scrollUntil: 0, contact: false,
      lastInput: performance.now(), idleAfter: 30000 + Math.random() * 15000, dozing: false,
      px: innerWidth / 2, py: innerHeight / 2, lean: 0, leanY: 0,
    }
    const timers = new Set()
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn() }, ms); timers.add(t) }
    let current = 'closed'
    const show = n => { if (n !== current) { current = n; setFrame(n) } }

    const decide = () => {
      if (!S.awake || S.dozing) return
      if (S.blink) return
      if (performance.now() < S.scrollUntil) return show('half')   // scrolling: she looks down
      show(S.contact ? 'right' : S.gaze)
    }

    const wake = () => {
      S.lastInput = performance.now()
      if (S.dozing) { S.dozing = false; show('half'); later(() => decide(), 120); return }
      if (S.awake) return
      S.awake = true
      show('half'); later(() => { decide(); scheduleBlink() }, 130)
    }

    const doBlink = () => {
      if (!S.awake || S.dozing) return
      S.blink = true
      show('half')
      later(() => show('closed'), 60)
      later(() => show('half'), 130)
      later(() => { S.blink = false; decide() }, 190)
    }
    const scheduleBlink = () => later(() => { doBlink(); scheduleBlink() }, 2200 + Math.random() * 3400)

    const onMove = e => {
      S.px = e.clientX; S.py = e.clientY
      wake()
      const r = img.current?.getBoundingClientRect()
      if (r) {
        const cx = r.left + r.width / 2
        S.gaze = e.clientX - cx > Math.max(120, r.width * 0.35) ? 'right' : 'rest'
      }
      decide()
    }
    const onScroll = () => { wake(); S.scrollUntil = performance.now() + 450; decide(); later(decide, 480) }
    const onTouch = () => wake()
    const btns = [...document.querySelectorAll('.hero .contact-btn')]
    const enter = () => { S.contact = true; decide() }
    const leave = () => { S.contact = false; decide() }

    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('touchstart', onTouch, { passive: true })
    btns.forEach(b => { b.addEventListener('pointerenter', enter); b.addEventListener('pointerleave', leave); b.addEventListener('focus', enter); b.addEventListener('blur', leave) })

    // idle: after 30–45 s with no input she slowly dozes off; any input wakes her
    const idle = setInterval(() => {
      if (S.awake && !S.dozing && performance.now() - S.lastInput > S.idleAfter) {
        S.dozing = true; show('half'); later(() => S.dozing && show('closed'), 700)
        S.idleAfter = 30000 + Math.random() * 15000
      }
    }, 1000)

    // head lean toward the pointer + a slow breath
    let raf
    const tick = t => {
      const r = img.current?.getBoundingClientRect()
      if (r && head.current) {
        const tx = S.awake && !S.dozing ? Math.max(-1, Math.min(1, (S.px - (r.left + r.width / 2)) / innerWidth * 2)) : 0
        const ty = S.awake && !S.dozing ? Math.max(-1, Math.min(1, (S.py - (r.top + r.height * 0.35)) / innerHeight * 2)) : 0.4
        S.lean += (tx - S.lean) * 0.06; S.leanY += (ty - S.leanY) * 0.06
        const breath = Math.sin(t / 1600) * 0.004
        head.current.style.transform = `translate3d(${S.lean * 10}px, ${S.leanY * 4}px, 0) rotate(${S.lean * 1.6}deg) scale(${1 + breath})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      removeEventListener('pointermove', onMove); removeEventListener('scroll', onScroll); removeEventListener('touchstart', onTouch)
      btns.forEach(b => { b.removeEventListener('pointerenter', enter); b.removeEventListener('pointerleave', leave); b.removeEventListener('focus', enter); b.removeEventListener('blur', leave) })
      timers.forEach(clearTimeout); clearInterval(idle); cancelAnimationFrame(raf)
    }
  }, [on, ready])

  return (
    <div ref={head} className="living-head">
      <img
        ref={img}
        src={src(ready || !on ? frame : 'rest')}
        width={W}
        height={H}
        alt="Shreya Patel, smiling, in a blue and magenta silk saree"
        fetchpriority="high"
        draggable="false"
        data-frame={ready ? frame : 'loading'}
      />
    </div>
  )
}
