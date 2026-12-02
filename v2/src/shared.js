import { createContext, useContext, useEffect, useState, useCallback } from 'react'

/** The one ease used everywhere on the page. */
export const EASE = [0.22, 1, 0.36, 1]

export const MotionContext = createContext({ motion: true, toggle: () => {} })

/** true when animation is allowed (Motion switch on and the OS is not asking for reduced motion). */
export const useMotionOn = () => useContext(MotionContext).motion

function initial() {
  if (typeof document === 'undefined') return true
  return document.documentElement.dataset.motion !== 'off'
}

/** Holds the Motion switch: localStorage + html[data-motion], and follows the OS setting until the visitor chooses. */
export function useMotionState() {
  const [motion, setMotion] = useState(initial)

  useEffect(() => {
    document.documentElement.dataset.motion = motion ? 'on' : 'off'
  }, [motion])

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = e => { if (!localStorage.getItem('motion')) setMotion(!e.matches) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setMotion(m => {
      const next = !m
      try { localStorage.setItem('motion', next ? 'on' : 'off') } catch {}
      return next
    })
  }, [])

  return { motion, toggle }
}
