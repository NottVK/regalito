import { useSvgId } from '../real/shared.jsx'
import MapaReal from '../real/MapaReal.jsx'
import BrujulaReal from '../real/BrujulaReal.jsx'
import OlasReales from '../real/OlasReales.jsx'
import './home-decor.css'

// Brillos del sol sobre el agua (x, y, ancho).
const GLINTS = [[118, 132, 16], [124, 139, 22], [114, 146, 12], [128, 152, 26], [110, 160, 18], [122, 168, 14]]
const STARS = [[22, 22, 1.2], [46, 12, 0.8], [150, 18, 1], [166, 44, 0.7], [16, 58, 0.7], [88, 8, 0.9]]

// Ventana ilustrada de "Mi mundo": atardecer en el mar, mapa del tesoro flotando,
// brújula y olas. Lienzo 180 × 240 (retrato), se recorta con `slice`.
export default function EscenaMundo({ className = '' }) {
  const id = useSvgId('hm-sea')
  const u = (k) => `url(#${id}-${k})`
  return (
    <div className={`hm-scene hm-scene-mundo ${className}`} aria-hidden="true" data-decor="EscenaMundo">
      <svg className="hm-scene-bg" viewBox="0 0 180 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a5e" />
            <stop offset=".28" stopColor="#a64b7a" />
            <stop offset=".55" stopColor="#f59aa6" />
            <stop offset=".85" stopColor="#ffd2a8" />
            <stop offset="1" stopColor="#ffe9c4" />
          </linearGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5fb6c9" />
            <stop offset=".25" stopColor="#2b8bb0" />
            <stop offset=".7" stopColor="#135d86" />
            <stop offset="1" stopColor="#0a3655" />
          </linearGradient>
          <radialGradient id={`${id}-sun`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fffbe6" />
            <stop offset=".35" stopColor="#ffe08a" />
            <stop offset=".6" stopColor="#ffb36b" stopOpacity=".55" />
            <stop offset="1" stopColor="#ff8f8f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-isl`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7c3f5f" />
            <stop offset="1" stopColor="#4c2140" />
          </linearGradient>
        </defs>
        <rect width="180" height="130" fill={u('sky')} />
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="hm-twinkle" style={{ animationDelay: `${-i * 0.7}s` }} cx={x} cy={y} r={r} fill="#fff6dc" />
        ))}
        {/* nubes suaves */}
        <g fill="#ffe4ea" opacity=".55">
          <ellipse cx="34" cy="74" rx="26" ry="5" />
          <ellipse cx="48" cy="70" rx="14" ry="5" />
          <ellipse cx="150" cy="60" rx="22" ry="4" />
          <ellipse cx="140" cy="57" rx="10" ry="4" />
        </g>
        {/* sol de atardecer */}
        <circle cx="122" cy="124" r="44" fill={u('sun')} />
        <circle cx="122" cy="124" r="15" fill="#fff3c4" />
        {/* isla lejana con palmera */}
        <path d="M6 128 C14 118 30 116 44 120 C52 122 58 126 62 128 Z" fill={u('isl')} />
        <path d="M30 120 C31 110 33 104 36 99" stroke="#4c2140" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M36 99 C30 96 24 98 21 102 M36 99 C40 94 47 95 50 98 M36 99 C34 93 30 91 26 92 M36 99 C41 97 44 100 45 104" stroke="#4c2140" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* barquito velero en el horizonte */}
        <g transform="translate(150 114)">
          <path d="M-9 10 L9 10 L6 14 L-6 14 Z" fill="#4c2140" />
          <path d="M0 -6 L0 10" stroke="#4c2140" strokeWidth=".9" />
          <path d="M1 -5 C7 -1 8 5 7 9 L1 9 Z" fill="#fff4e0" />
          <path d="M-1 -2 C-5 1 -6 5 -6 9 L-1 9 Z" fill="#ffd2dc" />
          <path d="M0 -6 L5 -8 L0 -4 Z" fill="#d7263d" />
        </g>
        <rect y="128" width="180" height="112" fill={u('sea')} />
        <rect y="127.4" width="180" height="1.2" fill="#ffe9c4" opacity=".7" />
        {GLINTS.map(([x, y, w], i) => (
          <rect key={i} className="hm-shimmer" style={{ animationDelay: `${-i * 0.45}s` }} x={x - w / 2} y={y} width={w} height="1.6" rx=".8" fill="#ffe7a6" />
        ))}
      </svg>
      <div className="hm-mundo-map"><div className="real-float"><MapaReal /></div></div>
      <OlasReales className="hm-mundo-waves" height={64} />
      <div className="hm-mundo-compass"><BrujulaReal /></div>
    </div>
  )
}
