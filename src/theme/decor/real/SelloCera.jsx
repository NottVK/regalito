import { useSvgId } from './shared.jsx'

const TONES = {
  red: ['#ff7a83', '#e2394a', '#b5172b', '#7d0b18', '#4f050f'],
  gold: ['#fff1bd', '#ecc35f', '#c18b2a', '#7f5514', '#4d320a'],
  pink: ['#ffd3e1', '#f58cb0', '#d95687', '#9e2a58', '#621434'],
}

// Contorno de cera derramada: círculo irregular determinista.
function blob(cx, cy, r) {
  const n = 22
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const k = 1 + 0.07 * Math.sin(a * 5 + 0.7) + 0.045 * Math.sin(a * 9 + 2.1) + 0.03 * Math.cos(a * 13)
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]
  })
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  let d = `M${mid(pts[n - 1], pts[0]).map((v) => v.toFixed(1)).join(' ')}`
  pts.forEach((p, i) => {
    const m = mid(p, pts[(i + 1) % n])
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`
  })
  return `${d}Z`
}

// Sello de cera como <g> (para incrustarlo dentro de otro SVG, p. ej. el mapa).
export function WaxSeal({ cx = 50, cy = 50, r = 40, label = '♥', tone = 'red', id }) {
  const [hi, light, base, dark, deep] = TONES[tone] || TONES.red
  const shape = blob(cx, cy, r)
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-w`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={light} />
          <stop offset=".4" stopColor={base} />
          <stop offset=".82" stopColor={dark} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={deep} stopOpacity=".9" />
          <stop offset=".5" stopColor={dark} stopOpacity=".2" />
          <stop offset="1" stopColor={hi} stopOpacity=".85" />
        </linearGradient>
        <radialGradient id={`${id}-in`} cx="55%" cy="60%" r="70%">
          <stop offset="0" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <filter id={`${id}-f`} x="-30%" y="-30%" width="160%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={r * 0.09} result="b" />
          <feSpecularLighting in="b" surfaceScale={r * 0.12} specularConstant=".85" specularExponent="18" lightingColor="#fff" result="s">
            <fePointLight x={cx - r * 1.4} y={cy - r * 1.8} z={r * 3} />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0" result="lit" />
          <feDropShadow in="lit" dx="0" dy={r * 0.08} stdDeviation={r * 0.07} floodColor="#3a0608" floodOpacity=".45" />
        </filter>
      </defs>
      <g filter={`url(#${id}-f)`}>
        <path d={shape} fill={`url(#${id}-w)`} />
        <circle cx={cx} cy={cy} r={r * 0.66} fill={`url(#${id}-in)`} />
        <circle cx={cx} cy={cy} r={r * 0.66} fill="none" stroke={`url(#${id}-ring)`} strokeWidth={r * 0.1} />
        <circle cx={cx} cy={cy} r={r * 0.53} fill="none" stroke={deep} strokeOpacity=".45" strokeWidth={r * 0.025} strokeDasharray={`${r * 0.04} ${r * 0.06}`} />
        <text x={cx + r * 0.04} y={cy + r * 0.05} textAnchor="middle" dominantBaseline="central" fontFamily="Courgette, Georgia, serif" fontSize={r * 0.66} fill={deep} fillOpacity=".75">{label}</text>
        <text x={cx - r * 0.02} y={cy - r * 0.02} textAnchor="middle" dominantBaseline="central" fontFamily="Courgette, Georgia, serif" fontSize={r * 0.66} fill={hi} fillOpacity=".92">{label}</text>
        <ellipse cx={cx - r * 0.42} cy={cy - r * 0.5} rx={r * 0.2} ry={r * 0.09} transform={`rotate(-35 ${cx - r * 0.42} ${cy - r * 0.5})`} fill="#fff" opacity=".55" />
      </g>
    </g>
  )
}

// Sello de cera independiente (número de parada, firma de carta...).
export default function SelloCera({ label = '♥', tone = 'red', className = '', style, size }) {
  const id = useSvgId('seal')
  return (
    <svg className={className} style={{ width: size, height: size, overflow: 'visible', ...style }} viewBox="0 0 100 100" aria-hidden="true" data-decor="SelloCera">
      <WaxSeal id={id} label={label} tone={tone} />
    </svg>
  )
}
