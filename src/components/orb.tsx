'use client'

// The tutor's sphere: a ball of liquid light. Colours flow inside it, its edge ripples with
// each spoken word or with the member's voice, and a soft halo breathes around it. Drawn with a
// small WebGL shader; where WebGL is missing, a simpler 2D version takes its place.
import { useEffect, useRef } from 'react'

export type OrbState = 'idle' | 'speaking' | 'listening' | 'thinking'

type RGB = [number, number, number]
const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

// Four colours per state, mixed by the flow inside the sphere.
const PALETTES: Record<OrbState, RGB[]> = {
  idle: ['#2f5bff', '#7b5cff', '#20c3ff', '#ff6fb1'].map(hex),
  speaking: ['#2a55ff', '#8a4dff', '#19d2ff', '#ff5fa8'].map(hex),
  listening: ['#0fae8f', '#1fd6c1', '#2f7bff', '#9be15d'].map(hex),
  thinking: ['#5b3bff', '#b04dff', '#3a7bff', '#ff7ad9'].map(hex),
}
// How fast the colours flow, how much the edge moves, how bright the halo is.
const MOTION: Record<OrbState, { flow: number; wobble: number; glow: number }> = {
  idle: { flow: 0.35, wobble: 0.012, glow: 0.35 },
  speaking: { flow: 0.8, wobble: 0.02, glow: 0.5 },
  listening: { flow: 0.6, wobble: 0.02, glow: 0.55 },
  thinking: { flow: 1.6, wobble: 0.014, glow: 0.45 },
}

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `precision highp float;
uniform vec2 res;
uniform float t;
uniform float energy;
uniform float wobble;
uniform float glowAmt;
uniform float spin;
uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 c4;

vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - res) / min(res.x, res.y);
  float r = length(uv);
  float ang = atan(uv.y, uv.x);

  // The edge: a circle that ripples, more when there is voice.
  float R = 0.6 + energy * 0.045;
  float edgeNoise = snoise(vec3(cos(ang) * 1.3, sin(ang) * 1.3, t * 0.5));
  float edgeFast = snoise(vec3(cos(ang) * 3.0, sin(ang) * 3.0, t * 1.3));
  float edge = R + edgeNoise * (wobble + energy * 0.018) + edgeFast * energy * 0.006;

  // Inside: treat the disc as the front of a ball and let colours flow through it.
  vec2 q = uv / edge;
  float z = sqrt(max(0.0, 1.0 - dot(q, q)));
  vec3 nrm = vec3(q, z);
  float cs = cos(spin), sn = sin(spin);
  vec2 qr = mat2(cs, -sn, sn, cs) * q;
  vec3 s = vec3(qr * (0.75 + 0.2 * z), z * 0.6);
  float a = snoise(vec3(s.xy * 0.8, s.z + t * 0.2));
  float b = snoise(vec3(s.yx * 1.0 + a * 0.55, t * 0.24 + 3.1));
  float c = snoise(vec3(s.xy * 1.3 - b * 0.5, t * 0.3 + 7.3));
  vec3 col = c1;
  col = mix(col, c2, smoothstep(-0.5, 0.6, a));
  col = mix(col, c3, smoothstep(-0.1, 0.8, b) * 0.85);
  col = mix(col, c4, smoothstep(0.35, 0.95, c) * 0.6);
  // Light: a glowing core, a bright rim, a soft highlight.
  col *= 0.72 + 0.4 * z;
  col += pow(z, 4.0) * 0.18 * (1.0 + energy);
  float fres = pow(1.0 - z, 2.5);
  col = mix(col, mix(c3, vec3(1.0), 0.55), fres * 0.55);
  float spec = pow(max(0.0, dot(nrm, normalize(vec3(-0.45, 0.55, 0.75)))), 28.0);
  col += spec * 0.35;

  float aa = 1.5 / min(res.x, res.y);
  float inside = smoothstep(edge + aa, edge - aa, r);

  // The halo: colour that fades away from the edge, breathing with the voice.
  float d = max(r - edge, 0.0);
  float halo = exp(-d * (5.5 - energy * 2.0)) * (glowAmt + energy * 0.45);
  vec3 hcol = mix(c1, c3, 0.5 + 0.5 * sin(ang * 2.0 + t * 0.6));
  hcol = mix(hcol, c2, 0.5 + 0.5 * sin(ang * 3.0 - t * 0.4) * 0.6);
  float hA = halo * (1.0 - inside) * smoothstep(1.0, 0.75, r);

  // Premultiplied colour.
  vec3 rgb = col * inside + hcol * hA;
  float alpha = inside + hA;
  gl_FragColor = vec4(rgb, clamp(alpha, 0.0, 1.0));
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

/** Starts the WebGL sphere on a canvas; returns a draw function, or null when WebGL is not there. */
function startGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true })
  if (!gl) return null
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (name: string) => gl.getUniformLocation(prog, name)
  const U = { res: u('res'), t: u('t'), energy: u('energy'), wobble: u('wobble'), glowAmt: u('glowAmt'), spin: u('spin'), c: [u('c1'), u('c2'), u('c3'), u('c4')] }
  return (f: Frame) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(U.res, canvas.width, canvas.height)
    gl.uniform1f(U.t, f.t)
    gl.uniform1f(U.energy, f.energy)
    gl.uniform1f(U.wobble, f.wobble)
    gl.uniform1f(U.glowAmt, f.glow)
    gl.uniform1f(U.spin, f.spin)
    f.colors.forEach((c, i) => gl.uniform3f(U.c[i], c[0], c[1], c[2]))
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
}

type Frame = { t: number; energy: number; wobble: number; glow: number; spin: number; colors: RGB[] }

/** The same sphere in plain 2D, for browsers without WebGL: layered glowing blobs in a circle. */
function start2D(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const css = (c: RGB, a: number) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${a})`
  return (f: Frame) => {
    const W = canvas.width
    const cx = W / 2
    const R = W * 0.3 * (1 + f.energy * 0.12)
    ctx.clearRect(0, 0, W, W)
    const halo = ctx.createRadialGradient(cx, cx, R * 0.8, cx, cx, W / 2)
    halo.addColorStop(0, css(f.colors[0], f.glow * 0.6 + f.energy * 0.3))
    halo.addColorStop(1, css(f.colors[2], 0))
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, W, W)
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2
      const r = R * (1 + (f.wobble + f.energy * 0.05) * (Math.sin(a * 3 + f.t * 1.4) * 0.6 + Math.sin(a * 5 - f.t) * 0.4))
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r)
      else ctx.lineTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fillStyle = css(f.colors[0], 1)
    ctx.fill()
    ctx.clip()
    ctx.globalCompositeOperation = 'lighter'
    f.colors.slice(1).forEach((c, i) => {
      const a = f.t * (0.5 + i * 0.2) + i * 2.1 + f.spin
      const x = cx + Math.cos(a) * R * 0.45
      const y = cx + Math.sin(a * 1.3) * R * 0.45
      const g = ctx.createRadialGradient(x, y, 0, x, y, R * 0.9)
      g.addColorStop(0, css(c, 0.75))
      g.addColorStop(1, css(c, 0))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, W)
    })
    ctx.globalCompositeOperation = 'source-over'
    const shine = ctx.createRadialGradient(cx - R * 0.35, cx - R * 0.4, 0, cx - R * 0.35, cx - R * 0.4, R * 0.6)
    shine.addColorStop(0, 'rgba(255,255,255,0.55)')
    shine.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = shine
    ctx.fillRect(0, 0, W, W)
    ctx.restore()
  }
}

