import { DecorSlot, useSvgId } from './shared.jsx'

const LEFT = 'M80 58 C54 58 33 76 33 103 C33 130 54 149 80 150 Z'
const RIGHT = 'M80 58 C106 58 127 76 127 103 C127 130 106 149 80 150 Z'
const SPOTS = [
  [60, 82, 7.5, 6.8], [49, 109, 7.8, 8.5], [64, 131, 6.6, 6], [100, 82, 7.5, 6.8], [111, 109, 7.8, 8.5], [96, 131, 6.6, 6],
]
const LEGS = [
  'M58 72 L40 60 L30 44', 'M50 98 L30 98 L16 88', 'M56 126 L38 138 L30 154',
  'M102 72 L120 60 L130 44', 'M110 98 L130 98 L144 88', 'M104 126 L122 138 L130 154',
]

// Mariquita vista desde arriba: élitros lacados con brillo especular, puntos con volumen y patitas.
export default function MariquitaReal({ className = '', style, still = false }) {
  const id = useSvgId('bug')
  const u = (k) => `url(#${id}-${k})`
  return (
    <DecorSlot name="mariquita" className={className} style={style}>
      <svg viewBox="0 0 160 170" data-decor="MariquitaReal">
        <defs>
          <radialGradient id={`${id}-shell`} cx="32%" cy="26%" r="85%">
            <stop offset="0" stopColor="#ff9a7e" />
            <stop offset=".22" stopColor="#f3472f" />
            <stop offset=".6" stopColor="#d01d19" />
            <stop offset=".86" stopColor="#8f0c0c" />
            <stop offset="1" stopColor="#560505" />
          </radialGradient>
          <radialGradient id={`${id}-shellR`} cx="20%" cy="24%" r="95%">
            <stop offset="0" stopColor="#ff7a62" />
            <stop offset=".3" stopColor="#e2321f" />
            <stop offset=".7" stopColor="#b81514" />
            <stop offset="1" stopColor="#520404" />
          </radialGradient>
          <radialGradient id={`${id}-spot`} cx="40%" cy="38%" r="60%">
            <stop offset="0" stopColor="#2c2424" />
            <stop offset=".55" stopColor="#0a0707" />
            <stop offset="1" stopColor="#1a0505" stopOpacity=".85" />
          </radialGradient>
          <radialGradient id={`${id}-black`} cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="#5a5656" />
            <stop offset=".45" stopColor="#141212" />
            <stop offset="1" stopColor="#030303" />
          </radialGradient>
          <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".45" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#1a0000" stopOpacity=".38" />
          </linearGradient>
          <clipPath id={`${id}-clipL`}><path d={LEFT} /></clipPath>
          <clipPath id={`${id}-clipR`}><path d={RIGHT} /></clipPath>
          <filter id={`${id}-gloss`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
            <feSpecularLighting in="b" surfaceScale="9" specularConstant="1" specularExponent="30" lightingColor="#fff" result="s">
              <fePointLight x="40" y="30" z="140" />
            </feSpecularLighting>
            <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
            <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".55" k4="0" />
          </filter>
          <filter id={`${id}-blur2`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter>
          <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>

        <g className={still ? '' : 'real-ladybug'}>
          <ellipse cx="84" cy="110" rx="46" ry="48" fill="#1c0606" opacity=".32" filter={u('shadow')} />
          {/* patitas segmentadas */}
          <g fill="none" stroke="#161111" strokeLinecap="round" strokeLinejoin="round">
            {LEGS.map((d) => <path key={d} d={d} strokeWidth="2.6" />)}
          </g>
          {/* antenas con mazas */}
          <g fill="none" stroke="#161111" strokeWidth="1.6" strokeLinecap="round">
            <g className={still ? '' : 'real-ladybug-antenna l'}><path d="M73 40 C66 30 60 22 52 18" /><circle cx="51" cy="17.5" r="2.6" fill="#161111" /></g>
            <g className={still ? '' : 'real-ladybug-antenna r'}><path d="M87 40 C94 30 100 22 108 18" /><circle cx="109" cy="17.5" r="2.6" fill="#161111" /></g>
          </g>
          {/* cabeza y pronoto con manchas claras */}
          <ellipse cx="80" cy="45" rx="14" ry="10" fill={u('black')} />
          <ellipse cx="72" cy="43" rx="3.4" ry="2.6" fill="#f1ebe0" />
          <ellipse cx="88" cy="43" rx="3.4" ry="2.6" fill="#f1ebe0" />
          <path d="M52 64 C56 50 68 46 80 46 C92 46 104 50 108 64 C98 68 62 68 52 64Z" fill={u('black')} />
          <path d="M56 62 C58 55 63 52 68 52 C68 57 66 62 62 64Z" fill="#f4efe6" opacity=".95" />
          <path d="M104 62 C102 55 97 52 92 52 C92 57 94 62 98 64Z" fill="#f4efe6" opacity=".95" />
          <ellipse cx="72" cy="51" rx="6" ry="1.6" fill="#fff" opacity=".35" />

          {/* élitros */}
          <g filter={u('gloss')}>
            <path d={LEFT} fill={u('shell')} />
            <path d={RIGHT} fill={u('shellR')} />
            <g clipPath={u('clipL')}>
              {SPOTS.slice(0, 3).map(([x, y, rx, ry]) => <ellipse key={x + y} cx={x} cy={y} rx={rx} ry={ry} fill={u('spot')} />)}
              <circle cx="80" cy="68" r="7" fill={u('spot')} />
            </g>
            <g clipPath={u('clipR')}>
              {SPOTS.slice(3).map(([x, y, rx, ry]) => <ellipse key={x + y} cx={x} cy={y} rx={rx} ry={ry} fill={u('spot')} />)}
              <circle cx="80" cy="68" r="7" fill={u('spot')} />
            </g>
            <path d={LEFT} fill={u('shade')} />
            <path d={RIGHT} fill={u('shade')} />
          </g>
          {/* costura central */}
          <path d="M80 58 L80 150" stroke="#3a0404" strokeWidth="1.8" />
          <path d="M81.4 62 L81.4 146" stroke="#ffb3a0" strokeOpacity=".35" strokeWidth=".8" />
          {/* reflejos especulares */}
          <ellipse cx="58" cy="78" rx="11" ry="5.5" transform="rotate(-38 58 78)" fill="#fff" opacity=".7" filter={u('blur2')} />
          <ellipse cx="56" cy="76" rx="4" ry="2" transform="rotate(-38 56 76)" fill="#fff" opacity=".95" />
          <ellipse cx="96" cy="74" rx="7" ry="3.2" transform="rotate(-20 96 74)" fill="#fff" opacity=".4" filter={u('blur2')} />
          <path d="M38 110 C38 126 48 140 62 146" fill="none" stroke="#ffb59f" strokeOpacity=".35" strokeWidth="2.5" filter={u('blur2')} />
        </g>
      </svg>
    </DecorSlot>
  )
}
