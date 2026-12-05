// Composición de la tira de fotos en <canvas>. Sin dependencias.
// Los marcos se dibujan de forma procedural (mismos 5 nombres que PhotoFrame).

export const STRIP = { W: 600, PAD: 50, PW: 500, PH: 375, GAP: 26, HEAD: 50, FOOT: 50 }
export const stripHeight = (n = 4) => STRIP.HEAD + STRIP.PH * n + STRIP.GAP * (n - 1) + STRIP.FOOT
export const STRIP_H = stripHeight(4)

const C = {
  red: '#d7263d', pink: '#ff8fb8', black: '#1a1a1a', cream: '#fff4e0', gold: '#e9b44c', sea: '#1e7fa8',
}

// PRNG determinista para que el marco no "parpadee" al recomponer.
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function bow(ctx, x, y, size, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = color
  ctx.strokeStyle = C.black
  ctx.lineWidth = Math.max(2, size / 14)
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(dir * size * 0.5, -size * 0.55, dir * size * 0.95, -size * 0.3, dir * size * 0.85, size * 0.15)
    ctx.bezierCurveTo(dir * size * 0.8, size * 0.5, dir * size * 0.35, size * 0.4, 0, 0)
    ctx.fill()
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

const backgrounds = {
  leopardo(ctx, W, H) {
    ctx.fillStyle = '#e8b04a'
    ctx.fillRect(0, 0, W, H)
    const r = rng(7)
    for (let i = 0; i < 130; i++) {
      const x = r() * W, y = r() * H, s = 14 + r() * 20, rot = r() * Math.PI
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = '#a8651f'
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.7, 0, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = C.black
      ctx.lineWidth = 5
      ctx.beginPath(); ctx.arc(0, 0, s * 0.95, Math.PI * 0.15, Math.PI * 1.25); ctx.stroke()
      ctx.restore()
    }
  },
  moños(ctx, W, H) {
    ctx.fillStyle = C.pink
    ctx.fillRect(0, 0, W, H)
    const r = rng(11)
    for (let y = 30, row = 0; y < H + 40; y += 90, row++) {
      for (let x = row % 2 ? 30 : 75; x < W + 40; x += 90) {
        bow(ctx, x, y, 22 + r() * 6, r() > 0.5 ? C.red : C.cream)
      }
    }
  },
  puntos(ctx, W, H) {
    ctx.fillStyle = C.red
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = C.black
    for (let y = 20, row = 0; y < H + 40; y += 70, row++) {
      for (let x = row % 2 ? 20 : 55; x < W + 40; x += 70) {
        ctx.beginPath(); ctx.arc(x, y, 15 + ((x + y) % 3) * 3, 0, Math.PI * 2); ctx.fill()
      }
    }
  },
  olas(ctx, W, H) {
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, '#8fdaf2'); g.addColorStop(1, '#0d4766')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = 'rgba(255,244,224,.7)'
    ctx.lineWidth = 5
    for (let y = 30; y < H; y += 46) {
      ctx.beginPath()
      for (let x = 0; x <= W; x += 8) {
        const yy = y + Math.sin((x + y * 2) / 22) * 9
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy)
      }
      ctx.stroke()
    }
  },
  cumpleaños(ctx, W, H) {
    ctx.fillStyle = C.cream
    ctx.fillRect(0, 0, W, H)
    const r = rng(23)
    const cols = [C.red, C.pink, C.gold, C.sea, C.black]
    for (let i = 0; i < 160; i++) {
      ctx.save()
      ctx.translate(r() * W, r() * H)
      ctx.rotate(r() * Math.PI)
      ctx.fillStyle = cols[i % cols.length]
      ctx.fillRect(-8, -3, 16, 6)
      ctx.restore()
    }
    for (let i = 0; i < 9; i++) {
      const x = r() * W, y = r() * H
      ctx.fillStyle = cols[i % 3]
      ctx.beginPath(); ctx.ellipse(x, y, 16, 20, 0, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = C.black; ctx.lineWidth = 2; ctx.stroke()
    }
  },
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function coverDraw(ctx, img, x, y, w, h) {
  const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight
  const s = Math.max(w / iw, h / ih)
  const sw = w / s, sh = h / s
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h)
}

