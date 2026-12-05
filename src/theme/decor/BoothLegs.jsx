import { useId } from 'react'
import './booth.css'

/*
 * Piernas de la pareja bajo la cortina (solo siluetas de piernas: sin cuerpo ni rostros).
 * Él a la izquierda (pantalón y zapatos), ella —Vaal— a la derecha (piel canela y tacones).
 * Se miran: él apunta a la derecha y ella a la izquierda.
 * Lienzo 162 × 240 anclado al fondo de la abertura; las suelas pisan en y = 234.
 * La parte alta queda detrás de la cortina, así que nunca se ve un corte.
 *
 * pose: idle | enter | pose | jump | exit   ·   beat: reinicia el gesto de cada tiempo (0 = ninguno)
 */
const SOLE = 234

const himLeg = (c) => `M${c - 8.2} 0H${c + 8.2}C${c + 8} 80 ${c + 7.8} 160 ${c + 7.4} 219L${c + 8} 224.5C${c + 3} 226.2 ${c - 3} 226 ${c - 8} 224L${c - 7.6} 219C${c - 8} 160 ${c - 8.3} 80 ${c - 8.2} 0Z`
const himShoe = (c) => `M${c - 7.6} 226C${c - 8.6} 229 ${c - 8.2} 232.6 ${c - 6.4} 233.2L${c + 17} 233.2C${c + 21.8} 233.2 ${c + 23.4} 231.4 ${c + 22.6} 229C${c + 21.6} 226.2 ${c + 16} 225 ${c + 10} 224.4L${c + 5} 223.4C${c + 1} 222.6 ${c - 5} 222.8 ${c - 7.6} 226Z`
const himSole = (c) => `M${c - 7} 233H${c + 18.5}C${c + 21.5} 233 ${c + 23} 232 ${c + 23.2} 231.2L${c + 23.4} 233.6C${c + 22.4} 235 ${c + 20} 235.2 ${c + 17} 235.2H${c - 6.4}C${c - 7.6} 235.2 ${c - 7.8} 234 ${c - 7} 233Z`

const herLeg = (c) => `M${c - 7.5} 0H${c + 7.5}C${c + 6.5} 60 ${c + 4.6} 100 ${c + 5} 118C${c + 6.8} 140 ${c + 7} 160 ${c + 5.6} 180C${c + 4.2} 196 ${c + 3.2} 206 ${c + 3.2} 214L${c + 3.4} 221L${c - 2.6} 221L${c - 2.4} 214C${c - 3} 200 ${c - 4.6} 172 ${c - 4.8} 152C${c - 5} 132 ${c - 5.4} 112 ${c - 5.6} 96C${c - 6.6} 52 ${c - 7.5} 22 ${c - 7.5} 0Z`
const herFoot = (c) => `M${c - 2.6} 216C${c - 3.6} 221 ${c - 7.6} 225.6 ${c - 12.6} 228.4L${c - 15.6} 229.8L${c - 9.5} 230C${c - 5} 228 ${c - 1} 225 ${c + 3.4} 221L${c + 3.2} 216Z`
const herShoe = (c) => `M${c + 4.8} 219C${c + 5.4} 223 ${c + 5} 226 ${c + 4} 226.8C${c - 1} 227.6 ${c - 6} 230 ${c - 10} 232.4L${c - 16.2} 233.6C${c - 18.8} 233.6 ${c - 19.4} 231.4 ${c - 17.2} 230C${c - 14.4} 228.6 ${c - 11.8} 227.8 ${c - 9.6} 226.8C${c - 8} 228.4 ${c - 6} 228.2 ${c - 4.4} 226.8C${c - 2} 224.8 ${c - 0.6} 222 ${c - 0.6} 219.6Z`

function HimLeg({ c, side, paint }) {
  return (
    <g className={`lg-leg lg-${side}`} style={{ transformOrigin: `${c + 22}px ${SOLE - 1}px` }}>
      <path d={himLeg(c)} fill={paint('pants')} />
      <path d={`M${c + 0.6} 10L${c + 0.4} 212`} stroke="#8c94ad" strokeOpacity=".4" strokeWidth=".7" />
      <path d={`M${c - 6} 214.5q5 2.5 11 .5M${c - 5.6} 207.5q4 1.8 9.4 .2M${c + 2} 218q3 1.4 5-.4`} fill="none" stroke="#1f2230" strokeOpacity=".45" strokeWidth=".7" strokeLinecap="round" />
      <path d={`M${c - 5} 216q3 1.2 6 .3`} fill="none" stroke="#9aa2bb" strokeOpacity=".35" strokeWidth=".6" />
      <g className="lg-foot" style={{ transformOrigin: `${c + 22}px ${SOLE - 1}px` }}>
        <path d={himShoe(c)} fill={paint('leather')} />
        <path d={himSole(c)} fill="#1c110e" />
        <rect x={c - 7} y="233" width="6.5" height="2.4" rx=".6" fill="#120a08" />
        <path d={`M${c - 5.8} 232.3H${c + 19}`} stroke="#d2a684" strokeWidth=".45" strokeDasharray=".8 .8" opacity=".55" />
        <path d={`M${c + 5.5} 224.6L${c + 9.5} 226.4M${c + 7} 224.2L${c + 10.8} 226`} stroke="#ead3bf" strokeWidth=".6" strokeLinecap="round" />
        <path d={`M${c + 13} 225.4Q${c + 14.6} 229 ${c + 13.4} 233`} fill="none" stroke="#2a1610" strokeWidth=".5" opacity=".7" />
        <ellipse cx={c + 17.5} cy="228.3" rx="3.4" ry="1.1" fill="#fff" opacity=".5" transform={`rotate(-10 ${c + 17.5} 228.3)`} />
        <path d={`M${c - 6.4} 227.6Q${c - 6.6} 230.6 ${c - 5} 232`} fill="none" stroke="#fff" strokeWidth=".7" opacity=".3" />
      </g>
    </g>
  )
}

