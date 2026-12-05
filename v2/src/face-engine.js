// ===== LIVING PORTRAIT ENGINE =====
// Adapted from the MotionSites "Living Portrait" engine for Shreya's avatar.
// Every expression, gaze and blink is a separate, pixel-aligned picture of the same face;
// the code only decides which ONE picture to show and makes the skin move on a soft WebGL sheet.
// Differences from the original: local pictures, zones measured for this face, acts limited to
// pictures that exist, and a destroy() so the React Motion switch can stop it cleanly.

const FACE = n => `/Asset/face/${n}.webp`
const NAMES = ['rest', 'closed', 'half', 'right', 'up', 'upleft', 'downleft',
  'winkl', 'winkr', 'cross', 'dizzy', 'angry', 'grin', 'laugh', 'ouch', 'shock',
  'scared', 'raised', 'deadpan', 'scrunch', 'shy', 'smug', 'hearts', 'tongue', 'cry']

// sixteen gaze directions mapped onto the gaze pictures that exist
const RING = ['e', 'ene', 'ne', 'nne', 'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw', 's', 'sse', 'se', 'ese']
const EYEFILE = { e: 'right', ene: 'right', ne: 'right', nne: 'up', n: 'up', nnw: 'up', nw: 'upleft', wnw: 'upleft', w: 'upleft', wsw: 'downleft', sw: 'downleft', ssw: 'downleft', s: 'half', sse: 'half', se: 'right', ese: 'right', half: 'half', closed: 'closed' }

// landmarks of this face in picture space (0..1 across the 800×800 head-and-shoulders picture)
const FACE_C = [0.4875, 0.3625], FACE_R = [0.171, 0.2]
const EYE_V = 0.325
const SPOT = { nose: [0.485, 0.406], brow: [0.479, 0.2875], cheekR: [0.61, 0.4375], cheekL: [0.36, 0.4375], mouth: [0.485, 0.4725] }
const NEAR = 0.15   // eyes follow only while the pointer is within 15% of the picture's edge