// Hueco sin foto todavía: degradado cálido, luces suaves, viñeta y un moño discreto (sin texto).
const PLACEHOLDER = [
  ['#ffe3d6', '#f6b3bf', '#e7899f'],
  ['#fff0d9', '#f7c3a4', '#e99a8c'],
  ['#fde1ea', '#eeb0cb', '#c98aae'],
  ['#ffe9de', '#f5b8a9', '#df8a95'],
]
function placeholder(ctx, x, y, w, h, i) {
  const [a, b, c] = PLACEHOLDER[i % PLACEHOLDER.length]
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c)
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  // luces desenfocadas (bokeh)
  const r = rng(101 + i * 17)
  for (let k = 0; k < 7; k++) {
    const bx = x + r() * w, by = y + r() * h, br = 18 + r() * 46
    const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br)
    bg.addColorStop(0, 'rgba(255,250,240,.38)'); bg.addColorStop(1, 'rgba(255,250,240,0)')
    ctx.fillStyle = bg
    ctx.fillRect(bx - br, by - br, br * 2, br * 2)
  }
  // brillo superior y viñeta
  const sh = ctx.createLinearGradient(x, y, x, y + h * 0.6)
  sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = sh
  ctx.fillRect(x, y, w, h)
  const v = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.72)
  v.addColorStop(0, 'rgba(120,40,70,0)'); v.addColorStop(1, 'rgba(120,40,70,.34)')
  ctx.fillStyle = v
  ctx.fillRect(x, y, w, h)
  // moño pequeño
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.shadowColor = 'rgba(120,40,70,.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4
  ctx.globalAlpha = 0.92
  ctx.fillStyle = '#fff6ee'
  for (const d of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(d * 16, -24, d * 46, -22, d * 42, 2)
    ctx.bezierCurveTo(d * 40, 22, d * 16, 18, 0, 0)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(d * 3, 4)
    ctx.quadraticCurveTo(d * 12, 22, d * 18, 34)
    ctx.lineTo(d * 9, 32)
    ctx.quadraticCurveTo(d * 5, 20, 0, 6)
    ctx.fill()
  }
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(214,130,155,.55)'; ctx.lineWidth = 2
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(d * 8, -4); ctx.quadraticCurveTo(d * 24, -12, d * 34, -2); ctx.stroke()
  }
  ctx.fillStyle = '#ffe6ea'
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 9, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgba(214,130,155,.6)'; ctx.stroke()
  ctx.restore()
}

/**
 * Compone la tira: las fotos (4 por defecto) sobre el marco decorativo (sin texto ni fecha).
 * Con `count` < 4 sale una tira corta (mismo ancho, menos cuadros): sin huecos vacíos.
 * @param canvas  <canvas> destino (se redimensiona)
 * @param opts    { images: (canvas|img|null)[], frame, scale, count }  scale 2 = PNG de alta calidad
 */
export function composeStrip(canvas, { images = [], frame = 'cumpleaños', scale = 1, count = 4 }) {
  const { W, PAD, PW, PH, GAP, HEAD } = STRIP
  const n = Math.max(1, Math.min(4, count))
  const H = stripHeight(n)
  canvas.width = Math.round(W * scale)
  canvas.height = Math.round(H * scale)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ;(backgrounds[frame] ?? backgrounds.cumpleaños)(ctx, W, H)

  for (let i = 0; i < n; i++) {
    const x = PAD, y = HEAD + i * (PH + GAP)
    // marquito crema con sombra
    ctx.save()
    ctx.shadowColor = 'rgba(40,10,20,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6
    ctx.fillStyle = C.cream
    roundRect(ctx, x - 10, y - 10, PW + 20, PH + 20, 14); ctx.fill()
    ctx.restore()
    ctx.strokeStyle = C.black; ctx.lineWidth = 4
    roundRect(ctx, x - 10, y - 10, PW + 20, PH + 20, 14); ctx.stroke()
    // foto (o hueco bonito)
    const img = images[i]
    ctx.save()
    roundRect(ctx, x, y, PW, PH, 6); ctx.clip()
    if (img) coverDraw(ctx, img, x, y, PW, PH)
    else placeholder(ctx, x, y, PW, PH, i)
    ctx.restore()
    ctx.strokeStyle = 'rgba(26,26,26,.18)'; ctx.lineWidth = 1.5
    roundRect(ctx, x, y, PW, PH, 6); ctx.stroke()
  }

  return canvas
}

// Captura un fotograma de <video> recortado a 4:3 y en espejo (selfie).
export function grabFrame(video) {
  const vw = video.videoWidth || 640, vh = video.videoHeight || 480
  const target = 4 / 3
  let sw = vw, sh = vw / target
  if (sh > vh) { sh = vh; sw = vh * target }
  const c = document.createElement('canvas')
  c.width = 800; c.height = 600
  const ctx = c.getContext('2d')
  ctx.translate(c.width, 0); ctx.scale(-1, 1)
  ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, c.width, c.height)
  return c
}

export function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = reject
    im.src = url
  })
}
