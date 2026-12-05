import { DecorSlot, useSvgId } from './shared.jsx'

// Borde dentado de tijera zigzag entre dos puntos.
function pinked(x1, y1, x2, y2, n, amp) {
  const dx = (x2 - x1) / n
  const dy = (y2 - y1) / n
  const len = Math.hypot(x2 - x1, y2 - y1)
  const nx = -(y2 - y1) / len
  const ny = (x2 - x1) / len
  let d = ''
  for (let i = 1; i <= n; i++) {
    const mx = x1 + dx * (i - 0.5) + nx * amp
    const my = y1 + dy * (i - 0.5) + ny * amp
    d += ` L${mx.toFixed(1)} ${my.toFixed(1)} L${(x1 + dx * i).toFixed(1)} ${(y1 + dy * i).toFixed(1)}`
  }
  return d
}

const SHAPE =
  `M16 24${pinked(16, 24, 204, 16, 16, -6)} C208 60 202 100 210 150 L160 190${pinked(160, 190, 12, 184, 13, -6)} C6 140 18 90 10 50 Z`
const FLAP = 'M210 150 L160 190 L170 138 Z'

// Una roseta: centro canela y manchas oscuras partidas alrededor.
function Rosette({ x, y, s = 1, r = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="8.6" ry="7" fill="#a9601f" />
      <ellipse cx="-1.5" cy="-1" rx="4.5" ry="3.4" fill="#c27426" opacity=".7" />
      <ellipse rx="10" ry="8.4" fill="none" stroke="#21120a" strokeWidth="4" strokeLinecap="round" strokeDasharray="12 5 8 4 14 6" />
    </g>
  )
}

// Retazo de tela leopardo: rosetas orgánicas, caída con pliegues, pelusa y esquina doblada.
export default function TelaLeopardo({ className = '', style }) {
  const id = useSvgId('leo')
  const u = (k) => `url(#${id}-${k})`
  return (
    <DecorSlot name="leopardo" className={className} style={style}>
      <svg viewBox="0 0 224 204" data-decor="TelaLeopardo">
        <defs>
          <pattern id={`${id}-pat`} width="84" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(-14) scale(1.05)">
            <Rosette x={20} y={18} s={1.45} r={10} />
            <Rosette x={64} y={42} s={1.3} r={-30} />
            <Rosette x={24} y={60} s={1.1} r={60} />
            <circle cx="52" cy="10" r="3" fill="#24140c" />
            <circle cx="76" cy="70" r="2.4" fill="#24140c" />
            <ellipse cx="4" cy="38" rx="3.4" ry="2" fill="#24140c" />
            <ellipse cx="46" cy="72" rx="2.6" ry="1.8" fill="#24140c" />
          </pattern>
          <linearGradient id={`${id}-base`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6c675" />
            <stop offset=".5" stopColor="#e3a24a" />
            <stop offset="1" stopColor="#b8722a" />
          </linearGradient>
          {/* caída de la tela: bandas de luz y sombra */}
          <linearGradient id={`${id}-drape`} x1="0" y1="0" x2="1" y2=".35">
            <stop offset="0" stopColor="#2a1406" stopOpacity=".28" />
            <stop offset=".14" stopColor="#fff2d6" stopOpacity=".22" />
            <stop offset=".3" stopColor="#2a1406" stopOpacity=".3" />
            <stop offset=".46" stopColor="#fff2d6" stopOpacity=".28" />
            <stop offset=".6" stopColor="#2a1406" stopOpacity=".12" />
            <stop offset=".76" stopColor="#fff2d6" stopOpacity=".2" />
            <stop offset="1" stopColor="#2a1406" stopOpacity=".35" />
          </linearGradient>
          <linearGradient id={`${id}-back`} x1="1" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#f8e2b8" />
            <stop offset="1" stopColor="#d9b27a" />
          </linearGradient>
          <clipPath id={`${id}-clip`}><path d={SHAPE} /></clipPath>
          <filter id={`${id}-org`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="8" result="w" />
            <feDisplacementMap in="SourceGraphic" in2="w" scale="12" xChannelSelector="R" yChannelSelector="B" />
          </filter>
          <filter id={`${id}-fur`} x="-10%" y="-10%" width="125%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="1.2 .35" numOctaves="2" seed="3" result="f" />
            <feColorMatrix in="f" values="0 0 0 0 1 0 0 0 0 .93 0 0 0 0 .8 .35 0 0 0 -.16" result="fl" />
            <feComposite in="fl" in2="SourceAlpha" operator="in" result="fi" />
            <feMerge result="m"><feMergeNode in="SourceGraphic" /><feMergeNode in="fi" /></feMerge>
            <feDropShadow in="m" dx="2" dy="8" stdDeviation="6" floodColor="#2b1406" floodOpacity=".4" />
          </filter>
          <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
          <linearGradient id={`${id}-pin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4c4" />
            <stop offset=".5" stopColor="#d4a33c" />
            <stop offset="1" stopColor="#6e4a0e" />
          </linearGradient>
        </defs>

        <g filter={u('fur')}>
          <path d={SHAPE} fill={u('base')} />
          <g clipPath={u('clip')}>
            <rect x="-20" y="-20" width="270" height="250" fill={u('pat')} filter={u('org')} />
            <path d={SHAPE} fill={u('drape')} />
            {/* sombra del doblez */}
            <path d="M214 140 L156 196 L176 132Z" fill="#1e0e04" opacity=".55" filter={u('blur')} />
          </g>
          {/* revés de la tela (esquina doblada) */}
          <path d={FLAP} fill={u('back')} />
          <path d={FLAP} fill={u('pat')} opacity=".14" />
          <path d="M210 150 L160 190" stroke="#fff6e0" strokeOpacity=".7" strokeWidth="1.4" />
        </g>
        {/* alfiler dorado */}
        <g transform="rotate(-24 50 34)">
          <path d="M28 34 H86" stroke={u('pin')} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M30 39 H82" stroke="#7a5512" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
          <circle cx="24" cy="36.5" r="5" fill="none" stroke={u('pin')} strokeWidth="2.4" />
          <rect x="82" y="30" width="12" height="12" rx="3" fill={u('pin')} />
          <path d="M84 32 h6" stroke="#fff" strokeOpacity=".8" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </svg>
    </DecorSlot>
  )
}
