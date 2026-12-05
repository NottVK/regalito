import { DecorSlot, useSvgId } from './shared.jsx'

// Perfil de ola trocoidal (crestas agudas, valles suaves), periódico cada 200 unidades.
function wave(base, amp, phase = 0, bottom = 220) {
  const pts = []
  for (let x = 0; x <= 1600; x += 8) {
    const t = ((x / 200) * Math.PI * 2) + phase
    const crest = Math.pow((1 + Math.cos(t)) / 2, 3.2)
    const y = base - amp * crest + Math.sin(t * 2 + 1) * amp * 0.08
    pts.push(`${x} ${y.toFixed(1)}`)
  }
  return { line: `M${pts.join(' L')}`, area: `M${pts.join(' L')} L1600 ${bottom} L0 ${bottom}Z` }
}

const LAYERS = [
  { w: wave(74, 26, 0.8), g: ['#9ee0ea', '#4fb3cf', '#2b86ab'], foam: 1.8, op: 0.5, cls: 'l1' },
  { w: wave(110, 32, 2.4), g: ['#3aa3c9', '#1d78a2', '#0f4f72'], foam: 2.4, op: 0.6, cls: 'l2' },
  { w: wave(148, 36, 4.2), g: ['#1f7fa9', '#0d4d6f', '#0a2f45'], foam: 3.2, op: 0.75, cls: 'l3' },
]
const GLINTS = [[12, 52], [38, 38], [64, 66], [86, 48], [28, 80], [76, 84]]

function Layer({ layer, id }) {
  const u = (k) => `url(#${id}-${k})`
  return (
    <svg className={`real-wave-layer ${layer.cls}`} viewBox="0 0 1600 220" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".25" stopColor={layer.g[0]} />
          <stop offset=".6" stopColor={layer.g[1]} />
          <stop offset="1" stopColor={layer.g[2]} />
        </linearGradient>
        <filter id={`${id}-foam`} x="-2%" y="-40%" width="104%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency=".09 .25" numOctaves="3" seed="12" stitchTiles="stitch" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -2.6 1.75" result="specks" />
          <feComposite in="specks" in2="SourceGraphic" operator="in" result="s" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.4" result="soft" />
          <feMerge><feMergeNode in="soft" /><feMergeNode in="s" /></feMerge>
        </filter>
        <filter id={`${id}-glow`} x="-2%" y="-60%" width="104%" height="220%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id={`${id}-tex`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .08" numOctaves="3" seed="3" stitchTiles="stitch" result="n" />
          <feDiffuseLighting in="n" surfaceScale="3" lightingColor="#fff" result="l"><feDistantLight azimuth="270" elevation="48" /></feDiffuseLighting>
          <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1=".6" k2="0" k3=".5" k4="0" result="t" />
          <feComposite in="t" in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      <path d={layer.w.area} fill={u('g')} filter={u('tex')} />
      <path d={layer.w.line} fill="none" stroke="#c9f4f8" strokeOpacity=".35" strokeWidth={layer.foam * 6} filter={`url(#${id}-glow)`} transform="translate(0 6)" />
      <path d={layer.w.line} fill="none" stroke="#f4fdff" strokeOpacity={layer.op} strokeWidth={layer.foam} filter={u('foam')} />
    </svg>
  )
}

// Mar en capas con degradados de profundidad, espuma texturizada y destellos de sol.
// Cada capa es un SVG propio que se desplaza con transform (fluido en celulares).
export default function OlasReales({ className = '', style, height = 150 }) {
  const id = useSvgId('sea')
  return (
    <DecorSlot name="olas" className={`real-waves ${className}`} style={{ height, ...style }} imgClassName="real-waves-img">
      {LAYERS.map((l, i) => <Layer key={l.cls} layer={l} id={`${id}-${i}`} />)}
      <span className="real-wave-glints">
        {GLINTS.map(([x, y], i) => (
          <i key={i} className="real-glint" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.8}s` }} />
        ))}
      </span>
    </DecorSlot>
  )
}
