import { useId } from 'react'
import './booth.css'

/*
 * Cortina de terciopelo de la cabina. Está QUIETA: no se abre ni ondea.
 * Solo se ilumina desde adentro con cada flash y deja escapar rayos bajo el dobladillo.
 * Lienzo 162 × 366 (= abertura de BoothScene). Dobladillo al ~85 % de la altura.
 * flash: número de disparo (0 = apagado); cada cambio reinicia el destello.
 * closed: la cortina baja hasta el piso y cuelga un letrero (sign / note) del cortinero.
 */
const W = 162
const P = 18 // ancho de cada pliegue
const HEM = 309 // dobladillo (valles); las crestas bajan un poco más
const N = W / P

let top = 'M0 11'
for (let i = 0; i < N; i++) top += `Q${i * P + 4.5} 11.6 ${i * P + 9} 8.6Q${i * P + 13.5} 11.6 ${(i + 1) * P} 11`
let hem = ''
for (let i = N - 1; i >= 0; i--) {
  const x = i * P
  hem += `C${x + 14} ${HEM + 0.6} ${x + 13.2} ${HEM + 5.4} ${x + 9} ${HEM + 5.4}C${x + 4.8} ${HEM + 5.4} ${x + 4} ${HEM + 0.6} ${x} ${HEM}`
}
const FABRIC = `${top}L${W} ${HEM}${hem}Z`
const HEM_LINE = `M${W} ${HEM}${hem}`

const RAYS = [
  [6, 34, -18, 26], [38, 62, 24, 66], [70, 94, 62, 104], [102, 126, 100, 144], [132, 158, 140, 182],
]

