import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { config, isBirthdayToday } from '../content/config.js'
import { GlobosReales, ConfetiReal, OlasReales } from 'src/theme/decor'
import IntroHero from './IntroHeroes.jsx'
import s from './Intro.module.css'

const STEP_MS = 2000
const LOAD_MS = 2200

const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}
// Partículas de luz desenfocadas (bokeh) que suben despacio.
const BOKEH = Array.from({ length: 16 }, (_, i) => ({
  left: `${(rnd(i, 1) * 100).toFixed(1)}%`,
  size: `${Math.round(8 + rnd(i, 2) * 38)}px`,
  dur: `${(10 + rnd(i, 3) * 12).toFixed(1)}s`,
  delay: `${(-rnd(i, 4) * 20).toFixed(1)}s`,
  blur: `${(rnd(i, 5) * 4).toFixed(1)}px`,
  op: (0.25 + rnd(i, 6) * 0.5).toFixed(2),
}))
const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  left: `${(4 + rnd(i, 7) * 92).toFixed(1)}%`,
  top: `${(6 + rnd(i, 8) * 70).toFixed(1)}%`,
  delay: `${(-rnd(i, 9) * 3).toFixed(2)}s`,
  scale: (0.5 + rnd(i, 10) * 0.9).toFixed(2),
}))

// Texto que aparece palabra por palabra con desenfoque.
function Words({ text, className, reduce }) {
  return (
    <h1 className={className} aria-label={text}>
      {text.split(' ').map((w, k) => (
        <motion.span key={k} aria-hidden="true" className={s.word}
          initial={{ opacity: 0, y: reduce ? 0 : 14, filter: reduce ? 'none' : 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: reduce ? 0.01 : 0.45, delay: reduce ? 0 : 0.08 + k * 0.07, ease: [0.2, 0.7, 0.2, 1] }}>
          {w}
        </motion.span>
      ))}
    </h1>
  )
}

// Fondo por variante: luces, textura y escena (cielo y mar / telón y foco).
function Backdrop({ variant }) {
  return (
    <div className={s.bg} aria-hidden="true">
      <div className={s.glowA} />
      <div className={s.glowB} />
      {(variant === 'home' || variant === 'detallito') && <div className={s.pattern} />}
      {variant === 'mundo' && (
        <>
          <div className={s.sun} />
          <div className={s.cloud} style={{ top: '9%', '--d': '46s', '--o': '-8s', '--sc': 1 }} />
          <div className={s.cloud} style={{ top: '22%', '--d': '64s', '--o': '-30s', '--sc': 0.7 }} />
          <div className={s.cloud} style={{ top: '4%', '--d': '80s', '--o': '-55s', '--sc': 0.55 }} />
          <div className={s.sea}><OlasReales height="100%" /></div>
        </>
      )}
      {variant === 'cabina' && (
        <>
          <div className={s.spot} />
          <div className={`${s.curtain} ${s.curtainL}`} />
          <div className={`${s.curtain} ${s.curtainR}`} />
          <div className={s.valance} />
          <div className={s.floor} />
        </>
      )}
      <div className={s.bokeh}>
        {BOKEH.map((b, k) => (
          <i key={k} style={{ left: b.left, width: b.size, height: b.size, '--dur': b.dur, '--delay': b.delay, '--blur': b.blur, '--op': b.op }} />
        ))}
      </div>
      <div className={`${s.grain} real-grain`} />
      <div className={s.vignette} />
    </div>
  )
}

