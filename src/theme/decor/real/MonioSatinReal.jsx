import { DecorSlot, useSvgId } from './shared.jsx'

const TONES = {
  pink: { hi: '#fff0f5', light: '#ffc0d4', base: '#ff8db3', mid: '#e8588c', dark: '#b52c60', deep: '#701438' },
  red: { hi: '#ffd9d9', light: '#ff7a82', base: '#e2303f', mid: '#bd1a2c', dark: '#87101f', deep: '#520711' },
  cream: { hi: '#ffffff', light: '#fff6e6', base: '#f6e4c4', mid: '#e2c597', dark: '#b8935c', deep: '#7a5a30' },
}

// Refleja un path con comandos absolutos (M, C, L, Q, Z) respecto al eje x = w/2.
const mirror = (d, w = 240) => d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(w - x).toFixed(1)} ${y}`)

const LOOP = 'M114 64 C92 26 42 8 22 32 C4 54 22 100 58 106 C82 110 104 94 116 80 Z'
const LOOP_IN = 'M108 70 C90 48 58 36 44 48 C34 58 46 80 68 86 C86 90 100 82 108 76 Z'
const LOOP_FRONT = 'M116 80 C104 94 82 110 58 106 C40 103 28 92 24 80 C36 92 56 96 74 92 C90 88 104 82 112 72 Z'
const TAIL = 'M112 84 C100 106 88 132 64 164 L82 158 L88 176 C106 144 118 116 126 90 Z'
const CREASE_HI = 'M28 42 C42 24 80 28 106 60'
const CREASE_DK = 'M36 92 C60 102 90 94 110 78'

// Moño de satén: lazos con brillo anisotrópico, interior en sombra, pliegues y nudo arrugado.
export default function MonioSatinReal({ tone = 'pink', className = '', style, still = false }) {
  const id = useSvgId('bow')
  const t = TONES[tone] || TONES.pink
  const u = (k) => `url(#${id}-${k})`
  const satin = (key, x1, y1, x2, y2, stops) => (
    <linearGradient id={`${id}-${key}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
    </linearGradient>
  )
  return (
    <DecorSlot name="mono" className={className} style={style}>
      <svg viewBox="0 0 240 184" data-decor="MonioSatinReal" className={still ? '' : 'real-sway'}>
        <defs>
          {satin('loopL', 20, 20, 112, 104, [[0, t.dark], [.14, t.base], [.3, t.hi], [.42, t.light], [.58, t.mid], [.74, t.base], [.9, t.dark], [1, t.deep]])}
          {satin('loopR', 220, 20, 128, 104, [[0, t.mid], [.18, t.base], [.36, t.light], [.5, t.hi], [.62, t.base], [.8, t.dark], [1, t.deep]])}
          {satin('inL', 44, 44, 108, 84, [[0, t.dark], [.45, t.mid], [1, t.base]])}
          {satin('inR', 196, 44, 132, 84, [[0, t.dark], [.5, t.mid], [1, t.base]])}
          {satin('tailL', 64, 120, 120, 132, [[0, t.dark], [.3, t.base], [.5, t.hi], [.66, t.light], [1, t.dark]])}
          {satin('tailR', 176, 120, 120, 132, [[0, t.deep], [.35, t.mid], [.55, t.light], [.75, t.base], [1, t.dark]])}
          {satin('knot', 102, 56, 138, 96, [[0, t.mid], [.3, t.light], [.45, t.hi], [.65, t.base], [1, t.dark]])}
          <filter id={`${id}-sh`} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow in="SourceGraphic" dx="1" dy="7" stdDeviation="5" floodColor={t.deep} floodOpacity=".42" />
          </filter>
          <filter id={`${id}-b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
          <filter id={`${id}-b4`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5" /></filter>
        </defs>

        <g filter={u('sh')}>
          {/* colas */}
          <path d={TAIL} fill={u('tailL')} />
          <path d={mirror(TAIL)} fill={u('tailR')} />
          <path d="M108 96 C100 118 90 138 76 156" fill="none" stroke={t.hi} strokeOpacity=".55" strokeWidth="3" filter={u('b')} />
          <path d={mirror('M118 96 C110 120 100 140 86 160')} fill="none" stroke={t.deep} strokeOpacity=".4" strokeWidth="4" filter={u('b')} />
          {/* lazos */}
          <path d={LOOP} fill={u('loopL')} />
          <path d={LOOP_IN} fill={u('inL')} />
          <path d={LOOP_FRONT} fill={u('loopL')} />
          <path d={mirror(LOOP)} fill={u('loopR')} />
          <path d={mirror(LOOP_IN)} fill={u('inR')} />
          <path d={mirror(LOOP_FRONT)} fill={u('loopR')} />
          {/* pliegues */}
          <path d={CREASE_HI} fill="none" stroke={t.hi} strokeOpacity=".75" strokeWidth="3.5" filter={u('b')} />
          <path d={CREASE_DK} fill="none" stroke={t.deep} strokeOpacity=".45" strokeWidth="5" filter={u('b4')} />
          <path d={mirror(CREASE_HI)} fill="none" stroke={t.hi} strokeOpacity=".5" strokeWidth="3" filter={u('b')} />
          <path d={mirror(CREASE_DK)} fill="none" stroke={t.deep} strokeOpacity=".5" strokeWidth="5" filter={u('b4')} />
          <path d="M70 34 C84 40 98 52 108 66" fill="none" stroke={t.deep} strokeOpacity=".3" strokeWidth="2" filter={u('b')} />
          {/* nudo */}
          <path d="M104 54 C112 48 128 48 136 54 C141 66 141 82 135 94 C125 99 115 99 105 94 C99 82 99 66 104 54Z" fill={u('knot')} />
          <path d="M107 62 C114 66 118 76 116 90" fill="none" stroke={t.deep} strokeOpacity=".4" strokeWidth="2" filter={u('b')} />
          <path d="M131 60 C126 68 125 80 128 92" fill="none" stroke={t.deep} strokeOpacity=".35" strokeWidth="2" filter={u('b')} />
          <path d="M113 56 C116 66 118 74 118 84" fill="none" stroke={t.hi} strokeOpacity=".85" strokeWidth="2.6" filter={u('b')} />
        </g>
      </svg>
    </DecorSlot>
  )
}
