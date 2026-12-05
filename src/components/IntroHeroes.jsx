import { motion, useReducedMotion } from 'framer-motion'
import { useSvgId } from '../theme/decor/real/shared.jsx'
import { MonioSatinReal, BrujulaReal, MariquitaReal } from 'src/theme/decor'
import s from './Intro.module.css'

const stops = (list) => list.map(([o, c, op], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={op ?? 1} />)

// Caja de regalo con papel nacarado, cinta de satén y tapa que se abre al final.
function GiftBox({ open, progress }) {
  const id = useSvgId('gift')
  const reduce = useReducedMotion()
  const u = (k) => `url(#${id}-${k})`
  return (
    <div className={s.gift}>
      <svg viewBox="0 0 240 240" className={s.heroSvg} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-front`} x1="0" x2="1">
            {stops([[0, '#b8436d'], [.12, '#ef7aa6'], [.4, '#ffb3cd'], [.62, '#ff93b9'], [.88, '#d9578a'], [1, '#9d2f58']])}
          </linearGradient>
          <linearGradient id={`${id}-frontV`} x1="0" y1="0" x2="0" y2="1">
            {stops([[0, '#5a0f2c', .45], [.18, '#5a0f2c', 0], [.8, '#5a0f2c', 0], [1, '#5a0f2c', .35]])}
          </linearGradient>
          <linearGradient id={`${id}-lidTop`} x1="0" y1="0" x2="1" y2="1">
            {stops([[0, '#ffe3ee'], [.35, '#ffc2d8'], [.7, '#ff9bbf'], [1, '#e66e9b']])}
          </linearGradient>
          <linearGradient id={`${id}-lidFront`} x1="0" x2="1">
            {stops([[0, '#a93762'], [.15, '#f585ae'], [.42, '#ffc4d9'], [.65, '#ff9cc0'], [.9, '#cf4f82'], [1, '#8f264e']])}
          </linearGradient>
          <linearGradient id={`${id}-ribbon`} x1="0" x2="1">
            {stops([[0, '#6d0b1a'], [.2, '#c2182f'], [.42, '#ff6e7c'], [.52, '#ffd2d6'], [.62, '#f0404f'], [.85, '#a4101f'], [1, '#5c0714']])}
          </linearGradient>
          <linearGradient id={`${id}-ribbonH`} x1="0" y1="0" x2="0" y2="1">
            {stops([[0, '#ff8d97'], [.35, '#e2283c'], [.7, '#a10f22'], [1, '#6a0816']])}
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="50%" cy="100%" r="80%">
            {stops([[0, '#fff8d6'], [.35, '#ffe08a', .85], [1, '#ffcf5a', 0]])}
          </radialGradient>
          <radialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
            {stops([[0, '#3a0716', .55], [1, '#3a0716', 0]])}
          </radialGradient>
          <pattern id={`${id}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2.2" fill="#fff" opacity=".35" />
            <circle cx="12" cy="12" r="1.4" fill="#fff" opacity=".25" />
          </pattern>
          <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id={`${id}-drop`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#4a0a20" floodOpacity=".35" />
          </filter>
        </defs>

        <ellipse cx="120" cy="218" rx="92" ry="12" fill={u('shadow')} />

        {/* luz que sale de la caja al abrirse */}
        <motion.g initial={false} animate={{ opacity: open ? 1 : 0, scaleY: open ? 1 : 0.3 }}
          style={{ transformOrigin: '120px 122px' }} transition={{ duration: reduce ? 0 : 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
          <path d="M58 122 L20 -10 H220 L182 122 Z" fill={u('glow')} opacity=".85" filter={u('soft')} />
        </motion.g>

        {/* cuerpo */}
        <g filter={u('drop')}>
          <path d="M52 122 H188 V204 Q188 212 180 212 H60 Q52 212 52 204 Z" fill={u('front')} />
          <path d="M52 122 H188 V204 Q188 212 180 212 H60 Q52 212 52 204 Z" fill={u('dots')} />
          <path d="M52 122 H188 V204 Q188 212 180 212 H60 Q52 212 52 204 Z" fill={u('frontV')} />
          <rect x="108" y="122" width="24" height="90" fill={u('ribbon')} />
          <path d="M60 128 C64 160 62 186 60 206" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" filter={u('soft')} />
        </g>
      </svg>

      {/* tapa: capa HTML aparte (evita foreignObject, que falla en Safari) */}
      <motion.div className={s.giftLid} initial={false}
        animate={open ? { y: '-24%', rotate: -14, x: '-4%' } : { y: ['0%', `${-1.5 - progress * 1.5}%`, '0%'], rotate: 0, x: '0%' }}
        transition={open
          ? { type: 'spring', stiffness: 120, damping: 11 }
          : { duration: 1.6, repeat: reduce ? 0 : Infinity, ease: 'easeInOut' }}>
        <svg viewBox="0 0 240 240" className={s.heroSvg} aria-hidden="true">
          <path d="M58 92 H182 L198 108 H42 Z" fill={u('lidTop')} />
          <path d="M108 92 H132 L136 108 H104 Z" fill={u('ribbonH')} />
          <path d="M58 92 H182 L184 94 H60 Z" fill="#fff" opacity=".55" />
          <path d="M42 108 H198 V128 Q198 132 194 132 H46 Q42 132 42 128 Z" fill={u('lidFront')} />
          <path d="M42 108 H198 V128 Q198 132 194 132 H46 Q42 132 42 128 Z" fill={u('dots')} />
          <rect x="104" y="108" width="32" height="24" fill={u('ribbon')} />
          <path d="M44 110 H196" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
        </svg>
        <div className={s.giftBow}><MonioSatinReal tone="red" still={!!reduce} /></div>
      </motion.div>
    </div>
  )
}

// Cámara instantánea retro: cuero, cromado, lente con reflejos y flash que dispara.
function Camera({ shot }) {
  const id = useSvgId('cam')
  const reduce = useReducedMotion()
  const u = (k) => `url(#${id}-${k})`
  return (
    <svg viewBox="0 0 240 200" className={s.heroSvg} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          {stops([[0, '#fff8ec'], [.25, '#f6e7cf'], [.75, '#e3cba5'], [1, '#b99c70']])}
        </linearGradient>
        <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="0" y2="1">
          {stops([[0, '#ffffff'], [.3, '#cfd3d8'], [.5, '#7d838c'], [.55, '#e9ecef'], [1, '#8a9098']])}
        </linearGradient>
        <pattern id={`${id}-leather`} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#d7263d" />
          <circle cx="3" cy="3" r="1.2" fill="#9b0f22" opacity=".55" />
          <circle cx="0" cy="0" r=".9" fill="#ff6070" opacity=".35" />
        </pattern>
        <linearGradient id={`${id}-leatherShade`} x1="0" y1="0" x2="0" y2="1">
          {stops([[0, '#fff', .25], [.4, '#fff', 0], [1, '#000', .35]])}
        </linearGradient>
        <radialGradient id={`${id}-lens`} cx="42%" cy="38%" r="62%">
          {stops([[0, '#5d6fa8'], [.25, '#1f2a4d'], [.6, '#0a0d18'], [.85, '#2b1835'], [1, '#05050a']])}
        </radialGradient>
        <radialGradient id={`${id}-flash`} cx="50%" cy="50%" r="50%">
          {stops([[0, '#ffffff'], [.3, '#fffbe6', .95], [1, '#ffe7a8', 0]])}
        </radialGradient>
        <radialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
          {stops([[0, '#000', .6], [1, '#000', 0]])}
        </radialGradient>
        <filter id={`${id}-drop`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity=".5" />
        </filter>
        <filter id={`${id}-b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter>
      </defs>

      <ellipse cx="120" cy="186" rx="96" ry="9" fill={u('shadow')} />

      <g filter={u('drop')}>
        {/* cuerpo */}
        <rect x="26" y="52" width="188" height="124" rx="22" fill={u('body')} />
        <rect x="26" y="96" width="188" height="66" fill={u('leather')} />
        <rect x="26" y="96" width="188" height="66" fill={u('leatherShade')} />
        <path d="M26 96 H214 M26 162 H214" stroke="#fff4e0" strokeWidth="1.2" strokeDasharray="3 3" opacity=".7" />
        <rect x="30" y="55" width="180" height="6" rx="3" fill="#fff" opacity=".6" />
        {/* visor y flash */}
        <rect x="40" y="62" width="40" height="24" rx="6" fill={u('chrome')} />
        <rect x="44" y="66" width="32" height="16" rx="4" fill="#20263a" />
        <path d="M47 68 L58 68 L50 80 L46 80Z" fill="#fff" opacity=".35" />
        <rect x="160" y="60" width="44" height="28" rx="6" fill={u('chrome')} />
        <rect x="164" y="64" width="36" height="20" rx="4" fill="#f3f1ea" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${167 + i * 7} 66 v16`} stroke="#c9c4b5" strokeWidth="1.5" />)}
        {/* disparador */}
        <rect x="104" y="40" width="30" height="14" rx="5" fill="#d7263d" />
        <rect x="108" y="42" width="14" height="3" rx="1.5" fill="#fff" opacity=".5" />
        {/* lente */}
        <circle cx="120" cy="122" r="48" fill={u('chrome')} />
        <circle cx="120" cy="122" r="42" fill="#1b1b1f" />
        <circle cx="120" cy="122" r="38" fill={u('chrome')} opacity=".9" />
        <circle cx="120" cy="122" r="33" fill={u('lens')} />
        <circle cx="120" cy="122" r="22" fill="none" stroke="#6b78c9" strokeOpacity=".35" strokeWidth="2" />
        <circle cx="120" cy="122" r="12" fill="#04040a" />
        <ellipse cx="108" cy="108" rx="10" ry="6" transform="rotate(-35 108 108)" fill="#fff" opacity=".75" filter={u('b')} />
        <circle cx="132" cy="134" r="3" fill="#ff9cc0" opacity=".7" />
        <path d="M96 140 A30 30 0 0 0 140 146" stroke="#c38bff" strokeOpacity=".35" strokeWidth="3" fill="none" />
      </g>

      {/* destello del flash (se repite en cada paso) */}
      <motion.g key={shot} initial={{ opacity: reduce ? 0 : 1, scale: 0.4 }} animate={{ opacity: 0, scale: 1.8 }}
        transition={{ duration: 0.9, ease: 'easeOut' }} style={{ transformOrigin: '182px 74px' }}>
        <circle cx="182" cy="74" r="44" fill={u('flash')} />
        <path d="M182 30 V118 M138 74 H226" stroke="#fff" strokeWidth="2" opacity=".8" />
      </motion.g>
    </svg>
  )
}

// Héroe persistente de cada variante (no se desmonta entre pasos para que la animación sea continua).
export default function IntroHero({ variant, phase, step, progress }) {
  const reduce = useReducedMotion()
  const open = phase === 'final'
  const loop = (t) => ({ duration: t, repeat: reduce ? 0 : Infinity, ease: 'easeInOut' })
  if (variant === 'mundo') {
    return (
      <div className={`${s.hero} ${s.heroMundo}`} data-phase={phase}>
        <span className={s.heroHalo} />
        <span className={s.heroRing} />
        <motion.div className={s.heroObj}
          animate={open ? { rotate: [0, -8, 6, 0], scale: [1, 1.08, 1] } : { y: [0, -6, 0] }}
          transition={open ? { duration: reduce ? 0 : 1.2 } : loop(3.6)}>
          <BrujulaReal />
        </motion.div>
      </div>
    )
  }
  if (variant === 'cabina') {
    return (
      <div className={`${s.hero} ${s.heroCabina}`} data-phase={phase}>
        <span className={s.heroHalo} />
        <motion.div className={s.heroObj} animate={{ y: [0, -5, 0], rotate: [-1, 1, -1] }} transition={loop(4)}>
          <Camera shot={`${phase}-${step}`} />
        </motion.div>
        <div className={s.heroBug}><MariquitaReal /></div>
      </div>
    )
  }
  return (
    <div className={`${s.hero} ${s.heroHome}`} data-phase={phase}>
      <span className={s.heroHalo} />
      <div className={s.heroObj}><GiftBox open={open} progress={progress} /></div>
    </div>
  )
}