// variant: home | mundo | cabina | detallito
export default function Intro({ variant = 'home', onDone }) {
  const reduce = useReducedMotion()
  const v = config.intro.variants[variant] ?? config.intro.variants.home
  // índice 0 = barra de carga, 1..n = mensajes, n+1 = mensaje final
  const last = v.steps.length + 1
  const [i, setI] = useState(0)
  const [progress, setProgress] = useState(0)

  const finalText = useMemo(
    () => (isBirthdayToday() ? config.intro.finalToday : config.intro.finalOther),
    [],
  )

  // Barra de carga
  useEffect(() => {
    if (i !== 0) return
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / LOAD_MS)
      setProgress(p)
      if (p < 1) raf = requestAnimationFrame(tick)
      else setI(1)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i])

  // Mensajes progresivos (el último NO avanza solo)
  useEffect(() => {
    if (i < 1 || i >= last) return
    const t = setTimeout(() => setI((n) => n + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [i, last])

  const isFinal = i === last
  const phase = i === 0 ? 'load' : isFinal ? 'final' : 'steps'
  const enter = () => isFinal && onDone()
  const dur = reduce ? 0.01 : 0.55
  const ease = [0.22, 0.8, 0.24, 1]
  // progreso global (carga + mensajes) para el héroe
  const overall = i === 0 ? progress * 0.4 : Math.min(1, 0.4 + (i / last) * 0.6)

  return (
    <div
      className={`${s.root} ${s[variant] ?? ''}`}
      onClick={enter}
      role="dialog"
      aria-live="polite"
      aria-label="Pantalla de bienvenida"
      data-phase={phase}
    >
      <Backdrop variant={variant} />

      <button
        type="button"
        className={s.skip}
        onClick={(e) => { e.stopPropagation(); onDone() }}
      >
        {config.intro.skipLabel}
      </button>

      <div className={s.stage}>
        <IntroHero variant={variant} phase={phase} step={i} progress={overall} />

        <div className={s.panel}>
          <AnimatePresence mode="wait">
            {i === 0 && (
              <motion.div key="load" className={s.card}
                initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.98 }} transition={{ duration: dur, ease }}>
                <Words text={v.loading} className={s.msg} reduce={reduce} />
                <div className={s.bar} role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div className={s.fill} style={{ width: `${Math.max(4, progress * 100)}%` }} />
                </div>
                <span className={s.pct}>{Math.round(progress * 100)}%</span>
              </motion.div>
            )}

            {i > 0 && i < last && (
              <motion.div key={`s${i}`} className={s.card}
                initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 1.02 }} transition={{ duration: dur, ease }}>
                <Words text={v.steps[i - 1]} className={s.msg} reduce={reduce} />
                <div className={s.dots} aria-hidden="true">
                  {v.steps.map((_, k) => <span key={k} className={k < i ? s.on : ''} />)}
                </div>
              </motion.div>
            )}

            {isFinal && (
              <motion.div key="final" className={`${s.card} ${s.final}`}
                initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={reduce ? { duration: 0.01 } : { type: 'spring', stiffness: 170, damping: 16 }}>
                <Words text={finalText} className={`${s.msg} ${s.big}`} reduce={reduce} />
                <motion.p className={s.sub} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.6 }}>
                  {config.intro.finalSub}
                </motion.p>
                <motion.button type="button" className={s.enter} onClick={(e) => { e.stopPropagation(); onDone() }}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.8, duration: dur }}>
                  <span>{config.intro.enterLabel}</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {isFinal && (
        <div className={s.party} aria-hidden="true">
          <motion.div className={`${s.balloons} ${s.balloonsL}`} initial={{ y: '60vh', opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ duration: reduce ? 0.01 : 1.6, ease }}>
            <GlobosReales set="a" />
          </motion.div>
          <motion.div className={`${s.balloons} ${s.balloonsR}`} initial={{ y: '70vh', opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ duration: reduce ? 0.01 : 1.9, delay: reduce ? 0 : 0.15, ease }}>
            <GlobosReales set="b" />
          </motion.div>
          <ConfetiReal count={34} />
          {SPARKS.map((p, k) => (
            <i key={k} className={s.spark} style={{ left: p.left, top: p.top, animationDelay: p.delay, '--sc': p.scale }} />
          ))}
        </div>
      )}
    </div>
  )
}