export function startFace({ wrap, canvas, fly, hand, fallback, heartsSelector = '[data-face-hearts]' }) {
  const LITE = matchMedia('(max-width: 760px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4
  const OVER = 1.7, N = LITE ? 44 : 72, M = N + 1, SPAN = OVER / N, ORIGIN = 0.5 - OVER / 2
  const WOBBLE = 2.3 * 2 * Math.PI, REACH = 0.085 / SPAN, C = REACH * WOBBLE, GAMMA = 2 * 0.14 * WOBBLE, NU = 0.2 * C

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
  if (!gl) return () => {}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const off = []                       // cleanup list
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)) }
  let dead = false

  const VS = `attribute vec2 a, d; attribute float s; varying vec2 vUv; varying float vS;
    uniform vec2 lean; uniform float overS;
    void main(){ vUv = a; vS = s; vec2 p = a + d + lean; gl_Position = vec4(vec2(p.x-.5, .5-p.y)*2./overS, 0., 1.); }`
  const FS = `precision highp float; varying vec2 vUv; varying float vS;
    uniform sampler2D faceA, faceB; uniform float fade;
    void main(){
      if(vUv.x<0.||vUv.y<0.||vUv.x>1.||vUv.y>1.){ gl_FragColor = vec4(0.); return; }
      vec4 c = mix(texture2D(faceA,vUv), texture2D(faceB,vUv), fade);
      if(c.a<.004){ gl_FragColor = vec4(0.); return; }
      gl_FragColor = vec4(c.rgb*vS, c.a);
    }`
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }
  const pr = gl.createProgram()
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(pr); gl.useProgram(pr)
  const U = { over_: gl.getUniformLocation(pr, 'overS') }
  for (const n of ['lean', 'faceA', 'faceB', 'fade']) U[n] = gl.getUniformLocation(pr, n)
  gl.uniform1f(U.over_, OVER); gl.uniform1i(U.faceA, 0); gl.uniform1i(U.faceB, 1)

  // ---- the sheet: a damped wave equation on the displacement of each node ----
  const count = M * M, ux = new Float32Array(count), uy = new Float32Array(count), vx = new Float32Array(count), vy = new Float32Array(count)
  const rest = new Float32Array(count * 2), dyn = new Float32Array(count * 3)
  const sx = new Float32Array(count), sy = new Float32Array(count)
  for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { rest[k++] = ORIGIN + i * SPAN; rest[k++] = ORIGIN + j * SPAN }
  const idx = new Uint16Array(N * N * 6)
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW)
  const aa = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aa); gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0)
  const dynBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW)
  const ad = gl.getAttribLocation(pr, 'd'), as = gl.getAttribLocation(pr, 's')
  gl.enableVertexAttribArray(ad); gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0)
  gl.enableVertexAttribArray(as); gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0)

  let brush = null
  function takeHold(u, v, radius = 0.22) {
    const list = []
    for (let k = 0; k < count; k++) {
      const dx = rest[k * 2] + ux[k] - u, dy = rest[k * 2 + 1] + uy[k] - v, w = Math.exp(-(dx * dx + dy * dy) / (radius * radius))
      if (w > 0.02) list.push([k, w, ux[k], uy[k]])
    }
    brush = { u, v, list, px: 0, py: 0 }; calm = false
  }
  // never let the sheet fold: keep every row and column in order with a minimum gap
  const GAP = SPAN * 0.34, lineA = new Float32Array(M), lineB = new Float32Array(M), lineP = new Float32Array(M)
  function order(start, stride, field, base) {
    for (let i = 0; i < M; i++) { const k = start + i * stride; lineP[i] = base[k] + field[k] }
    lineA[0] = lineP[0]; for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP)
    lineB[N] = lineP[N]; for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP)
    for (let i = 0; i < M; i++) { const k = start + i * stride; field[k] = (lineA[i] + lineB[i]) / 2 - base[k] }
  }
  const restX = new Float32Array(count), restY = new Float32Array(count)
  for (let k = 0; k < count; k++) { restX[k] = rest[k * 2]; restY[k] = rest[k * 2 + 1] }
  function untangle() {
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < M; j++) order(j * M, 1, sx, restX)
      for (let i = 0; i < M; i++) order(i, M, sy, restY)
    }
  }

  const H = 1 / 240; let simLeft = 0, calm = true
  function step(dt) {
    const c2 = C * C, wo2 = WOBBLE * WOBBLE
    for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) {
      const k = j * M + i, l = k - 1, r = k + 1, t = k - M, b = k + M
      const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k], ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k]
      const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k], lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k]
      vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt
      vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt
    }
    if (brush) for (const [k, w, u0, v0] of brush.list) {
      const K = 3000 * w, D = 90 * w
      vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt
      vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt
    }
    for (let k = 0; k < count; k++) { ux[k] += vx[k] * dt; uy[k] += vy[k] * dt }
  }
  function poke(u, v, dx, dy, radius = 0.09) {
    calm = false
    for (let k = 0; k < count; k++) {
      const ax = rest[k * 2] - u, ay = rest[k * 2 + 1] - v, w = Math.exp(-(ax * ax + ay * ay) / (radius * radius))
      vx[k] += dx * w; vy[k] += dy * w
    }
  }

  // ---- pictures ----
  const tex = {}
  const param = () => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR) }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const load = name => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = FACE(name) })
  function upload(name, img) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); param(); tex[name] = t }
  let alphaMap = null
  function hitMap(img) {
    const a = document.createElement('canvas'); a.width = a.height = 128
    const ac = a.getContext('2d', { willReadFrequently: true }); ac.drawImage(img, 0, 0, 128, 128)
    alphaMap = ac.getImageData(0, 0, 128, 128).data
  }

  // ---- what she does: [picture or eye cell, crossfade ms, hold ms, extras] ----
  const ACTS = {
    shifty: [['eye:w', 60, 520], ['eye:e', 60, 600], ['eye:w', 60, 400], ['eye:rest', 60, 260]],
    roll: [['eye:w', 70, 200], ['eye:wnw', 50, 55], ['eye:nw', 50, 55], ['eye:nnw', 50, 60], ['eye:n', 50, 140], ['eye:nne', 50, 60], ['eye:ne', 50, 55], ['eye:ene', 50, 55], ['eye:e', 50, 240], ['eye:rest', 90, 200], ['deadpan', 120, 700]],
    doze: [['half', 450, 700, { lean: [0.006, 0.006] }], ['closed', 320, 500, { lean: [0.012, 0.012] }], ['half', 200, 340], ['closed', 400, 1100, { lean: [0.02, 0.02] }], ['closed', 260, 3400, { lean: [0.03, 0.03], wake: 1 }], ['shock', 50, 650, { jolt: [0.5, 0.5, 0, -0.9, 0.3] }]],
    flirt: [['smug', 130, 520], ['winkr', 80, 420], ['hearts', 120, 900], ['shy', 160, 620]],
    cheeky: [['winkl', 90, 340], ['tongue', 110, 900], ['grin', 120, 620]],
    cross: [['cross', 140, 800], ['dizzy', 130, 700, { jolt: [SPOT.mouth[0], SPOT.mouth[1], 0, -0.25, 0.3] }], ['laugh', 90, 800]],
    sad: [['raised', 140, 500], ['cry', 240, 1500], ['shy', 200, 520]],
    wow: [['raised', 130, 900], ['grin', 140, 640]],
    fly: 'fly', tug: 'tug',
  }
  const ROTATION = ['shifty', 'fly', 'flirt', 'roll', 'tug', 'cross', 'doze', 'cheeky', 'wow', 'sad']
  const ZONES = {
    hover: { eyeL: 'winkl', eyeR: 'winkr', nose: 'cross', mouth: 'shy' },
    tap: { brow: 'angry', eyeL: 'ouch', eyeR: 'ouch', nose: 'scrunch', mouth: 'tongue', cheek: 'grin', chin: 'laugh' },
  }
  const zoneAt = (u, v) => {
    const a = (u - FACE_C[0]) / FACE_R[0], b = (v - FACE_C[1]) / FACE_R[1]
    if (a * a + b * b > 1) return v < 0.55 ? 'hair' : 'body'
    if (v < 0.30) return 'brow'
    if (Math.abs(v - EYE_V) < 0.038 && u > 0.347 && u < 0.448) return 'eyeL'
    if (Math.abs(v - EYE_V) < 0.038 && u > 0.516 && u < 0.625) return 'eyeR'
    if (Math.abs(u - SPOT.nose[0]) < 0.05 && v < 0.445) return 'nose'
    if (v > 0.4475 && v < 0.5 && Math.abs(u - SPOT.mouth[0]) < 0.09) return 'mouth'
    return v > 0.5 ? 'chin' : 'cheek'
  }

  // state
  let ready = false, tStart = 0, last = performance.now()
  let pu = 0.5, pv = 0.5, onHead = false, zone = null, zoneSince = 0
  let lastInput = -1e9, awake = false, pressed = false, downAt = 0, downU = 0, downV = 0, lastX = 0, lastY = 0, speed = 0, shake = 0
  let moodFace = null, moodUntil = 0, pulls = [], lookAt = null
  let act = null, actI = 0, actT = 0, rotation = [], nextIdle = 30000
  let faceA = 'rest', faceB = 'rest', fadeT = 0, fadeMs = 1
  let logical = 'rest', logicalMs = 70, eyeNow = 'closed', eyeNowMs = 40
  let nextBlink = 0, blinkStep = -1, blinkT = 0
  let leanX = 0, leanY = 0, lvX = 0, lvY = 0, wantLean = [0, 0]
  let wantEyes = null, handHeld = false, handGrip = false
  let handFrom = [1.4, 0.9], handTo = [1.4, 0.9], flyFrom = [1.4, 0], flyTo = [1.4, 0], moveT = 0, moveMs = 1, flyPos = [1.4, 0], visible = true

  const near = () => pu > -NEAR && pu < 1 + NEAR && pv > -NEAR && pv < 1 + NEAR
  const fileOf = cell => (cell === 'rest' ? 'rest' : EYEFILE[cell])
  const setFace = (n, ms) => { logical = tex[n] ? n : 'rest'; logicalMs = ms }
  const setEye = (cell, ms) => { if (tex[fileOf(cell)]) { eyeNow = cell; eyeNowMs = ms } }
  function show(n, ms, now) {
    if (!tex[n] || n === faceB) return
    faceA = (now - fadeT) / fadeMs > 0.5 ? faceB : faceA; faceB = n; fadeT = now; fadeMs = Math.min(70, Math.max(1, ms))
  }
  function compose(now) {
    if (logical !== 'rest') show(logical, logicalMs, now)
    else show(fileOf(eyeNow), eyeNowMs, now)
  }
  const ringFor = (dx, dy) => RING[Math.round(((Math.atan2(-dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 8)) % 16]

  const place = (el, u, v) => { el.style.left = ((u - 0.5) * 100 + 50) + '%'; el.style.top = ((v - 0.5) * 100 + 50) + '%' }
  const moveHand = (u, v, ms) => now => { handFrom = handTo; handTo = [u, v]; moveT = now; moveMs = ms }
  const moveFly = (u, v, ms) => now => { flyFrom = flyTo; flyTo = [u, v]; moveT = now; moveMs = ms }
  function flyAct() {
    flyTo = [1.35, 0.02]; fly.style.opacity = 1; lookAt = () => flyPos
    const hop = (u, v, ms) => ['rest', 40, ms, { call: moveFly(u, v, ms * 0.9) }]
    return [hop(0.92, 0.2, 620), hop(0.1, 0.32, 680), hop(0.9, 0.5, 640), hop(0.16, 0.45, 600), hop(...SPOT.nose, 520),
      ['cross', 110, 950, { jolt: [...SPOT.nose, 0, 0.28, 0.05] }],
      ['smug', 90, 340, { call: moveFly(0.5, 0.2, 280) }], ['deadpan', 110, 480, { call: moveFly(...SPOT.nose, 320) }],
      ['cross', 90, 560, { jolt: [...SPOT.nose, 0, 0.28, 0.05] }],
      ['shock', 90, 620, { call: moveFly(1.5, -0.35, 600) }], ['smug', 120, 600]]
  }
  function tugAct() {
    handTo = [1.3, 0.75]; hand.style.opacity = 1; hand.classList.remove('shut')
    const g = (u, v, ms, face, grip) => [face, 90, ms, { call: now => { moveHand(u, v, ms * 0.8)(now); handGrip = grip } }]
    const [cu, cv] = SPOT.cheekR
    return [g(cu, cv, 760, 'eye:se', false), g(cu, cv, 240, 'shock', 'on'),
      g(cu + 0.37, cv + 0.02, 620, 'ouch', 'pull'), g(cu + 0.28, cv + 0.08, 240, 'ouch', 'pull'), g(cu + 0.4, cv, 240, 'ouch', 'pull'), g(cu + 0.32, cv + 0.04, 260, 'ouch', 'pull'),
      g(1.4, 0.2, 1000, 'dizzy', 'off'), ['angry', 120, 620]]
  }

  function endAct() {
    act = null; fly.style.opacity = 0; hand.style.opacity = 0; lookAt = null
    if (handHeld) { handHeld = false; brush = null }
  }
  function advance(now) {
    actI++
    if (!act || actI >= act.length) { endAct(); return }
    const [pic, fade, , x] = act[actI]; actT = now
    if (pic.startsWith('eye:')) { setFace('rest', fade); setEye(pic.slice(4), fade); wantEyes = pic.slice(4) }
    else if (pic === 'half' || pic === 'closed') { setFace('rest', fade); setEye(pic, fade); wantEyes = pic }
    else { wantEyes = null; setFace(pic, fade) }
    if (x) { if (x.jolt) poke(...x.jolt); wantLean = x.lean || [0, 0]; if (x.call) x.call(now) } else wantLean = [0, 0]
  }
  function startAct(name, now) {
    endAct()
    const a = ACTS[name]
    act = a === 'fly' ? flyAct() : a === 'tug' ? tugAct() : a
    actI = -1; actT = now; advance(now)
  }

  // ---- input ----
  const toUv = (x, y) => { const r = canvas.getBoundingClientRect(); return [((x - r.left) / r.width - 0.5) * OVER + 0.5, ((y - r.top) / r.height - 0.5) * OVER + 0.5] }
  const solid = (u, v) => alphaMap && u >= 0 && v >= 0 && u < 1 && v < 1 && alphaMap[((v * 128 | 0) * 128 + (u * 128 | 0)) * 4 + 3] > 40
  function wake(now) {
    lastInput = now
    if (!awake) { awake = true; nextBlink = now + 1600; setEye('half', 90); setTimeout(() => !dead && awake && setEye('rest', 100), 110) }
    nextIdle = 30000 + Math.random() * 15000
  }

  on(window, 'pointermove', e => {
    const now = performance.now()
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    [pu, pv] = toUv(e.clientX, e.clientY)
    speed += Math.hypot(dx, dy) * 0.004
    wake(now)
    if (act && !pressed && act !== ACTS.doze) endAct(); else if (act === ACTS.doze) { actI = act.length - 2; advance(now) }
    onHead = solid(pu, pv)
    const z = onHead ? zoneAt(pu, pv) : null
    if (z !== zone) { zone = z; zoneSince = now }
    wrap.style.cursor = pressed ? 'grabbing' : onHead ? 'grab' : ''
    if (onHead && !pressed) poke(pu, pv, dx * 0.00035, dy * 0.00035, 0.07)
    if (pressed && brush) {
      let px = pu - brush.u, py = pv - brush.v; const L = Math.hypot(px, py), lim = 0.24
      if (L > 0) { const k = lim * (1 - Math.exp(-L / lim)) / L; px *= k; py *= k }
      brush.px = px; brush.py = py
    }
  }, { passive: true })
  on(wrap, 'pointerdown', e => {
    const now = performance.now(), [u, v] = toUv(e.clientX, e.clientY)
    if (!solid(u, v)) return
    wake(now); endAct(); pressed = true; downAt = now; downU = u; downV = v; takeHold(u, v)
    moodFace = null; wrap.setPointerCapture(e.pointerId); e.preventDefault()
  })
  function release() {
    if (!pressed) return
    const now = performance.now(), L = Math.hypot(brush.px, brush.py), z = zoneAt(downU, downV), held = now - downAt
    pressed = false; brush = null; wrap.style.cursor = onHead ? 'grab' : ''
    pulls = pulls.filter(t => now - t < 14000)
    if (L < 0.03 && held < 380) {                         // a tap
      const r = ZONES.tap[z]; if (r) { moodFace = r; moodUntil = now + 1100 }
      poke(downU, downV, 0, 0.5, 0.06)
      return
    }
    pulls.push(now)
    const n = pulls.length
    moodFace = n >= 8 ? 'cry' : n >= 5 ? 'angry' : L > 0.22 ? 'dizzy' : L > 0.1 ? 'scrunch' : 'deadpan'
    moodUntil = now + (n >= 5 ? 2600 : 700 + L * 2800)
  }
  on(window, 'pointerup', release); on(window, 'pointercancel', release)
  document.querySelectorAll(heartsSelector).forEach(b => {
    on(b, 'pointerenter', () => { moodFace = 'hearts'; moodUntil = performance.now() + 1e7 })
    on(b, 'pointerleave', () => { moodFace = 'grin'; moodUntil = performance.now() + 700 })
  })
  let lastScroll = scrollY, scrollUntil = 0
  on(window, 'scroll', () => { const n = performance.now(); if (Math.abs(scrollY - lastScroll) > 2) { scrollUntil = n + 500; lastScroll = scrollY } wake(n) }, { passive: true })
  on(window, 'touchstart', () => wake(performance.now()), { passive: true })

  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting }, { threshold: 0 }); io.observe(canvas)
  const ro = new ResizeObserver(() => { const r = Math.min(devicePixelRatio || 1, 2), b = canvas.getBoundingClientRect(); canvas.width = b.width * r; canvas.height = b.height * r; gl.viewport(0, 0, canvas.width, canvas.height) }); ro.observe(canvas)

  // ---- frame ----
  let raf = 0
  function frame(now) {
    if (dead) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.04, (now - last) / 1000); last = now
    if (!ready || !visible) return
    const f = r => 1 - Math.exp(-dt * r)
    speed *= Math.exp(-dt * 6); shake += ((speed > 1.5 ? 1 : 0) - shake) * f(speed > 1.5 ? 1.2 : 0.9)

    if (act) { if (now - actT > act[actI][2]) advance(now) }
    else if (!reduced && !pressed && tStart && now - Math.max(lastInput, tStart) > nextIdle) {
      if (!rotation.length) rotation = [...ROTATION]
      startAct(rotation.shift(), now); lastInput = now; nextIdle = 30000 + Math.random() * 15000
      if (!awake) wake(now)
    }

    const mk = Math.min(1, (now - moveT) / moveMs), me = mk * mk * (3 - 2 * mk)
    const wob = mk >= 1 ? 0.15 : 1
    flyPos = [flyFrom[0] + (flyTo[0] - flyFrom[0]) * me + Math.sin(now * 0.02) * 0.012 * wob, flyFrom[1] + (flyTo[1] - flyFrom[1]) * me + Math.cos(now * 0.027) * 0.012 * wob]
    place(fly, flyPos[0], flyPos[1])
    const hp = [handFrom[0] + (handTo[0] - handFrom[0]) * me, handFrom[1] + (handTo[1] - handFrom[1]) * me]
    place(hand, hp[0], hp[1])
    if (handGrip === 'on' && !handHeld) { takeHold(hp[0], hp[1], 0.22); handHeld = true; hand.classList.add('shut'); handGrip = 'pull' }
    if (handHeld && brush) { brush.px = hp[0] - brush.u; brush.py = hp[1] - brush.v }
    if (handGrip === 'off' && handHeld) { handHeld = false; brush = null; hand.classList.remove('shut'); handGrip = false }

    let want = 'rest'
    const pull = brush ? Math.hypot(brush.px, brush.py) : 0
    if (act) want = null
    else if (pressed) want = pull > 0.24 ? 'scared' : pull > 0.1 ? 'ouch' : pull > 0.02 || zoneAt(downU, downV) !== 'hair' ? 'shock' : 'rest'
    else if (moodFace && now < moodUntil) want = moodFace
    else if (shake > 0.55) want = shake > 0.92 ? 'dizzy' : 'shock'
    else if (zone && now - zoneSince > 80 && ZONES.hover[zone]) want = ZONES.hover[zone]
    if (want) setFace(want, want === 'rest' ? 110 : 90)

    if (logical === 'rest') {
      if (wantEyes) setEye(wantEyes, 60)
      else if (!awake) setEye('closed', 200)
      else if (blinkStep >= 0) {
        const s = (now - blinkT) / 62 | 0
        if (s !== blinkStep) { blinkStep = s; if (s === 0) setEye('half', 20); else if (s === 1) setEye('closed', 20); else if (s === 2) setEye('half', 20); else blinkStep = -1 }
      } else {
        let target
        if (lookAt) { const p = lookAt(); target = [p[0] - FACE_C[0], p[1] - EYE_V] }
        else if (now < scrollUntil) target = [0, 1]
        else if (near()) target = [pu - FACE_C[0], pv - EYE_V]
        else target = [0, 0]
        setEye(Math.hypot(target[0], target[1]) < 0.12 ? 'rest' : ringFor(target[0], target[1]), 50)
        if (now > nextBlink) { blinkStep = 0; blinkT = now; setEye('half', 20); nextBlink = now + 2200 + Math.random() * 3400 }
      }
    }
    compose(now)

    const tx = (pressed || handHeld ? (brush ? brush.px * 0.16 : 0) : awake && near() ? (pu - 0.5) * 0.012 : 0) + wantLean[0] + Math.sin(now * 0.0009) * 0.0015
    const ty = (pressed || handHeld ? (brush ? brush.py * 0.16 : 0) : awake && near() ? (pv - EYE_V) * 0.008 : 0) + wantLean[1] + Math.sin(now * 0.0013) * 0.0022
    lvX += ((tx - leanX) * 70 - lvX * 8) * dt; lvY += ((ty - leanY) * 70 - lvY * 8) * dt
    leanX += lvX * dt; leanY += lvY * dt

    simLeft += dt
    if (calm && !brush) { simLeft = 0 } else {
    let steps = 0
    while (simLeft >= H && steps < 9) { step(H); simLeft -= H; steps++ }
    if (steps === 9) simLeft = 0
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const k = j * M + i, edge = i === 0 || j === 0 || i === N || j === N
      sx[k] = edge ? ux[k] : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8
      sy[k] = edge ? uy[k] : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8
    }
    untangle()
    for (let k = 0, o = 0; k < count; k++) {
      dyn[o++] = sx[k]; dyn[o++] = sy[k]
      const r = k % M, c = k / M | 0
      let shd = 1
      if (r > 0 && r < N && c > 0 && c < N) shd = Math.max(0.86, Math.min(1.16, 1 - ((sx[k + 1] - sx[k - 1]) + (sy[k + M] - sy[k - M])) * 1.8))
      dyn[o++] = shd
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn)
    // at rest? zero it exactly and stop simulating until something pokes the sheet
    let e = 0
    for (let k = 0; k < count; k++) e = Math.max(e, Math.abs(ux[k]) + Math.abs(uy[k]) + Math.abs(vx[k]) * 0.02 + Math.abs(vy[k]) * 0.02)
    if (!brush && e < 0.00025) { ux.fill(0); uy.fill(0); vx.fill(0); vy.fill(0); dyn.fill(0); for (let k = 2; k < dyn.length; k += 3) dyn[k] = 1; gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); calm = true }
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[faceA] || tex.rest)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[faceB] || tex.rest)
    gl.uniform1f(U.fade, Math.min(1, (now - fadeT) / fadeMs))
    gl.uniform2f(U.lean, leanX, leanY)
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
    canvas.dataset.frame = faceB
  }

  const idle = () => new Promise(r => {
    const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 2500 }) : setTimeout(r, 300))
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true })
  })
  ;(async () => {
    await idle()
    if (dead) return
    const base = await load('rest')
    if (!base || dead) return
    upload('rest', base); hitMap(base)
    const take = async n => { const img = await load(n); if (img && !dead) upload(n, img) }
    await take('closed'); await take('half')
    if (dead) return
    fallback.style.visibility = 'hidden'
    ready = true; tStart = performance.now(); raf = requestAnimationFrame(frame)
    const names = NAMES.filter(n => !['rest', 'closed', 'half'].includes(n))
    let i = 0
    await idle()
    await Promise.all(Array.from({ length: 2 }, async () => { while (i < names.length && !dead) await take(names[i++]) }))
  })()

  return function destroy() {
    dead = true; cancelAnimationFrame(raf)
    off.forEach(fn => fn()); io.disconnect(); ro.disconnect()
    fallback.style.visibility = ''; fly.style.opacity = 0; hand.style.opacity = 0; wrap.style.cursor = ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
