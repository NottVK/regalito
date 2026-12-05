import { useId } from 'react'
import './booth.css'

/*
 * Escena ilustrada de la cabina de fotos (lienzo 360 × 640, se escala por CSS).
 * Capas, de atrás hacia adelante:
 *   1. SVG estático: pared, guirnalda, cartel, madera, panel, interior, zócalo y piso.
 *   2. .bth-opening: lo que pasa dentro (piernas + cortina) — viene como children.
 *   3. Luz del flash que se derrama sobre el piso + viñeta.
 *   4. SVG frontal (animado, sin filtros): marco, cortinero, lamparita, globos, bolso, perrito, polvo.
 *   5. .bth-side: controles del panel izquierdo (botón, ranura, tira) — viene como `side`.
 *   6. `bag`: el bolso azul interactivo (BoothBag) que reemplaza al bolso dibujado.
 *
 * lamp: 'off' | 'on' | 'blink' | 'green'   ·   flash: número de disparo (0 = sin flash)
 * closed: cabina cerrada (bombillas apagadas)
 */

// ---------- geometría precalculada ----------
const VP = { x: 180, y: 250 } // punto de fuga del piso
const FLOOR_ROWS = [560, 571, 585, 603, 626, 656]
const FLOOR_COLS = Array.from({ length: 19 }, (_, i) => VP.x + (i - 9) * 46) // x en y = 640
const atY = (xb, y) => VP.x + (xb - VP.x) * (y - VP.y) / (640 - VP.y)
const floorTiles = []
for (let r = 0; r < FLOOR_ROWS.length - 1; r++) {
  for (let c = 0; c < FLOOR_COLS.length - 1; c++) {
    if ((r + c) % 2) continue
    const [y0, y1] = [FLOOR_ROWS[r], FLOOR_ROWS[r + 1]]
    const [a, b] = [FLOOR_COLS[c], FLOOR_COLS[c + 1]]
    floorTiles.push(`M${atY(a, y0).toFixed(1)} ${y0}L${atY(b, y0).toFixed(1)} ${y0}L${atY(b, y1).toFixed(1)} ${y1}L${atY(a, y1).toFixed(1)} ${y1}Z`)
  }
}

const bez = (p, t) => {
  const u = 1 - t
  return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k])
}
// Contorno del cartel (arco tipo marquesina).
const SIGN = 'M58 140V90C58 74 68 66 86 64C112 62 134 56 152 46C168 37 192 37 208 46C226 56 248 62 274 64C292 66 302 74 302 90V140C302 146 298 150 292 150H68C62 150 58 146 58 140Z'
const SIGN_SEGS = [
  [[58, 90], [58, 74], [68, 66], [86, 64]],
  [[86, 64], [112, 62], [134, 56], [152, 46]],
  [[152, 46], [168, 37], [192, 37], [208, 46]],
  [[208, 46], [226, 56], [248, 62], [274, 64]],
  [[274, 64], [292, 66], [302, 74], [302, 90]],
]
const scaleAt = (x, y, s, cx = 180, cy = 98) => [cx + (x - cx) * s, cy + (y - cy) * s]
const BULBS = [
  [58, 136], [58, 113], ...[[0, .55], [1, .3], [1, .78], [2, .25], [2, .75], [3, .22], [3, .7], [4, .45]].map(([s, t]) => bez(SIGN_SEGS[s], t)),
  [302, 113], [302, 136],
].map(([x, y]) => scaleAt(x, y, 0.94))

// Guirnalda de banderines (curva cuadrática).
const GQ = [[-6, 8], [180, 50], [366, 8]]
const qAt = (t) => [0, 1].map((k) => (1 - t) ** 2 * GQ[0][k] + 2 * (1 - t) * t * GQ[1][k] + t * t * GQ[2][k])
const PENNANTS = Array.from({ length: 15 }, (_, i) => {
  const t = (i + 0.5) / 15
  const [x, y] = qAt(t)
  const [x2, y2] = qAt(t + 0.01)
  const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI
  return { x, y, ang, c: ['#f4a9b8', '#fbe9d4', '#e9c46f', '#a9dcd1', '#e78ea2'][i % 5], dot: i % 2 === 0 }
})

const DUST = [
  [62, 120, 1.3, 0], [88, 210, 1, -3], [110, 300, 1.6, -6], [140, 380, 1.1, -2], [76, 330, 0.9, -8],
  [124, 160, 1.2, -5], [166, 450, 1.4, -1], [52, 250, 1, -7], [100, 440, 1.2, -4], [150, 250, 0.8, -9],
]

