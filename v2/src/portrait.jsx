import { useEffect, useRef } from 'react'
import { useMotionOn } from './shared.js'
import { startFace } from './face-engine.js'

/** Living portrait: WebGL face (stretch, gaze, expressions) over a still fallback picture. */
function LiveFace() {
  const wrap = useRef(null), canvas = useRef(null), fly = useRef(null), hand = useRef(null), fallback = useRef(null)
  useEffect(() => startFace({ wrap: wrap.current, canvas: canvas.current, fly: fly.current, hand: hand.current, fallback: fallback.current }), [])
  return (
    <div className="face-wrap" ref={wrap}>
      <div className="face-inner">
        <img ref={fallback} className="face-fallback" src="/Asset/face/rest.webp" width="848" height="845"
          alt="Shreya Patel, smiling, in a blue and magenta silk saree — drag her face, hover her eyes or lips" fetchpriority="high" draggable="false" />
        <canvas ref={canvas} className="face-gl" aria-hidden="true" />
        <div className="face-props" aria-hidden="true">
          <svg ref={fly} className="face-fly" viewBox="0 0 32 32"><path className="wing" d="M15 15C12 9.5 4.5 8.5 2 13c2.5 4.5 10 4.5 13 2z" /><path className="wing r" d="M17 15c3-5.5 10.5-6.5 13-2-2.5 4.5-10 4.5-13 2z" /><ellipse cx="16" cy="19.5" rx="4" ry="6.5" /><circle cx="16" cy="11.5" r="3.3" /></svg>
          <svg ref={hand} className="face-hand" viewBox="0 0 32 32"><path className="open" d="M10.5 16.5V8.2a1.8 1.8 0 0 1 3.6 0V14v-8a1.8 1.8 0 0 1 3.6 0V14 7a1.8 1.8 0 0 1 3.6 0v8-5a1.8 1.8 0 0 1 3.6 0v10.5c0 5-3.4 8.5-8.4 8.5-3.6 0-5.7-1.6-7.6-4.6l-3.5-5.6c-.6-1 .1-2.2 1.2-2.4 1-.2 1.9.2 2.6 1z" /><path className="grab" d="M10.5 17v-3.3a1.8 1.8 0 0 1 3.6 0V14v-1.8a1.8 1.8 0 0 1 3.6 0V14v-1.3a1.8 1.8 0 0 1 3.6 0V14v-.3a1.8 1.8 0 0 1 3.6 0v6.8c0 5-3.4 8.5-8.4 8.5-3.6 0-5.7-1.6-7.6-4.6l-2.3-3.7c-.6-1 .1-2.2 1.2-2.4 1-.2 1.9.2 2.7 1z" /></svg>
        </div>
      </div>
    </div>
  )
}

export default function LivingPortrait() {
  const on = useMotionOn()
  if (!on) {
    return (
      <div className="face-wrap">
        <div className="face-inner">
          <img className="face-fallback" src="/Asset/face/rest.webp" width="848" height="845" alt="Shreya Patel, smiling, in a blue and magenta silk saree" />
        </div>
      </div>
    )
  }
  return <LiveFace />
}