export function Orb({ state, level, reduced, size = 220 }: { state: OrbState; level: React.RefObject<number>; reduced: boolean; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)
    const draw = startGL(canvas) ?? start2D(canvas)
    if (!draw) return
    // Everything eases towards the current state, so changes melt rather than jump.
    const colors: RGB[] = PALETTES[stateRef.current].map((c) => [...c] as RGB)
    const m = { ...MOTION[stateRef.current] }
    let energy = 0
    let t = Math.random() * 100
    let spin = 0
    let last = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const st = stateRef.current
      const target = MOTION[st]
      const k = 1 - Math.exp(-dt * 3)
      m.flow += (target.flow - m.flow) * k
      m.wobble += (target.wobble - m.wobble) * k
      m.glow += (target.glow - m.glow) * k
      PALETTES[st].forEach((c, i) => c.forEach((v, j) => (colors[i][j] += (v - colors[i][j]) * k)))
      // Spoken words and the microphone push the energy up; it settles by itself.
      const lv = level.current ?? 0
      energy += (lv - energy) * (lv > energy ? 0.35 : 0.08)
      if (level.current) level.current *= st === 'listening' ? 0.82 : 0.9
      const calm = reduced ? 0.15 : 1
      t += dt * m.flow * calm * (1 + energy * 0.8)
      spin += dt * (st === 'thinking' ? 0.9 : 0.12) * calm
      draw({ t, energy: reduced ? 0 : energy, wobble: m.wobble * calm, glow: m.glow, spin, colors })
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [size, level, reduced])

  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden />
}