export default function BoothCurtain({ flash = 0, closed = false, sign = 'Cerrado', note = '', className = '', style }) {
  const uid = useId().replace(/:/g, '')
  const id = (n) => `${uid}-${n}`
  const url = (n) => `url(#${id(n)})`
  const fl = flash ? (flash % 2 ? 'a' : 'b') : 'off'

  return (
    <svg className={`bth-curtain ${className}`} style={style} viewBox={`0 0 ${W} 366`} preserveAspectRatio="none"
      aria-hidden="true" focusable="false" data-decor="BoothCurtain" data-flash={fl} data-closed={closed}>
      <defs>
        <linearGradient id={id('folds')} x1="0" x2={P} y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">
          <stop offset="0" stopColor="#8a3352" />
          <stop offset=".17" stopColor="#b24e6b" />
          <stop offset=".37" stopColor="#da8095" />
          <stop offset=".5" stopColor="#efa6b4" />
          <stop offset=".6" stopColor="#de8799" />
          <stop offset=".82" stopColor="#ad4867" />
          <stop offset="1" stopColor="#8a3352" />
        </linearGradient>
        <linearGradient id={id('vary')} x1="0" x2="47" y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
          <stop offset="0" stopColor="#4b1027" stopOpacity=".22" />
          <stop offset="1" stopColor="#4b1027" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('vshade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3e0d22" stopOpacity=".5" />
          <stop offset=".1" stopColor="#3e0d22" stopOpacity=".08" />
          <stop offset=".55" stopColor="#3e0d22" stopOpacity="0" />
          <stop offset=".93" stopColor="#3e0d22" stopOpacity=".16" />
          <stop offset="1" stopColor="#3e0d22" stopOpacity=".3" />
        </linearGradient>
        <radialGradient id={id('sheen')} cx=".3" cy=".28" r=".7">
          <stop offset="0" stopColor="#fff2f0" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff2f0" stopOpacity="0" />
        </radialGradient>
        <pattern id={id('nap')} width="2.4" height="40" patternUnits="userSpaceOnUse">
          <rect width=".7" height="40" fill="#fff" opacity=".05" />
        </pattern>
        <linearGradient id={id('trim')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c8" /><stop offset=".5" stopColor="#e2b45a" /><stop offset="1" stopColor="#9a6c22" />
        </linearGradient>
        <radialGradient id={id('pom')} cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#fffaf0" /><stop offset=".55" stopColor="#f6dcae" /><stop offset="1" stopColor="#c99a5a" />
        </radialGradient>
        <linearGradient id={id('lit')} x1="0" x2={P} y1="0" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">
          <stop offset="0" stopColor="#d9707f" />
          <stop offset=".5" stopColor="#ffd9c2" />
          <stop offset="1" stopColor="#d9707f" />
        </linearGradient>
        <radialGradient id={id('hot')} cx=".5" cy=".58" r=".55">
          <stop offset="0" stopColor="#fff6ea" stopOpacity=".8" />
          <stop offset=".45" stopColor="#ffe3bd" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffd6a6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('below')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24070f" stopOpacity=".7" />
          <stop offset="1" stopColor="#24070f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('ray')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff1d6" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('rayFade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id('rayMask')} maskUnits="userSpaceOnUse" x="-20" y={HEM} width={W + 40} height={366 - HEM}>
          <rect x="-20" y={HEM} width={W + 40} height={366 - HEM} fill={url('rayFade')} />
        </mask>
        <radialGradient id={id('floorGlow')} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff1d2" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('clip')}><path d={FABRIC} /></clipPath>
      </defs>

      {/* sombra que el dobladillo proyecta sobre los tobillos */}
      <rect className="bth-curtain-below" x="0" y={HEM - 2} width={W} height="30" fill={url('below')} />

      {/* rayos de luz que escapan bajo la cortina (flash) */}
      <g className="bth-curtain-rays">
        <g mask={url('rayMask')}>
          {RAYS.map(([a, b, c, d], i) => <path key={i} d={`M${a} ${HEM}H${b}L${d} 366H${c}Z`} fill={url('ray')} />)}
        </g>
        <ellipse cx={W / 2} cy="360" rx="86" ry="12" fill={url('floorGlow')} />
      </g>

      {/* tela */}
      <g className="bth-curtain-cloth">
      <path d={FABRIC} fill={url('folds')} />
      <g clipPath={url('clip')}>
        <rect width={W} height="366" fill={url('vary')} />
        <rect width={W} height="366" fill={url('nap')} />
        <rect width={W} height="366" fill={url('vshade')} />
        <rect width={W} height="366" fill={url('sheen')} />
        {/* frunces bajo cada anilla */}
        {Array.from({ length: N }, (_, i) => (
          <path key={i} d={`M${i * P + 6} 9Q${i * P + 9} 30 ${i * P + 8.2} 46M${i * P + 12} 9Q${i * P + 10} 26 ${i * P + 10.4} 38`}
            fill="none" stroke="#5b1630" strokeOpacity=".22" strokeWidth="1.1" />
        ))}
        {/* luz que atraviesa la tela */}
        <g className="bth-curtain-lit">
          <rect width={W} height="366" fill={url('lit')} />
          <ellipse cx={W / 2} cy="190" rx="96" ry="170" fill={url('hot')} />
        </g>
      </g>

      {/* ribete dorado y pompones */}
      <path d={HEM_LINE} transform="translate(0 -5.5)" fill="none" stroke={url('trim')} strokeWidth="2.4" />
      <path d={HEM_LINE} transform="translate(0 -6.3)" fill="none" stroke="#fff6dc" strokeWidth=".5" opacity=".8" />
      {Array.from({ length: N * 2 + 1 }, (_, k) => {
        const x = k * (P / 2)
        const crest = k % 2 === 1
        const y = crest ? HEM + 5.4 : HEM
        if (x <= 0 || x >= W || !crest) return null
        return (
          <g key={k}>
            <path d={`M${x} ${y - 1}V${y + 2.4}`} stroke="#c99a5a" strokeWidth=".6" />
            <circle cx={x} cy={y + 4.2} r={crest ? 2.5 : 2.1} fill={url('pom')} />
          </g>
        )
      })}
      </g>

      {/* letrero de "cerrado" colgando del cortinero */}
      {closed && (
        <g className="bth-closed-sign">
          <defs>
            <linearGradient id={id('plaque')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffaf1" /><stop offset="1" stopColor="#f6e2cf" />
            </linearGradient>
            <linearGradient id={id('frame')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f0c3c9" /><stop offset=".5" stopColor="#d48f9c" /><stop offset="1" stopColor="#a35c6e" />
            </linearGradient>
          </defs>
          <path d="M50 4L40 126M112 4L122 126" stroke="#c99a5a" strokeWidth="1.1" />
          <path d="M50 4L40 126M112 4L122 126" stroke="#fff3cf" strokeWidth=".35" opacity=".7" />
          <circle cx="50" cy="4" r="2.4" fill={url('trim')} /><circle cx="112" cy="4" r="2.4" fill={url('trim')} />
          <rect x="17" y="124" width="128" height="70" rx="10" fill="#5a1f3a" opacity=".28" transform="translate(1.5 4)" />
          <rect x="17" y="122" width="128" height="70" rx="10" fill={url('frame')} />
          <rect x="22" y="127" width="118" height="60" rx="7" fill={url('plaque')} />
          <rect x="25" y="130" width="112" height="54" rx="5" fill="none" stroke="#e1b45c" strokeWidth=".9" strokeDasharray="1 2.4" />
          <circle cx="40" cy="126" r="2.2" fill={url('trim')} /><circle cx="122" cy="126" r="2.2" fill={url('trim')} />
          <text x="81" y="163" textAnchor="middle" fontSize="27" fill="#7a2f52">{sign}</text>
          <path d="M127 140l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="#e1b45c" />
          <path d="M33 138l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="#e1b45c" />
          {note && <text className="bth-closed-note" x="81" y="178" textAnchor="middle" fontSize="9.6" fill="#a4587a">{note}</text>}
        </g>
      )}
    </svg>
  )
}
