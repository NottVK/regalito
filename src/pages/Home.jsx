import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion'
import { config } from '../content/config.js'
import {
  MonioSatinReal, GlobosReales, ConfetiReal, MariquitaReal, SelloCera, EscenaMundo, EscenaCabina, EscenaDetallito,
} from 'src/theme/decor'
import s from './Home.module.css'

const SCENES = { mundo: EscenaMundo, cabina: EscenaCabina, detallito: EscenaDetallito }
// Sello y cinta de cada puerta (por escena).
const SEAL_TONE = { mundo: 'red', cabina: 'gold', detallito: 'pink' }
const TAPE = { mundo: 'tapeDots', cabina: 'tapeLeo', detallito: 'tapeSatin' }
const TILT0 = [-3, 3, -2]
const EASE = [0.22, 1, 0.36, 1]
const MotionLink = motion.create(Link)

// Aparición escalonada (sin movimiento si el sistema pide reducirlo).
const rise = (reduce, delay, y = 22) => ({
  initial: reduce ? false : { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
})

// Una puerta con arco dorado: escena ilustrada, hojas que se abren al entrar,
// placa de papel con título, texto y botón. Se inclina suavemente siguiendo el dedo/ratón.
function Door({ d, index, reduce }) {
  const Scene = SCENES[d.scene] || EscenaMundo
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 180, damping: 18, mass: 0.5 }
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), spring)
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), spring)
  const gx = useTransform(px, (v) => `${(v * 100).toFixed(1)}%`)
  const gy = useTransform(py, (v) => `${(v * 100).toFixed(1)}%`)
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255, 250, 235, .38), transparent 55%)`

  const move = (e) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)))
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)))
  }
  const leave = () => { px.set(0.5); py.set(0.5) }
  const delay = 0.55 + index * 0.16

  return (
    <motion.li
      className={`${s.doorItem} ${s[`door_${d.scene}`] || ''}`}
      initial={reduce ? false : { opacity: 0, y: 46, rotate: TILT0[index % 3] }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.95, delay, ease: EASE }}
    >
      <MotionLink
        to={d.to}
        className={`${s.door} hm-door`}
        aria-label={d.label}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerCancel={leave}
        style={reduce ? undefined : { rotateX, rotateY }}
        whileTap={reduce ? undefined : { scale: 0.97 }}
      >
        <span className={s.arch}>
          <span className={s.window}>
            <Scene />
            <span className={s.innerLight} />
            {!reduce && <motion.span className={s.glare} style={{ backgroundImage: glare }} />}
            {!reduce && (
              <span className={s.leaves}>
                <motion.span className={`${s.leaf} ${s.leafL}`}
                  initial={{ rotateY: 0 }} animate={{ rotateY: -112 }}
                  transition={{ duration: 1.3, delay: delay + 0.55, ease: [0.65, 0, 0.35, 1] }} />
                <motion.span className={`${s.leaf} ${s.leafR}`}
                  initial={{ rotateY: 0 }} animate={{ rotateY: 112 }}
                  transition={{ duration: 1.3, delay: delay + 0.62, ease: [0.65, 0, 0.35, 1] }} />
              </span>
            )}
          </span>
          <SelloCera className={s.seal} label={d.seal} tone={SEAL_TONE[d.scene] || 'red'} />
        </span>

        <span className={`${s.plaque} real-grain`}>
          <span className={`${s.tape} ${s[TAPE[d.scene]] || s.tapeDots}`} />
          <span className={s.tag}>{d.tag}</span>
          <span className={s.doorTitle}>{d.title}</span>
          <span className={s.doorText}>{d.text}</span>
          <span className={s.cta}>
            {d.cta}
            <svg className={s.ctaArrow} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
      </MotionLink>
    </motion.li>
  )
}

export default function Home() {
  const reduce = useReducedMotion()
  const h = config.home

  return (
    <main className={s.page}>
      <div className={s.backdrop} aria-hidden="true">
        <div className={s.spot} />
        <div className={s.bokeh} />
        <div className={`${s.grain} real-grain`} />
      </div>
      <ConfetiReal className={s.confetti} count={20} />
      <div className={s.balloonsL} aria-hidden="true"><GlobosReales set="a" /></div>
      <div className={s.balloonsR} aria-hidden="true"><GlobosReales set="b" /></div>

      <div className={s.inner}>
        <header className={s.head}>
          <motion.div className={s.bow} {...rise(reduce, 0.05, -18)}><MonioSatinReal tone="pink" /></motion.div>
          <motion.p className={s.kicker} {...rise(reduce, 0.15)}>{h.kicker}</motion.p>
          <motion.h1 className={s.title} aria-label={h.title} {...rise(reduce, 0.25, 28)}>
            <span className={s.lead} aria-hidden="true">{h.titleLead}</span>
            <span className={s.name} aria-hidden="true">{config.name}</span>
          </motion.h1>
          <motion.p className={s.sub} {...rise(reduce, 0.4)}>{h.subtitle}</motion.p>
        </header>

        <nav className={s.stage} aria-label={h.doorsLabel}>
          <ul className={s.doors}>
            {h.doors.map((d, k) => <Door key={d.to} d={d} index={k} reduce={reduce} />)}
          </ul>
          <div className={s.bug} aria-hidden="true"><MariquitaReal /></div>
        </nav>

        <motion.p className={s.footer} {...rise(reduce, 1.1, 10)}>
          <span aria-hidden="true">♥</span> {h.footer} <span aria-hidden="true">♥</span>
        </motion.p>
      </div>
    </main>
  )
}
