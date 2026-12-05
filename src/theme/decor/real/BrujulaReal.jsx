import { DecorSlot, useSvgId } from './shared.jsx'

const C = { x: 110, y: 130 }
const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180
  const major = i % 9 === 0
  const r1 = 74
  const r2 = major ? 63 : i % 3 === 0 ? 67 : 70
  return { x1: C.x + Math.sin(a) * r1, y1: C.y - Math.cos(a) * r1, x2: C.x + Math.sin(a) * r2, y2: C.y - Math.cos(a) * r2, major }
})

// Punta de la rosa con dos facetas (luz / sombra) para dar volumen.
function point(angle, len, w, light, dark) {
  const a = (angle * Math.PI) / 180
  const tip = [C.x + Math.sin(a) * len, C.y - Math.cos(a) * len]
  const l = [C.x + Math.sin(a - Math.PI / 2) * w, C.y - Math.cos(a - Math.PI / 2) * w]
  const r = [C.x + Math.sin(a + Math.PI / 2) * w, C.y - Math.cos(a + Math.PI / 2) * w]
  const f = (p) => p.map((v) => v.toFixed(1)).join(' ')
  return (
    <g key={angle}>
      <path d={`M${f(tip)} L${f(l)} L${C.x} ${C.y}Z`} fill={light} />
      <path d={`M${f(tip)} L${f(r)} L${C.x} ${C.y}Z`} fill={dark} />
    </g>
  )
}

