import { DecorSlot, useSvgId } from './shared.jsx'

const BALLOON = 'M0 -62 C35 -62 52 -33 50 -4 C48 27 22 54 3 58 L-3 58 C-22 54 -48 27 -50 -4 C-52 -33 -35 -62 0 -62 Z'

const COLORS = {
  pink: ['#fff1f6', '#ffc4d8', '#ff86b0', '#d94a82', '#8d1d4c'],
  red: ['#ffe0dc', '#ff7d7d', '#e2283c', '#a10f22', '#5a0410'],
  cream: ['#ffffff', '#fff8ea', '#f6e5c5', '#d5b98a', '#8f7346'],
}
const SETS = {
  a: [
    { x: 62, y: 88, s: 0.92, c: 'pink', d: 0 },
    { x: 140, y: 74, s: 1, c: 'red', d: -2.2 },
    { x: 100, y: 134, s: 0.95, c: 'gold', d: -4.1 },
  ],
  b: [
    { x: 64, y: 78, s: 1, c: 'gold', d: -1.2 },
    { x: 138, y: 92, s: 0.9, c: 'pink', d: -3.4 },
    { x: 100, y: 138, s: 0.92, c: 'cream', d: -5 },
  ],
  solo: [{ x: 100, y: 96, s: 1.25, c: 'red', d: 0 }],
}

function Balloon({ b, id, i }) {
  const gid = `${id}-${i}`
  const foil = b.c === 'gold'
  const [hi, light, base, dark, deep] = foil ? [] : COLORS[b.c]
  const knotY = b.y + 58 * b.s
  return (
    <g>
      <g className="real-balloon" style={{ animationDelay: `${b.d}s` }}>
        {/* cordel ondulado hasta el punto de amarre (el globo se mece desde ahí) */}
        <path d={`M${b.x} ${knotY + 6} C${b.x - 10} ${knotY + 40} ${b.x + 12} ${knotY + 70} 100 286`} fill="none" stroke={`url(#${id}-string)`} strokeWidth="1.3" />
        <defs>
          {foil ? (
            <radialGradient id={`${gid}-f`} cx="34%" cy="28%" r="80%">
              <stop offset="0" stopColor="#fffbe6" />
              <stop offset=".14" stopColor="#ffe594" />
              <stop offset=".32" stopColor="#d9a238" />
              <stop offset=".5" stopColor="#f7d983" />
              <stop offset=".68" stopColor="#a8731c" />
              <stop offset=".86" stopColor="#ecc768" />
              <stop offset="1" stopColor="#5e3c0a" />
            </radialGradient>
          ) : (
            <radialGradient id={`${gid}-f`} cx="36%" cy="30%" r="78%" fx="30%" fy="24%">
              <stop offset="0" stopColor={hi} />
              <stop offset=".16" stopColor={light} />
              <stop offset=".52" stopColor={base} />
              <stop offset=".84" stopColor={dark} />
              <stop offset="1" stopColor={deep} />
            </radialGradient>
          )}
        </defs>
        <g transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          <path d={BALLOON} fill={`url(#${gid}-f)`} filter={`url(#${id}-drop)`} />
          {/* luz rebotada en el borde */}
          <path d="M40 10 C36 32 20 48 6 54" fill="none" stroke={foil ? '#fff3c0' : light} strokeOpacity=".55" strokeWidth="4" filter={`url(#${id}-b3)`} />
          {/* reflejos especulares */}
          <ellipse cx="-22" cy="-30" rx="10" ry="18" transform="rotate(28 -22 -30)" fill="#fff" opacity={foil ? 0.75 : 0.6} filter={`url(#${id}-b3)`} />
          <ellipse cx="-24" cy="-36" rx="3.2" ry="7" transform="rotate(28 -24 -36)" fill="#fff" opacity=".95" />
          <ellipse cx="16" cy="-44" rx="5" ry="2" transform="rotate(-20 16 -44)" fill="#fff" opacity=".35" filter={`url(#${id}-b1)`} />
          {foil && <path d="M-8 52 L-3 44 M8 52 L3 44 M0 54 L0 46" stroke="#6b440c" strokeOpacity=".45" strokeWidth="1.2" />}
          {/* nudo */}
          <path d="M-5 57 C-3 60 3 60 5 57 L7 65 C3 63 -3 63 -7 65 Z" fill={foil ? '#b8862a' : dark} />
          <path d="M-3 59 L-2 63" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
        </g>
      </g>
    </g>
  )
}

// Ramo de globos de látex brillante y uno metalizado, con cordeles y reflejos.
export default function GlobosReales({ set = 'a', className = '', style }) {
  const id = useSvgId('bal')
  const list = SETS[set] || SETS.a
  return (
    <DecorSlot name="globos" className={className} style={style}>
      <svg viewBox="0 0 200 300" data-decor="GlobosReales">
        <defs>
          <linearGradient id={`${id}-string`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3d6" />
            <stop offset="1" stopColor="#c9a86a" />
          </linearGradient>
          <filter id={`${id}-drop`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#3a0612" floodOpacity=".3" />
          </filter>
          <filter id={`${id}-b3`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id={`${id}-b1`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1" /></filter>
        </defs>
        {list.map((b, i) => <Balloon key={i} b={b} id={id} i={i} />)}
        {/* moñito que amarra los cordeles */}
        {set !== 'solo' && <circle cx="100" cy="286" r="3" fill="#d9a238" />}
      </svg>
    </DecorSlot>
  )
}
