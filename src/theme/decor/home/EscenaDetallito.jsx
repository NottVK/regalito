import { useSvgId } from '../real/shared.jsx'
import './home-decor.css'

// Guirnalda de lucecitas (curva cuadrática de (-6,18) a (186,18) con control en (90,44)).
const q = (t) => [(1 - t) ** 2 * -6 + 2 * (1 - t) * t * 90 + t * t * 186, (1 - t) ** 2 * 18 + 2 * (1 - t) * t * 44 + t * t * 18]
const LIGHTS = Array.from({ length: 9 }, (_, i) => {
  const [x, y] = q((i + 0.5) / 9)
  return { x, y, c: ['#fff1bd', '#ffc4d6', '#ffe08a'][i % 3] }
})
const STARS = [[22, 62, 1], [158, 58, 0.8], [14, 140, 0.7], [166, 128, 0.9], [150, 186, 0.6], [30, 196, 0.6]]
const star = 'M0 -6 C.8 -1.6 1.6 -.8 6 0 C1.6 .8 .8 1.6 0 6 C-.8 1.6 -1.6 .8 -6 0 C-1.6 -.8 -.8 -1.6 0 -6 Z'

// Ventana ilustrada de "Detallito": televisor antiguo de madera rosa con moño de satén,
// la pantalla encendida con un corazón y el botón de play, lucecitas y destellos dorados.
// Lienzo 180 × 240 (retrato), se recorta con `slice`.
export default function EscenaDetallito({ className = '' }) {
  const id = useSvgId('hm-tv')
  const u = (k) => `url(#${id}-${k})`
  return (
    <div className={`hm-scene hm-scene-detallito ${className}`} aria-hidden="true" data-decor="EscenaDetallito">
      <svg viewBox="0 0 180 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`${id}-wall`} cx="50%" cy="46%" r="75%">
            <stop offset="0" stopColor="#f7c9d4" />
            <stop offset=".55" stopColor="#d9849c" />
            <stop offset="1" stopColor="#7a2346" />
          </radialGradient>
          <pattern id={`${id}-damask`} width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M9 3 C10.4 6.6 11.4 7.6 15 9 C11.4 10.4 10.4 11.4 9 15 C7.6 11.4 6.6 10.4 3 9 C6.6 7.6 7.6 6.6 9 3 Z" fill="#fff2df" opacity=".16" />
          </pattern>
          <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2bcc8" />
            <stop offset=".45" stopColor="#d98a9e" />
            <stop offset="1" stopColor="#a8506b" />
          </linearGradient>
          <linearGradient id={`${id}-woodSide`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".28" />
            <stop offset=".2" stopColor="#fff" stopOpacity="0" />
            <stop offset=".85" stopColor="#5a1530" stopOpacity="0" />
            <stop offset="1" stopColor="#5a1530" stopOpacity=".28" />
          </linearGradient>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1bd" />
            <stop offset=".35" stopColor="#e9b44c" />
            <stop offset=".6" stopColor="#a8741c" />
            <stop offset="1" stopColor="#f2cf74" />
          </linearGradient>
          <radialGradient id={`${id}-screen`} cx="45%" cy="40%" r="70%">
            <stop offset="0" stopColor="#fff4f7" />
            <stop offset=".35" stopColor="#ffc2d4" />
            <stop offset=".8" stopColor="#e0628a" />
            <stop offset="1" stopColor="#8a1f45" />
          </radialGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff1f6" stopOpacity=".9" />
            <stop offset=".45" stopColor="#ffb3cb" stopOpacity=".4" />
            <stop offset="1" stopColor="#ffb3cb" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-bulb`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff6c9" stopOpacity=".95" />
            <stop offset=".4" stopColor="#ffd98a" stopOpacity=".45" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-satin`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe3ec" />
            <stop offset=".45" stopColor="#f58cb0" />
            <stop offset="1" stopColor="#b23a68" />
          </linearGradient>
          <linearGradient id={`${id}-table`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbe9dc" />
            <stop offset="1" stopColor="#e3b9b0" />
          </linearGradient>
          <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="75%">
            <stop offset=".6" stopColor="#4a0d22" stopOpacity="0" />
            <stop offset="1" stopColor="#4a0d22" stopOpacity=".45" />
          </radialGradient>
        </defs>

        {/* pared de terciopelo con estrellitas grabadas */}
        <rect width="180" height="240" fill={u('wall')} />
        <rect width="180" height="196" fill={u('damask')} />

        {/* guirnalda de lucecitas */}
        <path d="M-6 18 Q90 44 186 18" fill="none" stroke="#6b3a2a" strokeWidth=".7" opacity=".7" />
        {LIGHTS.map((l, i) => (
          <g key={i}>
            <circle className="hm-bulb-glow" style={{ animationDelay: `${(i % 3) * -0.55}s` }} cx={l.x} cy={l.y + 4} r="6" fill={u('bulb')} />
            <rect x={l.x - 1} y={l.y - 0.5} width="2" height="2" rx=".4" fill="#a8741c" />
            <ellipse cx={l.x} cy={l.y + 4} rx="2" ry="2.8" fill={l.c} />
          </g>
        ))}

        {/* destellos dorados */}
        {STARS.map(([x, y, sc], i) => (
          <path key={i} className="hm-twinkle" style={{ animationDelay: `${-i * 0.5}s` }} d={star} fill="#ffe7a6"
            transform={`translate(${x} ${y}) scale(${sc})`} />
        ))}

        {/* mesita */}
        <ellipse cx="90" cy="214" rx="74" ry="7" fill="#3c0a1c" opacity=".3" />
        <rect x="8" y="192" width="164" height="10" rx="3" fill={u('table')} />
        <rect x="8" y="192" width="164" height="2" rx="1" fill="#fff" opacity=".6" />
        <rect x="8" y="200" width="164" height="2.4" fill={u('gold')} />
        <path d="M14 202 C22 214 28 214 34 202 M146 202 C152 214 158 214 166 202" fill="#f6d9cf" stroke="#d2a39b" strokeWidth=".6" />
        <rect x="0" y="210" width="180" height="30" fill="#6a1a37" opacity=".55" />

        {/* antena */}
        <path d="M90 82 L66 46 M90 82 L116 50" stroke={u('gold')} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M66 46 C62.5 42.5 60.5 46 66 50 C71.5 46 69.5 42.5 66 46 Z" fill="#e2394a" transform="translate(0 -3)" />
        <circle cx="116" cy="49" r="2.4" fill={u('gold')} />
        <ellipse cx="90" cy="84" rx="12" ry="4.6" fill={u('gold')} />

        {/* televisor */}
        <rect x="30" y="84" width="120" height="102" rx="14" fill={u('wood')} />
        <rect x="30" y="84" width="120" height="102" rx="14" fill={u('woodSide')} />
        <rect x="30.6" y="84.6" width="118.8" height="100.8" rx="13.6" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth=".8" />
        {/* patas */}
        <path d="M46 185 L40 196 M134 185 L140 196" stroke="#8a3a55" strokeWidth="3" strokeLinecap="round" />

        {/* pantalla encendida */}
        <circle className="hm-tv-glow" cx="78" cy="134" r="46" fill={u('glow')} />
        <rect x="40" y="95" width="78" height="80" rx="16" fill={u('gold')} />
        <rect x="43" y="98" width="72" height="74" rx="14" fill={u('screen')} />
        <g className="hm-tv-scan" opacity=".14">
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x="43" y={100 + i * 6} width="72" height="1.2" fill="#fff" />)}
        </g>
        <g className="hm-tv-heart">
          <path d="M79 151 C60 138 62 120 71 118.5 C75.5 117.8 79 121 79 121 C79 121 82.5 117.8 87 118.5 C96 120 98 138 79 151 Z" fill="#fff6f8" opacity=".95" />
          <path d="M75.5 127.5 L75.5 140 L85.5 133.7 Z" fill="#d24479" />
        </g>
        <rect x="43" y="98" width="72" height="74" rx="14" fill={u('glass')} />

        {/* panel de perillas */}
        <rect x="123" y="98" width="20" height="74" rx="5" fill="#f9dde3" opacity=".55" />
        <circle cx="133" cy="112" r="6" fill={u('gold')} />
        <path d="M133 107 L133 111" stroke="#7d4f12" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="133" cy="130" r="5" fill={u('gold')} />
        <path d="M130 128 L132 130" stroke="#7d4f12" strokeWidth="1.1" strokeLinecap="round" />
        <g stroke="#8a3a55" strokeOpacity=".5" strokeWidth="1">
          <path d="M127 146 H139 M127 150 H139 M127 154 H139 M127 158 H139 M127 162 H139" />
        </g>

        {/* moño de satén en la esquina */}
        <g className="hm-tv-bow" transform="translate(136 88) rotate(14)">
          <path d="M0 0 C-14 -12 -20 2 -10 6 C-5 8 -2 4 0 0 Z" fill={u('satin')} />
          <path d="M0 0 C14 -12 20 2 10 6 C5 8 2 4 0 0 Z" fill={u('satin')} />
          <path d="M-1 1 L-7 16 L-3 14 L-1 18 L1 3 Z M1 1 L8 15 L4 14 L3 18 L-1 3 Z" fill="#d95687" />
          <circle r="3.4" fill="#ee7fa6" />
          <ellipse cx="-11" cy="-3" rx="3" ry="1.4" fill="#fff" opacity=".55" transform="rotate(-30 -11 -3)" />
        </g>

        {/* etiqueta colgante "para ti" */}
        <g transform="translate(36 150) rotate(-12)">
          <path d="M-2 -18 C-10 -12 -6 -4 0 -2" fill="none" stroke="#c99a3a" strokeWidth=".7" />
          <path d="M-8 -2 L8 -2 L12 4 L12 20 L-12 20 L-12 4 Z" fill="#fff6e8" stroke="#e4c9a8" strokeWidth=".5" />
          <circle cx="0" cy="3" r="1.4" fill="#d2a39b" />
          <text x="0" y="14" textAnchor="middle" fontFamily="Courgette, Georgia, serif" fontSize="6" fill="#b0242f">para ti</text>
        </g>

        {/* viñeta */}
        <rect width="180" height="240" fill={u('vig')} />
      </svg>
    </div>
  )
}
