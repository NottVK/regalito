import { DecorSlot, useSvgId } from './shared.jsx'

const RINGS = [104, 92, 80, 68]
const CROWN = 'M72 100 C68 62 90 32 130 32 C170 32 192 62 188 100 C168 114 92 114 72 100 Z'
const BAND = 'M73 80 C96 96 164 96 187 80 L188 100 C168 115 92 115 72 100 Z'

// Sombrero de paja genérico: ala y copa tejidas, cinta roja satinada y sombras suaves.
export default function SombreroPaja({ className = '', style }) {
  const id = useSvgId('hat')
  const u = (k) => `url(#${id}-${k})`
  return (
    <DecorSlot name="sombrero" className={className} style={style}>
      <svg viewBox="0 0 260 176" data-decor="SombreroPaja">
        <defs>
          <radialGradient id={`${id}-brim`} cx="50%" cy="38%" r="62%">
            <stop offset="0" stopColor="#f7df9c" />
            <stop offset=".55" stopColor="#e7c06a" />
            <stop offset=".85" stopColor="#c9953d" />
            <stop offset="1" stopColor="#99671f" />
          </radialGradient>
          <linearGradient id={`${id}-under`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a8742a" />
            <stop offset="1" stopColor="#6e4613" />
          </linearGradient>
          <linearGradient id={`${id}-crown`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b07a2c" />
            <stop offset=".22" stopColor="#ebc874" />
            <stop offset=".38" stopColor="#fcebb2" />
            <stop offset=".62" stopColor="#dfb15a" />
            <stop offset="1" stopColor="#94621d" />
          </linearGradient>
          <linearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6d0a14" />
            <stop offset=".25" stopColor="#c81e2c" />
            <stop offset=".37" stopColor="#ff6d72" />
            <stop offset=".5" stopColor="#d72636" />
            <stop offset=".8" stopColor="#9b1020" />
            <stop offset="1" stopColor="#58060f" />
          </linearGradient>
          <clipPath id={`${id}-cc`}><path d={CROWN} /></clipPath>
          <filter id={`${id}-straw`} x="-10%" y="-10%" width="120%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency=".9 .12" numOctaves="2" seed="6" result="n" />
            <feDiffuseLighting in="n" surfaceScale="2.2" lightingColor="#fff" result="l">
              <feDistantLight azimuth="235" elevation="55" />
            </feDiffuseLighting>
            <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".75" k2="0" k3=".35" k4="0" result="t" />
            <feComposite in="t" in2="SourceAlpha" operator="in" />
          </filter>
          <filter id={`${id}-blur`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id={`${id}-b2`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="1.6" /></filter>
        </defs>

        {/* sombra en el suelo */}
        <ellipse cx="134" cy="150" rx="112" ry="18" fill="#2a1606" opacity=".35" filter={u('blur')} />
        {/* grosor del ala (lado inferior) */}
        <ellipse cx="130" cy="117" rx="118" ry="43" fill={u('under')} />
        {/* ala tejida */}
        <g filter={u('straw')}>
          <ellipse cx="130" cy="112" rx="118" ry="42" fill={u('brim')} />
        </g>
        <g fill="none" stroke="#8d5f1f" strokeLinecap="round">
          {RINGS.map((rx, i) => (
            <ellipse key={rx} cx="130" cy={110 - i} rx={rx} ry={rx * 0.36} strokeOpacity=".32" strokeWidth="1.3" strokeDasharray={i % 2 ? '5 3' : '3 5'} />
          ))}
          <ellipse cx="130" cy="112" rx="116" ry="41" stroke="#7a4f16" strokeOpacity=".55" strokeWidth="3" strokeDasharray="2 2.5" />
        </g>
        {/* sombra de la copa sobre el ala */}
        <ellipse cx="140" cy="106" rx="66" ry="20" fill="#3d2306" opacity=".45" filter={u('blur')} />

        {/* copa */}
        <g filter={u('straw')}>
          <path d={CROWN} fill={u('crown')} />
        </g>
        <g clipPath={u('cc')} fill="none" stroke="#8d5f1f" strokeLinecap="round">
          {[44, 54, 64, 74].map((y, i) => (
            <path key={y} d={`M64 ${y + 8} C96 ${y + 18} 164 ${y + 18} 196 ${y + 8}`} strokeOpacity=".3" strokeWidth="1.2" strokeDasharray={i % 2 ? '4 3' : '3 4'} />
          ))}
          <ellipse cx="112" cy="50" rx="18" ry="9" fill="#fff6d2" opacity=".4" stroke="none" filter={u('b2')} />
        </g>
        {/* cinta roja */}
        <path d={BAND} fill={u('band')} />
        <path d="M74 83 C98 98 162 98 186 83" fill="none" stroke="#ffb0b0" strokeOpacity=".55" strokeWidth="1.4" filter={u('b2')} />
        <path d="M73 99 C94 112 166 112 187 99" fill="none" stroke="#3a0408" strokeOpacity=".5" strokeWidth="2" />
      </svg>
    </DecorSlot>
  )
}