// Brújula de latón pulido con esfera de papel envejecido, cristal y aguja oscilante.
export default function BrujulaReal({ className = '', style }) {
  const id = useSvgId('cmp')
  const u = (k) => `url(#${id}-${k})`
  return (
    <DecorSlot name="brujula" className={className} style={style}>
      <svg viewBox="0 0 220 240" data-decor="BrujulaReal">
        <defs>
          <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4c8" />
            <stop offset=".16" stopColor="#e8c063" />
            <stop offset=".36" stopColor="#94661b" />
            <stop offset=".52" stopColor="#f6d885" />
            <stop offset=".7" stopColor="#a87720" />
            <stop offset=".86" stopColor="#5f3d0c" />
            <stop offset="1" stopColor="#c99a3e" />
          </linearGradient>
          <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6b460f" />
            <stop offset=".5" stopColor="#c4943a" />
            <stop offset="1" stopColor="#fff0b8" />
          </linearGradient>
          <radialGradient id={`${id}-face`} cx="45%" cy="40%" r="62%">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset=".6" stopColor="#f4e5c6" />
            <stop offset=".92" stopColor="#d7ba86" />
            <stop offset="1" stopColor="#a98146" />
          </radialGradient>
          <radialGradient id={`${id}-glass`} cx="50%" cy="50%" r="50%">
            <stop offset=".7" stopColor="#fff" stopOpacity="0" />
            <stop offset=".95" stopColor="#fff" stopOpacity=".18" />
            <stop offset="1" stopColor="#5a3d14" stopOpacity=".35" />
          </radialGradient>
          <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff6cf" />
            <stop offset=".5" stopColor="#c8952f" />
            <stop offset="1" stopColor="#6a450d" />
          </linearGradient>
          <filter id={`${id}-metal`} x="-15%" y="-15%" width="130%" height="135%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b" />
            <feSpecularLighting in="b" surfaceScale="6" specularConstant="1.1" specularExponent="28" lightingColor="#fff7d6" result="s">
              <fePointLight x="30" y="10" z="160" />
            </feSpecularLighting>
            <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
            <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0" result="lit" />
            <feDropShadow in="lit" dx="3" dy="9" stdDeviation="7" floodColor="#2a1606" floodOpacity=".45" />
          </filter>
          <filter id={`${id}-paper`}>
            <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9" result="n" />
            <feColorMatrix in="n" values="0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .12 .55 0 0 0 -.18" result="g" />
            <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
          <filter id={`${id}-needle`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="2.5" dy="4" stdDeviation="1.8" floodColor="#2a1606" floodOpacity=".45" />
          </filter>
        </defs>

        {/* argolla superior */}
        <g filter={u('metal')}>
          <ellipse cx="110" cy="22" rx="15" ry="16" fill="none" stroke={u('brass')} strokeWidth="7" />
          <rect x="99" y="34" width="22" height="13" rx="4" fill={u('brass')} />
          <circle cx={C.x} cy={C.y} r="96" fill={u('brass')} />
        </g>
        {/* moleteado del canto */}
        <circle cx={C.x} cy={C.y} r="92" fill="none" stroke="#5c3a0c" strokeOpacity=".45" strokeWidth="3" strokeDasharray="1.1 2.2" />
        <circle cx={C.x} cy={C.y} r="86" fill={u('bevel')} />
        <circle cx={C.x} cy={C.y} r="78" fill={u('face')} filter={u('paper')} />
        {/* sombra interior del aro sobre la esfera */}
        <circle cx={C.x + 2} cy={C.y + 3} r="77" fill="none" stroke="#2a1606" strokeOpacity=".35" strokeWidth="7" filter={u('soft')} />

        {/* esfera */}
        <g stroke="#5a3a14" strokeLinecap="round">
          {TICKS.map((t, i) => <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth={t.major ? 1.8 : 0.8} />)}
        </g>
        <circle cx={C.x} cy={C.y} r="58" fill="none" stroke="#8a6a3a" strokeWidth=".7" />
        <circle cx={C.x} cy={C.y} r="31" fill="none" stroke="#8a6a3a" strokeOpacity=".6" strokeWidth=".6" strokeDasharray="1.5 2" />
        <g>
          {[45, 135, 225, 315].map((a) => point(a, 36, 7, '#ecd5a2', '#8a6326'))}
          {[0, 90, 180, 270].map((a) => point(a, 55, 9, a === 0 ? '#e2484a' : '#f1dfb6', a === 0 ? '#8e1717' : '#6d4a19'))}
        </g>
        <g fontFamily="Georgia, 'Times New Roman', serif" fontSize="15" fontWeight="700" textAnchor="middle" dominantBaseline="central">
          <text x={C.x} y={C.y - 66} fill="#a3191c">N</text>
          <text x={C.x + 66} y={C.y} fill="#4b2f10">E</text>
          <text x={C.x} y={C.y + 66} fill="#4b2f10">S</text>
          <text x={C.x - 66} y={C.y} fill="#4b2f10">O</text>
        </g>

        {/* aguja */}
        <g className="real-compass-needle" filter={u('needle')}>
          <path d={`M${C.x} ${C.y - 62} L${C.x - 7} ${C.y} L${C.x} ${C.y}Z`} fill="#f0545a" />
          <path d={`M${C.x} ${C.y - 62} L${C.x + 7} ${C.y} L${C.x} ${C.y}Z`} fill="#a3141c" />
          <path d={`M${C.x} ${C.y + 62} L${C.x - 7} ${C.y} L${C.x} ${C.y}Z`} fill="#f2f0ea" />
          <path d={`M${C.x} ${C.y + 62} L${C.x + 7} ${C.y} L${C.x} ${C.y}Z`} fill="#9a968c" />
          <circle cx={C.x} cy={C.y} r="8" fill={u('cap')} />
          <circle cx={C.x - 2} cy={C.y - 2} r="2.4" fill="#fff" opacity=".8" />
        </g>

        {/* cristal */}
        <circle cx={C.x} cy={C.y} r="78" fill={u('glass')} />
        <path className="real-glint" d={`M${C.x - 58} ${C.y - 30} A66 66 0 0 1 ${C.x + 20} ${C.y - 64} A72 72 0 0 0 ${C.x - 52} ${C.y - 18}Z`} fill="#fff" opacity=".75" filter={u('soft')} />
        <ellipse cx={C.x + 44} cy={C.y + 46} rx="16" ry="5" transform={`rotate(-42 ${C.x + 44} ${C.y + 46})`} fill="#fff" opacity=".28" filter={u('soft')} />
      </svg>
    </DecorSlot>
  )
}
