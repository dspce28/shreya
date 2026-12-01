import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useInView, animate } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

/* Word-by-word masked reveal */
export function RevealText({ children, as: Tag = 'h2', className, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const lines = Array.isArray(children) ? children : [children]
  let idx = 0
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, li) => (
        <span key={li} className="line">
          {(typeof line === 'string' ? [{ t: line }] : [line]).flatMap(part =>
            (part.t ?? '').split(' ').filter(Boolean).map(w => {
              const i = idx++
              return (
                <span key={li + '-' + i} className="word-mask">
                  <motion.span
                    className={'word' + (part.em ? ' em' : '')}
                    initial={{ y: '110%' }}
                    animate={inView ? { y: '0%' } : {}}
                    transition={{ duration: 1, ease, delay: delay + i * 0.06 }}
                  >
                    {w}
                  </motion.span>
                </span>
              )
            })
          )}
        </span>
      ))}
    </Tag>
  )
}

/* Fade + rise on scroll */
export function FadeUp({ children, delay = 0, className, as = 'div', ...rest }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 1, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

/* Button that leans toward the cursor */
export function Magnetic({ children, strength = 0.35, className, ...rest }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 })
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 })
  const move = e => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  return (
    <motion.a ref={ref} className={className} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }} data-cursor="hover" {...rest}>
      {children}
    </motion.a>
  )
}

/* 3D tilt on hover */
export function Tilt({ children, className, max = 8, ...rest }) {
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [max, -max]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-max, max]), { stiffness: 150, damping: 18 })
  const gx = useTransform(mx, v => `${v * 100}%`)
  const gy = useTransform(my, v => `${v * 100}%`)
  return (
    <motion.article
      className={className}
      style={{ rotateX: rx, rotateY: ry, '--gx': gx, '--gy': gy, transformPerspective: 1000 }}
      onPointerMove={e => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => { mx.set(0.5); my.set(0.5) }}
      {...rest}
    >
      {children}
    </motion.article>
  )
}

/* Number that counts up when visible */
export function CountUp({ to, suffix = '+' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 2, ease, onUpdate: n => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{v.toLocaleString('en-IN')}{suffix}</span>
}

/* Custom cursor: dot + trailing ring that grows over interactive things */
export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 300, damping: 28 }), sy = useSpring(y, { stiffness: 300, damping: 28 })
  const [hover, setHover] = useState(false)
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    document.body.classList.add('has-cursor')
    const m = e => {
      x.set(e.clientX); y.set(e.clientY)
      setHover(!!e.target.closest('a,button,[data-cursor="hover"]'))
    }
    addEventListener('pointermove', m, { passive: true })
    return () => removeEventListener('pointermove', m)
  }, [])
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} />
      <motion.div className="cursor-ring" style={{ x: sx, y: sy }} animate={{ scale: hover ? 2.2 : 1, opacity: hover ? 0.9 : 0.5 }} transition={{ duration: 0.3 }} />
    </>
  )
}

/* Count-to-100 preloader with a curtain wipe */
export function Preloader({ onDone }) {
  const [n, setN] = useState(0)
  const [out, setOut] = useState(false)
  useEffect(() => {
    const c = animate(0, 100, { duration: 1.8, ease: [0.65, 0, 0.35, 1], onUpdate: v => setN(Math.round(v)), onComplete: () => { setOut(true); setTimeout(onDone, 900) } })
    return () => c.stop()
  }, [])
  return (
    <motion.div className="preloader" initial={{ clipPath: 'inset(0 0 0% 0)' }} animate={out ? { clipPath: 'inset(0 0 100% 0)' } : {}} transition={{ duration: 0.9, ease }}>
      <div className="pre-name">Shreya Patel</div>
      <div className="pre-count">{String(n).padStart(3, '0')}</div>
      <motion.div className="pre-bar" style={{ scaleX: n / 100 }} />
    </motion.div>
  )
}

export { ease }