export default function BoothScene({ title = '', children, side, bag, closed = false, lamp = 'off', flash = 0, phase = 'idle', className = '', style }) {
  const uid = useId().replace(/:/g, '')
  const id = (n) => `${uid}-${n}`
  const url = (n) => `url(#${id(n)})`
  const [line1, ...rest] = String(title).split(' ')
  const line2 = rest.join(' ')
  const fl = flash ? (flash % 2 ? 'a' : 'b') : 'off'

  return (
    <div className={`bth ${className}`} style={style} data-decor="BoothScene" data-lamp={lamp} data-flash={fl} data-phase={phase} data-closed={closed}>
      {/* ---------- 1. Fondo estático ---------- */}
      <svg className="bth-layer" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={id('stripes')} width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#faf0e4" />
            <rect x="20" width="20" height="40" fill="#f3d5d4" />
            <rect x="19.4" width="1.2" height="40" fill="#ecc3c6" />
            <rect x="39.4" width="1.2" height="40" fill="#f6e3dc" />
            <circle cx="10" cy="20" r="1.1" fill="#efcfcf" />
          </pattern>
          <linearGradient id={id('wallShade')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b06a7c" stopOpacity=".16" />
            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#9c5a6c" stopOpacity=".14" />
          </linearGradient>
          <linearGradient id={id('beam')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fffaf0" stopOpacity=".55" />
            <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id('floorBase')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c58fa2" />
            <stop offset="1" stopColor="#d9a7b5" />
          </linearGradient>
          <linearGradient id={id('floorGloss')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6d3a4f" stopOpacity=".28" />
            <stop offset=".3" stopColor="#fff" stopOpacity=".05" />
            <stop offset="1" stopColor="#fff" stopOpacity=".18" />
          </linearGradient>
          <linearGradient id={id('wood')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c98692" />
            <stop offset=".05" stopColor="#efc0c4" />
            <stop offset=".4" stopColor="#e7aeb5" />
            <stop offset=".75" stopColor="#e3a7af" />
            <stop offset=".95" stopColor="#d18e99" />
            <stop offset="1" stopColor="#b47280" />
          </linearGradient>
          <linearGradient id={id('woodV')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbe3e2" />
            <stop offset=".5" stopColor="#e4a8b0" />
            <stop offset="1" stopColor="#c27e8b" />
          </linearGradient>
          <linearGradient id={id('woodDark')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d696a1" />
            <stop offset="1" stopColor="#a86575" />
          </linearGradient>
          <pattern id={id('grain')} width="90" height="56" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#9b5566" strokeLinecap="round" opacity=".13">
              <path d="M0 9C20 6 34 13 52 10S80 6 90 9" strokeWidth=".8" />
              <path d="M0 23C14 25 30 19 47 22S74 27 90 23" strokeWidth=".6" />
              <path d="M0 37C22 34 30 41 44 40C55 39 60 33 68 34S84 39 90 37" strokeWidth=".9" />
              <path d="M58 36c4-3 9-3 11 0s-3 5-7 4" strokeWidth=".7" />
              <path d="M0 50C18 52 40 47 60 50S82 52 90 50" strokeWidth=".6" />
            </g>
          </pattern>
          <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0c2" />
            <stop offset=".3" stopColor="#e7bf62" />
            <stop offset=".55" stopColor="#fbe6a6" />
            <stop offset=".8" stopColor="#c9963c" />
            <stop offset="1" stopColor="#8f6420" />
          </linearGradient>
          <radialGradient id={id('cream')} cx=".5" cy=".3" r=".8">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset=".7" stopColor="#fbead6" />
            <stop offset="1" stopColor="#f1d4c2" />
          </radialGradient>
          <linearGradient id={id('plum')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9a4d72" />
            <stop offset="1" stopColor="#6d2f4e" />
          </linearGradient>
          <clipPath id={id('signIn')}><path d={SIGN} transform="translate(180 98) scale(.88 .85) translate(-180 -98)" /></clipPath>
          <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
          <linearGradient id={id('inside')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a2534" />
            <stop offset=".75" stopColor="#6e3c4d" />
            <stop offset="1" stopColor="#7d4757" />
          </linearGradient>
          <linearGradient id={id('insideSides')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2a1019" stopOpacity=".55" />
            <stop offset=".16" stopColor="#2a1019" stopOpacity="0" />
            <stop offset=".84" stopColor="#2a1019" stopOpacity="0" />
            <stop offset="1" stopColor="#2a1019" stopOpacity=".6" />
          </linearGradient>
          <radialGradient id={id('pool')} cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#ffd9a8" stopOpacity=".42" />
            <stop offset="1" stopColor="#ffd9a8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id('contact')} cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#5e2b40" stopOpacity=".42" />
            <stop offset=".7" stopColor="#5e2b40" stopOpacity=".12" />
            <stop offset="1" stopColor="#5e2b40" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('reflect')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2c3ca" stopOpacity=".55" />
            <stop offset="1" stopColor="#f2c3ca" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id('stool')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a4a3a" />
            <stop offset=".5" stopColor="#b07a5c" />
            <stop offset="1" stopColor="#6a3f31" />
          </linearGradient>
        </defs>

        {/* Pared rayada con luz de ventana */}
        <rect width="360" height="560" fill={url('stripes')} />
        <rect width="360" height="560" fill={url('wallShade')} />
        <path d="M-20 0H96L262 560H120Z" fill={url('beam')} opacity=".5" />

        {/* Guirnalda */}
        <path d={`M${GQ[0]}Q${GQ[1]} ${GQ[2]}`} fill="none" stroke="#b9848f" strokeWidth="1.2" />
        {PENNANTS.map((p, i) => (
          <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.ang.toFixed(1)})`}>
            <path d="M-7 0H7L0.6 15Q0 16-.6 15Z" fill={p.c} stroke="#c58e99" strokeWidth=".6" />
            <path d="M-7 0H7L5.6 3H-5.6Z" fill="#000" opacity=".07" />
            {p.dot && <circle cy="6" r="1.6" fill="#fff" opacity=".75" />}
          </g>
        ))}

        {/* Zócalo y piso a cuadros en perspectiva */}
        <rect y="546" width="360" height="15" fill="#fbeee2" />
        <rect y="546" width="360" height="2" fill="#fff8f0" />
        <rect y="559" width="360" height="2" fill="#c99aa4" />
        <rect y="561" width="360" height="79" fill={url('floorBase')} />
        <path d={floorTiles.join('')} fill="#f0cfd6" />
        <rect y="561" width="360" height="79" fill={url('floorGloss')} />

        {/* Sombra de contacto y reflejo de la cabina */}
        <ellipse cx="180" cy="598" rx="178" ry="12" fill={url('contact')} />
        <rect x="20" y="597" width="320" height="40" fill={url('reflect')} />
        <g opacity=".22"><rect x="156" y="597" width="170" height="26" fill="#7c4a59" /><rect x="40" y="597" width="108" height="20" fill="#e8b6bd" /></g>

        {/* Cartel: sombra, madera, filete dorado y panel crema con relieve */}
        <path d={SIGN} transform="translate(0 5)" fill="#7a3d55" opacity=".3" filter={url('soft')} />
        <rect x="86" y="140" width="10" height="14" rx="2" fill={url('woodDark')} />
        <rect x="264" y="140" width="10" height="14" rx="2" fill={url('woodDark')} />
        <path d={SIGN} fill={url('wood')} stroke="#a7697a" strokeWidth="1.4" />
        <path d={SIGN} fill={url('grain')} />
        <path d={SIGN} transform="translate(180 98) scale(.94) translate(-180 -98)" fill="none" stroke={url('gold')} strokeWidth="3.6" />
        <path d={SIGN} transform="translate(180 98) scale(.94) translate(-180 -98)" fill="none" stroke="#fff6da" strokeWidth=".7" opacity=".8" strokeDasharray="1 3" />
        <path d={SIGN} transform="translate(180 98) scale(.88 .85) translate(-180 -98)" fill={url('cream')} />
        <path d={SIGN} transform="translate(180 98) scale(.88 .85) translate(-180 -98)" fill="none" stroke="#8a4a62" strokeOpacity=".22" strokeWidth="5" clipPath={url('signIn')} />
        <path d={SIGN} transform="translate(180 98) scale(.88 .85) translate(-180 -98)" fill="none" stroke="#c89d62" strokeWidth=".9" />
        <g className="bth-sign-text" textAnchor="middle">
          <text x="180.8" y={line2 ? 103.6 : 113.6} fontSize={line2 ? 37 : 30} fill="#fff" opacity=".9">{line1}</text>
          <text x="181" y={line2 ? 104.4 : 114.4} fontSize={line2 ? 37 : 30} fill="#5a2340" opacity=".25">{line1}</text>
          <text x="180" y={line2 ? 102 : 112} fontSize={line2 ? 37 : 30} fill={url('plum')}>{line1}</text>
          {line2 && <>
            <text x="180.6" y="130.8" fontSize="17.5" fill="#fff" opacity=".85">{line2}</text>
            <text x="180" y="130" fontSize="17.5" fill="#b0627e">{line2}</text>
          </>}
        </g>
        {line2 && <g fill={url('gold')} stroke="#a77a2c" strokeWidth=".4">
          <path d="M117 124l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" />
          <path d="M243 124l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" />
        </g>}
        <path d="M150 110q30 6 60 0" fill="none" stroke="#e1b45c" strokeWidth="1" strokeLinecap="round" opacity={line2 ? 0 : 0.7} />

        {/* Cuerpo de madera */}
        <rect x="24" y="170" width="312" height="400" fill={url('wood')} />
        <rect x="24" y="170" width="312" height="400" fill={url('grain')} />
        <rect x="24" y="170" width="5" height="400" fill="#fff" opacity=".28" />
        <rect x="331" y="170" width="5" height="400" fill="#7c3f52" opacity=".18" />
        {/* banda superior + placa con camarita */}
        <rect x="30" y="174" width="300" height="20" rx="2" fill="#e6aab2" />
        <rect x="30" y="174" width="300" height="1.4" fill="#a8667a" opacity=".35" />
        <rect x="30" y="192.6" width="300" height="1.4" fill="#fff" opacity=".5" />
        <g transform="translate(93 184)">
          <rect x="-20" y="-7" width="40" height="14" rx="4" fill={url('gold')} stroke="#9b6e25" strokeWidth=".6" />
          <rect x="-17.5" y="-4.8" width="35" height="9.6" rx="3" fill="#7a3d58" />
          <g fill="none" stroke="#f6dc9a" strokeWidth="1" strokeLinejoin="round"><rect x="-6" y="-2.6" width="12" height="6.4" rx="1.4" /><path d="M-2.6-2.6l1-1.6h3.2l1 1.6" /></g>
          <circle cy=".6" r="1.8" fill="none" stroke="#f6dc9a" strokeWidth="1" />
          <circle cx="-11.5" cy="0" r="1.2" fill="#f6dc9a" /><circle cx="11.5" cy="0" r="1.2" fill="#f6dc9a" />
        </g>

        {/* Cornisa con dentículos */}
        <rect x="18" y="164" width="324" height="8" rx="3" fill={url('woodV')} />
        <rect x="18" y="165" width="324" height="1.2" fill="#fff" opacity=".7" />
        <path d="M16 155H344L338 165H22Z" fill="#d1919c" />
        <path d="M16 155H344L342 158H18Z" fill="#9c5a6c" opacity=".35" />
        <g fill="#efc4c8">{Array.from({ length: 27 }, (_, i) => <rect key={i} x={24 + i * 12} y="158.5" width="6" height="5" rx=".8" />)}</g>
        <rect x="12" y="147" width="336" height="9" rx="3" fill={url('woodV')} stroke="#ad6d7d" strokeWidth=".8" />
        <rect x="14" y="148.4" width="332" height="1.4" rx=".7" fill="#fff" opacity=".8" />

        {/* Panel izquierdo (máquina) */}
        <path d="M36 568V228Q36 196 68 196H118Q150 196 150 228V568Z" fill="#c9858f" />
        <path d="M38 568V229Q38 198 69 198H117Q148 198 148 229V568Z" fill={url('woodV')} />
        <path d="M43 568V230Q43 203 70 203H116Q143 203 143 230V568Z" fill="#d79aa3" />
        <path d="M45 568V231Q45 205 71 205H115Q141 205 141 231V568Z" fill={url('wood')} />
        <path d="M45 568V231Q45 205 71 205H115Q141 205 141 231V568Z" fill={url('grain')} />
        <path d="M45 568V231Q45 205 71 205H115Q141 205 141 231" fill="none" stroke="#9a5466" strokeOpacity=".3" strokeWidth="2" />
        {/* tornillos */}
        {[[52, 214], [134, 214], [52, 558], [134, 558]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><circle r="2.3" fill={url('gold')} stroke="#94692a" strokeWidth=".4" /><path d="M-1.4-.6 1.4.6" stroke="#8a5f22" strokeWidth=".6" /></g>
        ))}
        {/* tarjeta de instrucciones (pictogramas, sin texto) */}
        <g transform="translate(93 540) scale(.8)">
          <rect x="-34" y="-17" width="68" height="34" rx="4" fill="#7a3f5a" opacity=".18" transform="translate(1 2)" />
          <rect x="-34" y="-17" width="68" height="34" rx="4" fill="#fdf5ea" stroke="#d6a6ae" strokeWidth=".8" />
          <rect x="-12" y="-21" width="24" height="7" rx="1" fill="#f3c9cf" opacity=".85" transform="rotate(-4)" />
          <g fill="none" stroke="#b06a83" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="-22" cy="0" r="5.5" fill="#f7d2da" /><path d="M-23.6-2.6l3.8 2.6-3.8 2.6z" fill="#b06a83" />
            <path d="M-13 0h4m-1.6-2 1.6 2-1.6 2" />
            <rect x="-5" y="-6" width="12" height="9" rx="2" /><circle cx="1" cy="-1.5" r="2.3" />
            <path d="M10 0h4m-1.6-2 1.6 2-1.6 2" />
            <rect x="18" y="-11" width="7" height="22" rx="1" fill="#fbe1e6" /><path d="M19.5-7.5h4M19.5-2.5h4M19.5 2.5h4M19.5 7.5h4" strokeWidth="1.6" stroke="#e7a7b7" />
          </g>
        </g>

        {/* Interior de la cabina (solo se ve bajo la cortina) */}
        <rect x="160" y="200" width="162" height="366" fill={url('inside')} />
        <rect x="160" y="520" width="162" height="28" fill="#8a5566" />
        <g fill="none" stroke="#a86f7f" strokeWidth=".8" opacity=".7">
          <rect x="166" y="524" width="44" height="20" rx="1.5" /><rect x="219" y="524" width="44" height="20" rx="1.5" /><rect x="272" y="524" width="44" height="20" rx="1.5" />
        </g>
        <rect x="160" y="519" width="162" height="2" fill="#c08b98" opacity=".7" />
        <path d="M160 548H322V566H160Z" fill="#a26b7c" />
        <path d="M160 548H322" stroke="#5a2c3d" strokeWidth="1.4" />
        <g stroke="#8c5868" strokeWidth=".7">{[178, 205, 232, 259, 286, 313].map((x) => <path key={x} d={`M${x} 548L${x + (x - 241) * 0.25} 566`} />)}</g>
        <ellipse cx="241" cy="556" rx="70" ry="12" fill={url('pool')} />
        {/* banquito */}
        <g>
          <path d="M231 505L226 557M251 505L256 557" stroke={url('stool')} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M241 505V550" stroke="#5f362b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M228.4 536Q241 540 253.6 536" fill="none" stroke="#a46f52" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="226" cy="557.5" rx="3" ry="1" fill="#3b1c26" opacity=".5" /><ellipse cx="256" cy="557.5" rx="3" ry="1" fill="#3b1c26" opacity=".5" />
        </g>
        <rect x="160" y="200" width="162" height="366" fill={url('insideSides')} />

        {/* Zócalo de la cabina */}
        <rect x="14" y="566" width="332" height="7" rx="2" fill={url('woodV')} />
        <rect x="16" y="567" width="328" height="1.2" fill="#fff" opacity=".75" />
        <rect x="18" y="573" width="324" height="20" fill={url('woodDark')} />
        <rect x="18" y="573" width="324" height="20" fill={url('grain')} />
        <rect x="18" y="580.5" width="324" height="1.6" fill={url('gold')} opacity=".85" />
        <rect x="16" y="593" width="328" height="5" rx="1.5" fill="#9b5b6c" />
      </svg>

      {/* Brillo del cartel: bombillitos y destello dorado (capa aparte, sin filtros) */}
      <svg className="bth-layer bth-signfx" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={id('bulb')}><stop offset="0" stopColor="#fffbe8" /><stop offset=".45" stopColor="#ffe6a6" stopOpacity=".75" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
          <linearGradient id={id('gleam')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff8dc" stopOpacity=".8" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <clipPath id={id('signRing')}><path d={SIGN} transform="translate(180 98) scale(.965) translate(-180 -98)" /></clipPath>
        </defs>
        <g clipPath={url('signRing')}>
          <g transform="skewX(-22)"><rect className="bth-gleam" x="-60" y="20" width="36" height="150" fill={url('gleam')} /></g>
        </g>
        {BULBS.map(([x, y], i) => (
          <g key={i} className="bth-bulb" style={{ '--i': i }} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <circle r="5.4" fill={url('bulb')} className="bth-bulb-glow" />
            <circle r="2.3" fill="#fff6d6" stroke="#c99a48" strokeWidth=".6" />
          </g>
        ))}
      </svg>

      {/* ---------- 2. Interior: piernas + cortina ---------- */}
      <div className="bth-opening">{children}</div>

      {/* ---------- 3. Luz del flash ---------- */}
      <div className="bth-spill" aria-hidden="true" />

      {/* ---------- 4. Frente animado ---------- */}
      <svg className="bth-layer bth-front" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={id('fwood')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c6ca" /><stop offset=".5" stopColor="#e1a3ac" /><stop offset="1" stopColor="#c48390" />
          </linearGradient>
          <linearGradient id={id('brass')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3c9" /><stop offset=".45" stopColor="#e3b55a" /><stop offset="1" stopColor="#8c6220" />
          </linearGradient>
          <radialGradient id={id('brassBall')} cx=".35" cy=".3" r=".7">
            <stop offset="0" stopColor="#fff7d8" /><stop offset=".5" stopColor="#e0b157" /><stop offset="1" stopColor="#8a5f1f" />
          </radialGradient>
          <radialGradient id={id('glassOff')} cx=".38" cy=".32" r=".75">
            <stop offset="0" stopColor="#fdf6f2" /><stop offset=".6" stopColor="#e7cdd2" /><stop offset="1" stopColor="#b9939c" />
          </radialGradient>
          <radialGradient id={id('glassOn')} cx=".4" cy=".35" r=".7">
            <stop offset="0" stopColor="#fffef4" /><stop offset=".45" stopColor="#ffe29a" /><stop offset="1" stopColor="#f2a64c" />
          </radialGradient>
          <radialGradient id={id('glassGreen')} cx=".4" cy=".35" r=".7">
            <stop offset="0" stopColor="#f4fff6" /><stop offset=".45" stopColor="#9ef0be" /><stop offset="1" stopColor="#3fb57a" />
          </radialGradient>
          <radialGradient id={id('haloOn')}><stop offset="0" stopColor="#ffe4a8" stopOpacity=".85" /><stop offset="1" stopColor="#ffd890" stopOpacity="0" /></radialGradient>
          <radialGradient id={id('haloGreen')}><stop offset="0" stopColor="#a6f5c6" stopOpacity=".8" /><stop offset="1" stopColor="#7ce3a8" stopOpacity="0" /></radialGradient>
          <radialGradient id={id('shadow')}><stop offset="0" stopColor="#5a2a3e" stopOpacity=".38" /><stop offset="1" stopColor="#5a2a3e" stopOpacity="0" /></radialGradient>
          <linearGradient id={id('mint')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c9efe5" /><stop offset=".55" stopColor="#9fd8ca" /><stop offset="1" stopColor="#6fb3a4" />
          </linearGradient>
          <linearGradient id={id('fur')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c07d52" /><stop offset=".6" stopColor="#a5643f" /><stop offset="1" stopColor="#87502f" />
          </linearGradient>
          <radialGradient id={id('balloon')} cx=".35" cy=".3" r=".75">
            <stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset=".3" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id('dust')}><stop offset="0" stopColor="#fffdf4" /><stop offset="1" stopColor="#fffdf4" stopOpacity="0" /></radialGradient>
        </defs>

        {/* Marco de la abertura con molduras */}
        <path fillRule="evenodd" d="M152 192H330V570H152ZM160 200V566H322V200Z" fill={url('fwood')} />
        <path d="M152 192H330L322 200H160Z" fill="#fbe0e1" />
        <path d="M152 192V570L160 566V200Z" fill="#f4cfd2" />
        <path d="M330 192V570L322 566V200Z" fill="#bf7d8b" />
        <path d="M160 200H322V203H160Z" fill="#3d1a29" opacity=".35" />
        <path d="M156.5 196.5H325.5V568" fill="none" stroke={url('brass')} strokeWidth=".9" opacity=".8" />

        {/* Cortinero con anillas */}
        <rect x="154" y="203.6" width="6" height="7" rx="1.2" fill={url('brass')} />
        <rect x="322" y="203.6" width="6" height="7" rx="1.2" fill={url('brass')} />
        <rect x="150" y="204.8" width="182" height="4.4" rx="2.2" fill={url('brass')} />
        <rect x="152" y="205.4" width="178" height="1" rx=".5" fill="#fffbe6" opacity=".8" />
        <circle cx="148" cy="207" r="4.4" fill={url('brassBall')} />
        <circle cx="334" cy="207" r="4.4" fill={url('brassBall')} />
        {Array.from({ length: 9 }, (_, i) => 169 + i * 18).map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="207" rx="2.9" ry="4" fill="none" stroke={url('brass')} strokeWidth="1.3" />
            <path d={`M${x - 2.6} 205.4a2.9 4 0 0 1 2.6-2.4`} fill="none" stroke="#fff7d8" strokeWidth=".7" />
          </g>
        ))}

        {/* Lamparita de "ocupado" */}
        <g className="bth-lamp" transform="translate(241 185)">
          <circle className="bth-lamp-halo bth-lamp-halo-on" r="19" fill={url('haloOn')} />
          <circle className="bth-lamp-halo bth-lamp-halo-green" r="19" fill={url('haloGreen')} />
          <rect x="-7.5" y="-11.5" width="15" height="4" rx="1.6" fill={url('brass')} />
          <path d="M-5-7.6h10l-1.4 2.4h-7.2z" fill="#a77a2e" />
          <circle r="6.2" fill={url('glassOff')} />
          <circle className="bth-lamp-on" r="6.2" fill={url('glassOn')} />
          <circle className="bth-lamp-green" r="6.2" fill={url('glassGreen')} />
          <g fill="none" stroke="#b8893a" strokeWidth=".7" opacity=".9"><path d="M-6.1-1a6.2 6.2 0 0 0 12.2 0" /><path d="M0-6.2V6.2" /><path d="M-4.4-4.4a6.2 6.2 0 0 0 0 8.8M4.4-4.4a6.2 6.2 0 0 1 0 8.8" /></g>
          <ellipse cx="-2.2" cy="-2.6" rx="1.7" ry="1.1" fill="#fff" opacity=".85" transform="rotate(-30 -2.2 -2.6)" />
          <circle cy="6.8" r="1.3" fill={url('brass')} />
        </g>

        {/* Globos atados a la cornisa */}
        <g className="bth-balloons-l">
          <path d="M20 154C16 140 26 128 24 112M20 154C28 138 40 120 44 100M20 154C17 142 13 136 14 128" fill="none" stroke="#c9a3ab" strokeWidth=".8" />
          {[[24, 96, '#f2a0b4', 0], [44, 84, '#fbe5cf', 1], [14, 112, '#e9c46f', 2]].map(([x, y, c, k]) => (
            <g key={k} transform={`translate(${x} ${y})`}><g className="bth-balloon" style={{ '--k': k }}>
              <path d="M0-15C-9-15-12.5-8-12.5-2.5-12.5 6-5 14 0 15 5 14 12.5 6 12.5-2.5 12.5-8 9-15 0-15Z" fill={c} />
              <path d="M0-15C-9-15-12.5-8-12.5-2.5-12.5 6-5 14 0 15 5 14 12.5 6 12.5-2.5 12.5-8 9-15 0-15Z" fill={url('balloon')} />
              <path d="M0-15C9-15 12.5-8 12.5-2.5 12.5 6 5 14 0 15" fill="none" stroke="#7a3350" strokeOpacity=".15" strokeWidth="3" />
              <path d="M-2 15.5h4l-2 3z" fill={c} />
              <ellipse cx="-5" cy="-8" rx="2.4" ry="4" fill="#fff" opacity=".6" transform="rotate(28 -5 -8)" />
            </g></g>
          ))}
        </g>
        <g className="bth-balloons-r">
          <path d="M340 154C344 140 333 126 336 108M340 154C334 142 318 132 316 120" fill="none" stroke="#c9a3ab" strokeWidth=".8" />
          {[[336, 92, '#e78ea2', 3], [316, 104, '#a9dcd1', 4]].map(([x, y, c, k]) => (
            <g key={k} transform={`translate(${x} ${y})`}><g className="bth-balloon" style={{ '--k': k }}>
              <path d="M0-15C-9-15-12.5-8-12.5-2.5-12.5 6-5 14 0 15 5 14 12.5 6 12.5-2.5 12.5-8 9-15 0-15Z" fill={c} />
              <path d="M0-15C-9-15-12.5-8-12.5-2.5-12.5 6-5 14 0 15 5 14 12.5 6 12.5-2.5 12.5-8 9-15 0-15Z" fill={url('balloon')} />
              <path d="M0-15C9-15 12.5-8 12.5-2.5 12.5 6 5 14 0 15" fill="none" stroke="#7a3350" strokeOpacity=".15" strokeWidth="3" />
              <path d="M-2 15.5h4l-2 3z" fill={c} />
              <ellipse cx="-5" cy="-8" rx="2.4" ry="4" fill="#fff" opacity=".6" transform="rotate(28 -5 -8)" />
            </g></g>
          ))}
        </g>
        {/* moñito en el nudo de los globos */}
        <g transform="translate(20 154)"><path d="M0 0C-4-4-8-3-7 0S-3 3 0 0C4-4 8-3 7 0S3 3 0 0Z" fill="#e8768f" stroke="#b5506a" strokeWidth=".5" /><circle r="1.4" fill="#f59ab0" /></g>
        <g transform="translate(340 154)"><path d="M0 0C-4-4-8-3-7 0S-3 3 0 0C4-4 8-3 7 0S3 3 0 0Z" fill="#e8768f" stroke="#b5506a" strokeWidth=".5" /><circle r="1.4" fill="#f59ab0" /></g>

        {/* Bolso menta con moño (solo si no se usa el bolso interactivo) */}
        {!bag && <g transform="translate(0 2)">
          <ellipse cx="50" cy="625" rx="34" ry="4.5" fill={url('shadow')} />
          <path d="M37 600C36 584 46 578 50 578S64 584 63 600" fill="none" stroke="#5f9f91" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M37 600C36 584 46 578 50 578S64 584 63 600" fill="none" stroke="#c6eee4" strokeWidth="1" strokeLinecap="round" opacity=".7" />
          <path d="M26 601Q27 596 33 596H67Q73 596 74 601L77 619Q77 625 71 625H29Q23 625 23 619Z" fill={url('mint')} stroke="#5f9f91" strokeWidth="1" />
          <path d="M25 600Q50 615 75 600L74.4 598Q50 611 25.6 598Z" fill="#7fbfb1" />
          <path d="M26 601Q27 596 33 596H67Q73 596 74 601Q50 614 26 601Z" fill="#b7e6da" />
          <rect x="46.5" y="605.5" width="7" height="5" rx="1.4" fill={url('brass')} stroke="#94692a" strokeWidth=".4" />
          <path d="M30 616Q50 620 70 616" fill="none" stroke="#5f9f91" strokeWidth=".7" strokeDasharray="1.6 1.6" opacity=".8" />
          <ellipse cx="33" cy="611" rx="3" ry="6" fill="#fff" opacity=".22" />
          <g transform="translate(40 586) rotate(-14)"><path d="M0 0C-5-5-9-3-8 0S-4 4 0 0C5-5 9-3 8 0S4 4 0 0Z" fill="#f29ab0" stroke="#c0607c" strokeWidth=".5" /><path d="M0 0L-3 6M0 0L3 6" stroke="#f29ab0" strokeWidth="1.6" strokeLinecap="round" /><circle r="1.5" fill="#f8b6c6" /></g>
        </g>}

        {/* Perrito salchicha */}
        <g className="bth-dog">
          <ellipse cx="312" cy="627" rx="40" ry="4.5" fill={url('shadow')} />
          <path className="bth-dog-tail" d="M339 603C347 600 352 593 354 585" fill="none" stroke="#9a5b38" strokeWidth="3.6" strokeLinecap="round" />
          <g fill="#87502f">
            <rect x="327" y="610" width="6" height="15" rx="3" /><rect x="292" y="610" width="6" height="15" rx="3" />
          </g>
          <g className="bth-dog-body">
            <path d="M283 603C283 593 296 589 314 590C332 591 344 595 343 606C342 614 334 617 316 617H298C288 617 283 612 283 603Z" fill={url('fur')} />
            <path d="M290 612Q314 619 338 611" fill="none" stroke="#e0a676" strokeWidth="2" strokeLinecap="round" opacity=".55" />
            <path d="M296 593Q316 589 334 594" fill="none" stroke="#e7b48a" strokeWidth="1.6" strokeLinecap="round" opacity=".5" />
          </g>
          <g fill={url('fur')}>
            <rect x="335" y="610" width="6" height="15" rx="3" /><rect x="299" y="610" width="6" height="15" rx="3" />
          </g>
          <g fill="#d39b70"><ellipse cx="302.5" cy="624.6" rx="4" ry="1.6" /><ellipse cx="338.5" cy="624.6" rx="4" ry="1.6" /></g>
          <g className="bth-dog-head">
            <path d="M285 600C283 594 284 588 289 586" fill="none" stroke="#a5643f" strokeWidth="9" strokeLinecap="round" />
            <path d="M271 582C279 578 291 581 293 590C294 598 289 602 281 602H267C261 602 257 599 258 596C259 593 263 591 267 590C267 586 268 584 271 582Z" fill={url('fur')} />
            <circle cx="258.6" cy="595.6" r="2.4" fill="#2d1a17" /><circle cx="258" cy="594.8" r=".7" fill="#fff" opacity=".7" />
            <path d="M262 599.6Q266 601.4 270 599.8" fill="none" stroke="#5e3221" strokeWidth=".8" strokeLinecap="round" />
            <circle cx="273.5" cy="588.6" r="1.7" fill="#2d1a17" /><circle cx="273" cy="588" r=".6" fill="#fff" />
            <path d="M285.5 590.5C288.5 595 290.5 599.5 291.5 603" fill="none" stroke="#f08aa4" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="292" cy="606.2" r="1.9" fill={url('brassBall')} />
            <path className="bth-dog-ear" d="M279 586C288 584 292 591 290 601C289 607 283 608 281 603C279 597 277 591 279 586Z" fill="#7c4528" />
            <path d="M287.5 588.5Q290.5 593 289.6 599.8" fill="none" stroke="#a7663f" strokeWidth="1" strokeLinecap="round" opacity=".7" />
          </g>
        </g>

        {/* Polvo flotando en la luz */}
        <g className="bth-dust">
          {DUST.map(([x, y, r, d], i) => <circle key={i} cx={x} cy={y} r={r} fill={url('dust')} style={{ animationDelay: `${d}s`, '--dx': `${(i % 3) * 4 - 4}px` }} />)}
        </g>
      </svg>

      {/* ---------- 5. Controles del panel ---------- */}
      <div className="bth-side">{side}</div>
      {bag}
      <div className="bth-vignette" aria-hidden="true" />
    </div>
  )
}
