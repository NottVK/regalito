import { useState } from 'react'
import available from 'virtual:decor-manifest'
import { asset } from '../../../lib/asset.js'
import './real.css'

// Papel metalizado: cada color con brillo y sombra para que se vea como foil al girar.
const FOILS = [
  'linear-gradient(135deg,#fff6cf 0%,#e9b44c 35%,#9a6a1c 55%,#f7d983 80%,#c18b2a 100%)',
  'linear-gradient(135deg,#ffe1ec 0%,#ff8fb8 40%,#c9457a 60%,#ffc6da 100%)',
  'linear-gradient(135deg,#ffb3b3 0%,#e2283c 40%,#8a0c1c 62%,#ff6b73 100%)',
  'linear-gradient(135deg,#ffffff 0%,#f4e7cf 45%,#cbb38a 62%,#fffaf0 100%)',
  'linear-gradient(135deg,#5a5a5a 0%,#1a1a1a 45%,#000 60%,#4a4a4a 100%)',
]

const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

function pieces(count) {
  return Array.from({ length: count }, (_, i) => {
    const shape = i % 5
    const w = shape === 0 ? 7 : shape === 1 ? 5 : 6 + rnd(i, 1) * 5
    const h = shape === 0 ? 7 : shape === 1 ? 18 : 10 + rnd(i, 2) * 6
    return {
      x: (rnd(i, 3) * 96 + 2).toFixed(1),
      w, h,
      r: shape === 0 ? '50%' : shape === 1 ? '3px' : '1.5px',
      bg: FOILS[(i + (i >> 2)) % FOILS.length],
      dur: (7 + rnd(i, 4) * 6).toFixed(2),
      delay: (-rnd(i, 5) * 12).toFixed(2),
      flip: (1.4 + rnd(i, 6) * 1.6).toFixed(2),
      rest: `${(-95 + rnd(i, 7) * 95).toFixed(0)}%`,
    }
  })
}

// Confeti de papel metalizado que cae girando en 3D.
// Si existe public/media/decor/confeti.png se usa esa imagen como capa.
export default function ConfetiReal({ count = 26, className = '', style }) {
  const [failed, setFailed] = useState(false)
  const [list] = useState(() => pieces(count))
  if (available.includes('confeti') && !failed) {
    return (
      <div className={`real-confetti ${className}`} style={style} aria-hidden="true" data-decor-real="confeti">
        <img className="real-confetti-img" src={asset('media/decor/confeti.png')} alt="" onError={() => setFailed(true)} />
      </div>
    )
  }
  return (
    <div className={`real-confetti ${className}`} style={style} aria-hidden="true" data-decor="ConfetiReal">
      {list.map((p, i) => (
        <span
          key={i}
          className="real-confetti-col"
          style={{ left: `${p.x}%`, '--dur': `${p.dur}s`, '--delay': `${p.delay}s`, '--rest': p.rest }}
        >
          <i className="real-confetti-piece" style={{ '--w': `${p.w}px`, '--h': `${p.h}px`, '--r': p.r, '--bg': p.bg, '--flip': `${p.flip}s` }} />
        </span>
      ))}
    </div>
  )
}
