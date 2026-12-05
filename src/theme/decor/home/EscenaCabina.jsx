import { useSvgId } from '../real/shared.jsx'
import './home-decor.css'

// Banderines de la guirnalda (curva cuadrática de (-4,10) a (184,10) con control en (90,34)).
const q = (t) => [(1 - t) ** 2 * -4 + 2 * (1 - t) * t * 90 + t * t * 184, (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 34 + t * t * 10]
const PENNANTS = Array.from({ length: 11 }, (_, i) => {
  const t = (i + 0.5) / 11
  const [x, y] = q(t)
  const [x2, y2] = q(t + 0.01)
  return { x, y, a: (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, c: ['#f4a9b8', '#fbe9d4', '#e9c46f', '#a9dcd1', '#e78ea2'][i % 5] }
})

// Focos del cartel (sobre el arco superior).
const BULBS = Array.from({ length: 9 }, (_, i) => {
  const a = Math.PI + (i / 8) * Math.PI
  return [90 + Math.cos(a) * 46, 52 + Math.sin(a) * 24]
})

// Tira de fotos: tres cuadros con motivos sencillos (corazón, moño, mariquita).
function Strip({ u }) {
  return (
    <g>
      <rect x="0" y="0" width="22" height="64" rx="1.5" fill="#fffdf8" />
      <rect x="0" y="0" width="22" height="64" rx="1.5" fill="none" stroke="#e8d9c4" strokeWidth=".6" />
      <rect x="3" y="3" width="16" height="17" fill={u('ph1')} />
      <path d="M11 15 C6 11 6.5 7.5 9 7.5 C10.2 7.5 11 8.6 11 8.6 C11 8.6 11.8 7.5 13 7.5 C15.5 7.5 16 11 11 15 Z" fill="#fff4f6" />
      <rect x="3" y="23" width="16" height="17" fill={u('ph2')} />
      <path d="M11 31.5 L6 28.5 L6 34.5 Z M11 31.5 L16 28.5 L16 34.5 Z" fill="#fff4e0" />
      <circle cx="11" cy="31.5" r="1.6" fill="#ffd166" />
      <rect x="3" y="43" width="16" height="17" fill={u('ph3')} />
      <circle cx="11" cy="52" r="5" fill="#d7263d" />
      <path d="M11 47 L11 57" stroke="#1a1a1a" strokeWidth=".7" />
      <circle cx="9" cy="50.5" r=".9" fill="#1a1a1a" /><circle cx="13" cy="53.5" r=".9" fill="#1a1a1a" /><circle cx="9.2" cy="54.3" r=".7" fill="#1a1a1a" />
      <rect x="0" y="0" width="22" height="64" rx="1.5" fill={u('stripGloss')} />
    </g>
  )
}

// Ventana ilustrada de la "Cabina de fotos": mini cabina de madera rosa con cartel de
// focos, cortina de terciopelo, lamparita y una tira de fotos recién salida.
// Lienzo 180 × 240 (retrato), se recorta con `slice`.
export default function EscenaCabina({ className = '' }) {
  const id = useSvgId('hm-booth')
  const u = (k) => `url(#${id}-${k})`
  return (
    <div className={`hm-scene hm-scene-cabina ${className}`} aria-hidden="true" data-decor="EscenaCabina">
      <svg viewBox="0 0 180 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`${id}-wall`} width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#fbeee4" />
            <rect width="8" height="16" fill="#f6d3d8" />
          </pattern>
          <radialGradient id={`${id}-wallLight`} cx="50%" cy="42%" r="70%">
            <stop offset="0" stopColor="#fff8ef" stopOpacity=".55" />
            <stop offset=".6" stopColor="#fff8ef" stopOpacity="0" />
            <stop offset="1" stopColor="#8a3a55" stopOpacity=".35" />
          </radialGradient>
          <pattern id={`${id}-floor`} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="translate(0 210)">
            <rect width="20" height="20" fill="#f3c6cf" />
            <rect width="10" height="10" fill="#fff1ec" />
            <rect x="10" y="10" width="10" height="10" fill="#fff1ec" />
          </pattern>
          <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c97f8f" />
            <stop offset=".18" stopColor="#e5a5b1" />
            <stop offset=".5" stopColor="#efb9c2" />
            <stop offset=".82" stopColor="#e2a0ad" />
            <stop offset="1" stopColor="#bd7083" />
          </linearGradient>
          <linearGradient id={`${id}-cornice`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe3e8" />
            <stop offset="1" stopColor="#d993a2" />
          </linearGradient>
          <linearGradient id={`${id}-sign`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="1" stopColor="#f6e2cc" />
          </linearGradient>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1bd" />
            <stop offset=".35" stopColor="#e9b44c" />
            <stop offset=".6" stopColor="#a8741c" />
            <stop offset="1" stopColor="#f2cf74" />
          </linearGradient>
          {/* terciopelo: pliegues repetidos */}
          <linearGradient id={`${id}-velvet`} x1="0" y1="0" x2="11" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">
            <stop offset="0" stopColor="#8f2448" />
            <stop offset=".3" stopColor="#d4587d" />
            <stop offset=".5" stopColor="#ee8aa6" />
            <stop offset=".72" stopColor="#c44670" />
            <stop offset="1" stopColor="#8f2448" />
          </linearGradient>
          <linearGradient id={`${id}-velvetShade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3c0a1c" stopOpacity=".45" />
            <stop offset=".25" stopColor="#3c0a1c" stopOpacity="0" />
            <stop offset=".85" stopColor="#3c0a1c" stopOpacity=".1" />
            <stop offset="1" stopColor="#3c0a1c" stopOpacity=".4" />
          </linearGradient>
          <radialGradient id={`${id}-inside`} cx="50%" cy="35%" r="75%">
            <stop offset="0" stopColor="#ffe6c9" />
            <stop offset=".45" stopColor="#e59aa9" />
            <stop offset="1" stopColor="#6a2340" />
          </radialGradient>
          <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff6c9" stopOpacity=".95" />
            <stop offset=".4" stopColor="#ffd98a" stopOpacity=".45" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-ph1`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb3c8" /><stop offset="1" stopColor="#e2577f" /></linearGradient>
          <linearGradient id={`${id}-ph2`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8f8f" /><stop offset="1" stopColor="#b5172b" /></linearGradient>
          <linearGradient id={`${id}-ph3`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1c9" /><stop offset="1" stopColor="#e9c46f" /></linearGradient>
          <linearGradient id={`${id}-stripGloss`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".45" />
            <stop offset=".4" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-bal1`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#ffe3ec" /><stop offset=".45" stopColor="#ff8fb8" /><stop offset="1" stopColor="#c2457a" /></radialGradient>
          <radialGradient id={`${id}-bal2`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#fff6d6" /><stop offset=".45" stopColor="#ecc35f" /><stop offset="1" stopColor="#a8741c" /></radialGradient>
          <radialGradient id={`${id}-bal3`} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#e6fff9" /><stop offset=".45" stopColor="#a9dcd1" /><stop offset="1" stopColor="#5e9f93" /></radialGradient>
          <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="75%">
            <stop offset=".6" stopColor="#5a1530" stopOpacity="0" />
            <stop offset="1" stopColor="#5a1530" stopOpacity=".35" />
          </radialGradient>
        </defs>

        {/* pared rayada + piso de cuadros */}
        <rect width="180" height="212" fill={u('wall')} />
        <rect width="180" height="212" fill={u('wallLight')} />
        <rect y="210" width="180" height="30" fill={u('floor')} />
        <rect y="208" width="180" height="4" fill="#e7b2bd" />
        <rect y="211" width="180" height="10" fill="#7a2a45" opacity=".12" />

        {/* guirnalda de banderines */}
        <path d="M-4 10 Q90 34 184 10" fill="none" stroke="#c9a86a" strokeWidth=".8" />
        {PENNANTS.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}>
            <path d="M-6 0 L6 0 L0 11 Z" fill={p.c} />
            <path d="M-6 0 L6 0 L0 11 Z" fill="#000" opacity=".06" transform="translate(.6 .6)" />
          </g>
        ))}

        {/* globos pequeños detrás */}
        <g className="hm-booth-balloons">
          <path d="M16 112 C18 130 12 150 20 176" stroke="#d6b98a" strokeWidth=".6" fill="none" />
          <path d="M26 98 C24 124 30 150 22 176" stroke="#d6b98a" strokeWidth=".6" fill="none" />
          <ellipse cx="16" cy="98" rx="11" ry="13" fill={u('bal1')} />
          <ellipse cx="28" cy="84" rx="10" ry="12" fill={u('bal2')} />
          <ellipse cx="160" cy="92" rx="10" ry="12" fill={u('bal3')} />
          <path d="M160 104 C162 126 156 150 162 176" stroke="#d6b98a" strokeWidth=".6" fill="none" />
          <ellipse cx="12" cy="93" rx="2.5" ry="4" fill="#fff" opacity=".7" transform="rotate(25 12 93)" />
          <ellipse cx="25" cy="79" rx="2.2" ry="3.6" fill="#fff" opacity=".7" transform="rotate(25 25 79)" />
          <ellipse cx="156" cy="87" rx="2.2" ry="3.6" fill="#fff" opacity=".7" transform="rotate(25 156 87)" />
        </g>

        {/* sombra en el piso */}
        <ellipse cx="90" cy="216" rx="66" ry="6" fill="#5a1530" opacity=".22" />

        {/* cuerpo de madera */}
        <rect x="32" y="70" width="116" height="142" rx="4" fill={u('wood')} />
        <g stroke="#b86d80" strokeOpacity=".22" strokeWidth=".6">
          <path d="M38 76 V208 M44 76 V208 M136 76 V208 M142 76 V208" />
        </g>
        <rect x="27" y="64" width="126" height="10" rx="3" fill={u('cornice')} />
        <rect x="27" y="72" width="126" height="2" fill="#b96a80" opacity=".4" />
        <rect x="29" y="204" width="122" height="10" rx="2" fill="#c57a8c" />
        <rect x="29" y="204" width="122" height="2" fill="#ffd9e0" opacity=".7" />

        {/* cartel con focos */}
        <path d="M40 66 L40 54 C40 38 62 26 90 26 C118 26 140 38 140 54 L140 66 Z" fill={u('gold')} />
        <path d="M44 64 L44 55 C44 41 64 31 90 31 C116 31 136 41 136 55 L136 64 Z" fill={u('sign')} />
        {BULBS.map(([x, y], i) => (
          <g key={i}>
            <circle className="hm-bulb-glow" style={{ animationDelay: `${(i % 3) * -0.5}s` }} cx={x} cy={y} r="4.2" fill={u('glow')} />
            <circle cx={x} cy={y} r="1.7" fill="#fffbe8" stroke="#c99a3a" strokeWidth=".5" />
          </g>
        ))}
        <text x="90" y="52" textAnchor="middle" fontFamily="Courgette, Georgia, serif" fontSize="15" fill="#8a2a4a">Vaal’s</text>
        <text x="90" y="61" textAnchor="middle" fontFamily="Courgette, Georgia, serif" fontSize="5.6" fill="#b0536f" letterSpacing=".4">photo booth</text>

        {/* lamparita sobre la cortina */}
        <g className="hm-booth-lamp">
          <circle className="hm-lamp-glow" cx="90" cy="84" r="14" fill={u('glow')} />
          <rect x="86" y="76" width="8" height="3" rx="1" fill={u('gold')} />
          <circle cx="90" cy="82" r="3.6" fill="#fff7d6" stroke="#d9a238" strokeWidth=".6" />
        </g>

        {/* hueco interior + banquito */}
        <rect x="48" y="92" width="84" height="112" rx="2" fill={u('inside')} />
        <g fill="#8a4a2a">
          <ellipse cx="104" cy="178" rx="10" ry="2.6" fill="#b06a3c" />
          <path d="M96 179 L94 202 M112 179 L114 202 M104 180 L104 202" stroke="#8a4a2a" strokeWidth="1.6" />
        </g>

        {/* barra dorada + cortina de terciopelo (recogida a la derecha) */}
        <g className="hm-curtain">
          <path d="M48 96 L92 96 C90 130 94 168 88 204 L48 204 Z" fill={u('velvet')} />
          <path d="M48 96 L92 96 C90 130 94 168 88 204 L48 204 Z" fill={u('velvetShade')} />
          <path d="M48 204 C56 200 62 206 70 202 C78 199 84 205 88 204" fill="none" stroke="#e9b44c" strokeWidth="1.2" strokeDasharray="1 2" />
        </g>
        <path d="M118 96 L132 96 L132 204 L124 204 C126 170 116 150 118 136 C120 124 114 110 118 96 Z" fill={u('velvet')} />
        <path d="M118 96 L132 96 L132 204 L124 204 C126 170 116 150 118 136 C120 124 114 110 118 96 Z" fill={u('velvetShade')} />
        <path d="M116 134 C120 131 126 132 132 134" stroke={u('gold')} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* cenefa ondulada */}
        <path d="M46 92 L134 92 L134 99 C130 104 125 104 121 99 C117 104 112 104 108 99 C104 104 99 104 95 99 C91 104 86 104 82 99 C78 104 73 104 69 99 C65 104 60 104 56 99 C52 104 48 104 46 99 Z" fill="#d4587d" />
        <path d="M46 92 L134 92 L134 94 L46 94 Z" fill="#ee8aa6" />
        <rect x="44" y="89" width="92" height="3.4" rx="1.7" fill={u('gold')} />
        <circle cx="44" cy="90.7" r="2.8" fill={u('gold')} /><circle cx="136" cy="90.7" r="2.8" fill={u('gold')} />

        {/* ranura + tira de fotos recién salida */}
        <rect x="140" y="150" width="9" height="2.4" rx="1" fill="#6a2340" />
        <g className="hm-strip">
          <g transform="translate(140 152) rotate(10)"><Strip u={u} /></g>
        </g>

        {/* viñeta */}
        <rect width="180" height="240" fill={u('vig')} />
      </svg>
    </div>
  )
}
