import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { PROJECTS } from '../data.js'

/* ---------------------------------------------------------------
   Avatar: a displaced plane with a "scan-in" reveal shader.
   The body bulges toward the camera so tilting it reads as 3D.
---------------------------------------------------------------- */
const avatarVert = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec3 p = position;
    float cx = (uv.x - 0.5);
    float head = exp(-((cx * cx) * 18.0 + pow(uv.y - 0.68, 2.0) * 14.0));
    float torso = exp(-(cx * cx) * 5.0) * smoothstep(0.0, 0.55, 1.0 - uv.y);
    float depth = head * 0.55 + torso * 0.45;
    p.z += depth;
    p.y += sin(uTime * 0.9) * 0.025;
    vDepth = depth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const avatarFrag = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uReveal;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vec4 c = texture2D(uTex, vUv);
    float edge = uReveal * 1.15 - 0.05;
    if (vUv.y > edge || c.a < 0.02) discard;

    // glowing scan line at the reveal edge
    float line = smoothstep(0.06, 0.0, edge - vUv.y);
    vec3 glow = mix(vec3(0.55, 0.75, 1.0), vec3(0.95, 0.78, 0.45), vUv.x);

    // holographic grid that fades once the reveal completes
    float grid = step(0.96, fract(vUv.y * 140.0)) * (1.0 - smoothstep(0.85, 1.0, uReveal));

    // subtle rim light driven by depth
    float rim = smoothstep(0.25, 0.0, vDepth) * 0.12;

    vec3 col = c.rgb + glow * (line * 0.9 + grid * 0.25) + vec3(0.6, 0.7, 1.0) * rim;
    gl_FragColor = vec4(col, c.a);
  }
`

function Avatar({ pointer }) {
  const tex = useLoader(THREE.TextureLoader, '/avatar.webp')
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const mesh = useRef()
  const { viewport } = useThree()
  const uniforms = useMemo(() => ({ uTex: { value: tex }, uReveal: { value: 0 }, uTime: { value: 0 } }), [tex])

  const aspect = 721 / 768
  const narrow = viewport.width / viewport.height < 0.8
  const h = narrow ? viewport.height * 0.6 : Math.min(viewport.height * 0.86, (viewport.width * 0.9) / aspect)
  const w = h * aspect
  // desktop: anchored to the bottom edge; phones: raised into the upper half, above the headline
  const y = narrow ? viewport.height / 2 - h / 2 - viewport.height * 0.1 : -viewport.height / 2 + h / 2

  useFrame((state, dt) => {
    const u = uniforms
    u.uTime.value += dt
    u.uReveal.value = Math.min(1, u.uReveal.value + dt * 0.45)
    const m = mesh.current
    m.rotation.y = THREE.MathUtils.lerp(m.rotation.y, pointer.current.x * 0.35, 0.06)
    m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, -pointer.current.y * 0.12, 0.06)
  })

  return (
    <mesh ref={mesh} position={[0, y, 0]}>
      <planeGeometry args={[w, h, 96, 96]} />
      <shaderMaterial vertexShader={avatarVert} fragmentShader={avatarFrag} uniforms={uniforms} transparent />
    </mesh>
  )
}

/* ---------------------------------------------------------------
   Ring of project "screens" orbiting behind the avatar.
---------------------------------------------------------------- */
function makeCardTexture(p, i) {
  const c = document.createElement('canvas')
  c.width = 640; c.height = 380
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 640, 380)
  grad.addColorStop(0, p.g[0]); grad.addColorStop(1, p.g[1])
  g.fillStyle = grad
  g.beginPath(); g.roundRect(0, 0, 640, 380, 26); g.fill()
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.stroke()
  g.fillStyle = 'rgba(255,255,255,.45)'
  ;[0, 1, 2].forEach(k => { g.beginPath(); g.arc(34 + k * 22, 34, 7, 0, Math.PI * 2); g.fill() })
  g.fillStyle = 'rgba(255,255,255,.7)'
  g.font = '500 19px "JetBrains Mono", monospace'
  g.fillText(p.s.toUpperCase(), 34, 205)
  g.fillStyle = '#fff'
  g.font = '64px "Instrument Serif", Georgia, serif'
  const words = p.t.split(' '); let line = '', y = 268
  words.forEach(wd => {
    const t = line ? line + ' ' + wd : wd
    if (g.measureText(t).width > 560) { g.fillText(line, 34, y); line = wd; y += 60 } else line = t
  })
  g.fillText(line, 34, y)
  g.fillStyle = 'rgba(255,255,255,.12)'
  for (let k = 0; k < 4; k++) g.fillRect(34 + k * 146, 330, 130, 22)
  g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 18px "JetBrains Mono", monospace'
  g.fillText(String(i + 1).padStart(2, '0'), 580, 42)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Ring({ fontsReady }) {
  const group = useRef()
  const { viewport } = useThree()
  const items = PROJECTS.slice(0, 14)
  const textures = useMemo(() => (fontsReady ? items.map(makeCardTexture) : []), [fontsReady])
  const R = Math.max(4.2, viewport.width * 0.62)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    group.current.rotation.y -= dt * 0.08
    group.current.children.forEach(m => {
      m.getWorldPosition(tmp)
      // fade cards that swing in front of the avatar
      const front = THREE.MathUtils.smoothstep(tmp.z, -R * 0.45, -R * 0.05)
      m.material.opacity = 1 - front
      m.visible = front < 0.999
    })
  })

  if (!textures.length) return null
  return (
    <group position={[0, viewport.height * 0.2, -R * 0.55]} rotation={[0.06, 0, 0]}>
      <group ref={group}>
        {textures.map((t, i) => {
          const a = (i / textures.length) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation={[0, a + Math.PI, 0]}>
              <planeGeometry args={[1.6, 0.95]} />
              <meshBasicMaterial map={t} transparent toneMapped={false} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function CameraRig({ pointer }) {
  useFrame(({ camera }) => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.current.x * 0.35, 0.04)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.current.y * 0.18, 0.04)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Hero3D() {
  const pointer = useRef({ x: 0, y: 0 })
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    document.fonts?.ready.then(() => setFontsReady(true))
    const move = e => {
      pointer.current.x = (e.clientX / innerWidth) * 2 - 1
      pointer.current.y = -((e.clientY / innerHeight) * 2 - 1)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])

  return (
    <Canvas
      className="hero-canvas"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <CameraRig pointer={pointer} />
      <Ring fontsReady={fontsReady} />
      <Avatar pointer={pointer} />
      <Sparkles count={90} scale={[12, 7, 6]} size={2.2} speed={0.25} opacity={0.55} color="#d7b46a" />
      <Sparkles count={60} scale={[12, 7, 6]} size={1.4} speed={0.2} opacity={0.4} color="#9fb4ff" />
    </Canvas>
  )
}
