import { DecorSlot, useSvgId } from './shared.jsx'
import { WaxSeal } from './SelloCera.jsx'

// Pergamino envejecido con bordes quemados, pliegues, tinta corrida y sello de cera.
const EDGE =
  'M22 30 L38 24 L52 28 L70 20 L86 26 L104 19 L122 25 L140 18 L158 24 L176 17 L196 23 L214 18 L232 24 L250 19 L268 25 L288 20 L306 27 L318 24 ' +
  'L314 44 L320 62 L313 82 L319 102 L312 122 L318 142 L311 162 L317 182 L310 202 L314 222 ' +
  'L296 226 L278 220 L260 228 L240 221 L222 229 L202 222 L182 230 L162 223 L142 231 L122 224 L102 231 L82 224 L62 230 L42 223 L24 228 ' +
  'L20 208 L26 190 L19 170 L25 150 L18 130 L24 110 L17 90 L24 70 L18 50 Z'

export default function MapaReal({ className = '', style, seal = true }) {
  const id = useSvgId('map')
  const u = (k) => `url(#${id}-${k})`
  return (
    <DecorSlot name="mapa" className={className} style={style}>
      <svg viewBox="0 0 340 250" data-decor="MapaReal">
        <defs>
          <radialGradient id={`${id}-p`} cx="48%" cy="45%" r="68%">
            <stop offset="0" stopColor="#fbf0d6" />
            <stop offset=".45" stopColor="#f0dcb0" />
            <stop offset=".78" stopColor="#d9b67c" />
            <stop offset=".93" stopColor="#a8773e" />
            <stop offset="1" stopColor="#5e3814" />
          </radialGradient>
          <radialGradient id={`${id}-stain`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#a0682c" stopOpacity=".22" />
            <stop offset=".7" stopColor="#a0682c" stopOpacity=".08" />
            <stop offset="1" stopColor="#a0682c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-isl`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e7c98d" />
            <stop offset="1" stopColor="#c39a58" />
          </linearGradient>
          <linearGradient id={`${id}-foldV`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6b4218" stopOpacity="0" />
            <stop offset=".45" stopColor="#6b4218" stopOpacity=".28" />
            <stop offset=".5" stopColor="#fff7e2" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff7e2" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-foldH`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7e2" stopOpacity="0" />
            <stop offset=".48" stopColor="#fff7e2" stopOpacity=".6" />
            <stop offset=".54" stopColor="#6b4218" stopOpacity=".25" />
            <stop offset="1" stopColor="#6b4218" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-clip`}><path d={EDGE} /></clipPath>
          {/* papel: borde áspero + relieve de fibras + sombra */}
          <filter id={`${id}-paper`} x="-8%" y="-8%" width="116%" height="124%">
            <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="11" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="7" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" result="fib" />
            <feDiffuseLighting in="fib" surfaceScale="1.4" lightingColor="#fff" result="lit">
              <feDistantLight azimuth="225" elevation="62" />
            </feDiffuseLighting>
            <feComposite in="lit" in2="rough" operator="arithmetic" k1=".62" k2="0" k3=".44" k4="0" result="tex" />
            <feComposite in="tex" in2="rough" operator="in" result="paper" />
            <feDropShadow in="paper" dx="2" dy="7" stdDeviation="6" floodColor="#3b2108" floodOpacity=".38" />
          </filter>
          <filter id={`${id}-burn`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <filter id={`${id}-ink`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d" />
            <feGaussianBlur in="d" stdDeviation=".35" />
          </filter>
        </defs>

        <g filter={u('paper')}>
          <path d={EDGE} fill={u('p')} />
          <g clipPath={u('clip')}>
            {/* manchas de tiempo */}
            <ellipse cx="250" cy="70" rx="48" ry="34" fill={u('stain')} />
            <ellipse cx="90" cy="190" rx="60" ry="30" fill={u('stain')} />
            <circle cx="210" cy="180" r="22" fill="none" stroke="#9a6a35" strokeOpacity=".18" strokeWidth="4" />
            {/* tinta */}
            <g filter={u('ink')} fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* rejilla de navegación */}
              <path d="M30 80 H312 M30 160 H312 M110 26 V226 M230 26 V226" stroke="#8a5f30" strokeOpacity=".22" strokeWidth=".8" strokeDasharray="2 4" />
              {/* olas del mar */}
              <path d="M150 52q6-5 12 0t12 0 M190 128q6-5 12 0t12 0 M58 112q6-5 12 0t12 0 M250 200q6-5 12 0t12 0 M160 206q6-5 12 0t12 0" stroke="#5b6f7a" strokeOpacity=".55" strokeWidth="1.3" />
              {/* isla grande */}
              <path d="M48 150c8-18 30-26 46-20 10-12 32-10 40 4 14 2 22 16 14 28 8 12-4 26-20 24-10 12-34 12-44 2-18 6-36-6-34-20-10-4-10-14-2-18z" fill={u('isl')} stroke="#6f4520" strokeWidth="1.6" />
              <path d="M56 152c8-14 28-20 40-14 10-10 28-8 34 4 12 2 18 14 10 24 6 10-4 20-18 18-10 10-30 10-38 0-14 4-28-4-28-16" stroke="#6f4520" strokeOpacity=".35" strokeWidth=".9" strokeDasharray="2 3" />
              <path d="M74 160l7-11 7 11m2 0l6-9 6 9" stroke="#5a3616" strokeWidth="1.4" />
              <path d="M112 170c0-8 3-14 6-17m-6 7c-5-2-9 0-11 3m11-3c4-4 9-4 12-1m-12 1c2-5 7-7 10-6" stroke="#4d6b3a" strokeWidth="1.4" />
              {/* isla del tesoro */}
              <path d="M226 74c10-14 32-16 44-6 14-2 26 8 22 20 8 10-2 24-18 22-8 10-28 10-36 0-14 2-24-10-18-20-6-6-2-14 6-16z" fill={u('isl')} stroke="#6f4520" strokeWidth="1.6" />
              <path d="M262 64c0-8 3-14 6-16m-6 6c-5-2-8 0-10 3m10-3c4-4 8-4 11-1" stroke="#4d6b3a" strokeWidth="1.3" />
              {/* ruta */}
              <path d="M104 146c18-30 40-40 66-34s44-4 56-22 22-6 28-2" stroke="#a5261c" strokeWidth="2.6" strokeDasharray=".1 7" />
              {/* rosa de los vientos */}
              <g transform="translate(66 64)">
                <circle r="22" stroke="#6f4520" strokeWidth="1.2" />
                <circle r="17" stroke="#6f4520" strokeOpacity=".5" strokeWidth=".8" />
                <path d="M0-28 4-4 0 0Z M28 0 4 4 0 0Z M0 28-4 4 0 0Z M-28 0-4-4 0 0Z" fill="#6f4520" stroke="none" />
                <path d="M0-28-4-4 0 0Z M28 0 4-4 0 0Z M0 28 4 4 0 0Z M-28 0-4 4 0 0Z" fill="#e8cf9b" stroke="#6f4520" strokeWidth=".7" />
                <path d="M0-28 4-4 0 0Z" fill="#a5261c" stroke="none" />
                <text y="-31" textAnchor="middle" fontSize="9" fill="#6f4520" stroke="none" fontFamily="Georgia, serif">N</text>
              </g>
            </g>
            {/* la X del tesoro */}
            <path d="M262 82l16 16m0-16-16 16" stroke="#b3241b" strokeWidth="5" strokeLinecap="round" filter={u('ink')} opacity=".92" />
            {/* pliegues */}
            <rect x="166" y="0" width="14" height="250" fill={u('foldV')} />
            <rect x="0" y="118" width="340" height="14" fill={u('foldH')} />
            {/* borde quemado */}
            <path d={EDGE} fill="none" stroke="#3d1f08" strokeWidth="12" strokeOpacity=".75" filter={u('burn')} />
            <path d={EDGE} fill="none" stroke="#1f0f04" strokeWidth="3" strokeOpacity=".7" filter={u('burn')} />
          </g>
        </g>
        {seal && <WaxSeal id={`${id}-seal`} cx={298} cy={208} r={24} label="V" tone="red" />}
      </svg>
    </DecorSlot>
  )
}