function HerLeg({ c, side, paint }) {
  return (
    <g className={`lg-leg lg-${side}`} style={{ transformOrigin: `${c - 18}px ${SOLE - 1}px` }}>
      <path d={herLeg(c)} fill={paint('skin')} />
      <path d={`M${c - 3.2} 150C${c - 3.6} 180 ${c - 2.6} 200 ${c - 1.6} 214`} fill="none" stroke="#f7caa2" strokeWidth="1.5" strokeLinecap="round" opacity=".5" />
      <path d={`M${c + 5} 150C${c + 5.8} 166 ${c + 4.8} 184 ${c + 3.6} 200`} fill="none" stroke="#6d3a22" strokeWidth=".8" opacity=".35" />
      <g className="lg-foot" style={{ transformOrigin: `${c - 18}px ${SOLE - 1}px` }}>
        <path d={herFoot(c)} fill={paint('skin')} />
        <ellipse cx={c + 0.8} cy="216" rx="1.1" ry=".9" fill="#e5b287" opacity=".55" />
        <path d={herShoe(c)} fill={paint('heel')} />
        <path d={`M${c + 4} 226.9C${c - 1} 227.7 ${c - 6} 230.1 ${c - 10} 232.5L${c - 16.2} 233.7`} fill="none" stroke="#5e0f1c" strokeWidth=".9" />
        <path d={`M${c + 3.2} 226.4H${c + 4.8}L${c + 4} 234H${c + 2.8}Z`} fill="#7d1222" />
        <rect x={c + 2.6} y="233.4" width="1.6" height="1" rx=".3" fill="#1a0a0d" />
        <path d={`M${c - 2.8} 216.8Q${c + 0.4} 218.8 ${c + 3.6} 216.6`} fill="none" stroke="#c8233b" strokeWidth="1.3" strokeLinecap="round" />
        <rect x={c - 3.4} y="215.7" width="1.7" height="2" rx=".4" fill="#f3cf7a" />
        <path d={`M${c - 16.2} 230.6Q${c - 13.6} 229 ${c - 11} 228.6`} fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" opacity=".75" />
        <path d={`M${c + 3.6} 220Q${c + 4.4} 223 ${c + 3.2} 225.6`} fill="none" stroke="#fff" strokeWidth=".7" strokeLinecap="round" opacity=".55" />
        <circle cx={c - 14} cy="229.6" r=".6" fill="#fff" />
      </g>
    </g>
  )
}

export default function BoothLegs({ pose = 'idle', beat = 0, className = '', style }) {
  const uid = useId().replace(/:/g, '')
  const paint = (n) => `url(#${uid}-${n})`
  const b = beat ? (beat % 2 ? 'a' : 'b') : 'none'

  return (
    <svg className={`bth-legs ${className}`} style={style} viewBox="0 0 162 240" aria-hidden="true" focusable="false"
      data-decor="BoothLegs" data-pose={pose} data-beat={b}>
      <defs>
        <linearGradient id={`${uid}-pants`}>
          <stop offset="0" stopColor="#272a38" /><stop offset=".3" stopColor="#454c61" /><stop offset=".55" stopColor="#59617a" />
          <stop offset=".8" stopColor="#3e4558" /><stop offset="1" stopColor="#232634" />
        </linearGradient>
        <linearGradient id={`${uid}-skin`}>
          <stop offset="0" stopColor="#7e4529" />
          <stop offset=".24" style={{ stopColor: 'var(--color-skin-cinnamon, #b9794a)' }} />
          <stop offset=".5" stopColor="#d7a073" />
          <stop offset=".78" style={{ stopColor: 'var(--color-skin-cinnamon, #b9794a)' }} />
          <stop offset="1" stopColor="#7a4128" />
        </linearGradient>
        <linearGradient id={`${uid}-leather`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5638" /><stop offset=".45" stopColor="#5a3222" /><stop offset="1" stopColor="#2f1a12" />
        </linearGradient>
        <linearGradient id={`${uid}-heel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8a9a" /><stop offset=".45" stopColor="#d9263f" /><stop offset="1" stopColor="#8f1426" />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="#1e0710" stopOpacity=".6" /><stop offset="1" stopColor="#1e0710" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="lg-p lg-him" style={{ transformOrigin: `46px ${SOLE}px` }}>
        <ellipse className="lg-shadow" cx="46" cy={SOLE + 0.8} rx="33" ry="3" fill={paint('shadow')} style={{ transformOrigin: `46px ${SOLE}px` }} />
        <g className="lg-body" style={{ transformOrigin: `46px ${SOLE}px` }}>
          <HimLeg c={30} side="l" paint={paint} />
          <HimLeg c={58} side="r" paint={paint} />
        </g>
      </g>

      <g className="lg-p lg-her" style={{ transformOrigin: `112px ${SOLE}px` }}>
        <ellipse className="lg-shadow" cx="112" cy={SOLE + 0.8} rx="27" ry="2.6" fill={paint('shadow')} style={{ transformOrigin: `112px ${SOLE}px` }} />
        <g className="lg-body" style={{ transformOrigin: `112px ${SOLE}px` }}>
          <HerLeg c={128} side="r" paint={paint} />
          <HerLeg c={104} side="l" paint={paint} />
        </g>
      </g>
    </svg>
  )
}
