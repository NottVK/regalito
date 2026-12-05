import { useState, useEffect, useRef, useCallback, useId } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion'
import { config } from '../content/config.js'
import Reveal from '../components/Reveal.jsx'
import Img from '../components/Img.jsx'
import {
  MapaReal, BrujulaReal, MariquitaReal, MonioSatinReal, TelaLeopardo, SombreroPaja,
  OlasReales, GlobosReales, ConfetiReal, SelloCera,
} from 'src/theme/decor'
import s from './Mundo.module.css'

// Decoración realista que acompaña a cada parada (clave `decor` en config.js).
const DECOR = {
  mapa: () => <MapaReal />,
  mariquita: () => <MariquitaReal />,
  mono: () => <MonioSatinReal tone="pink" />,
  leopardo: () => <TelaLeopardo />,
  sombrero: () => <SombreroPaja />,
  globos: () => <GlobosReales set="a" />,
}
const TAPES = ['tapePink', 'tapeDots', 'tapeGold']

// Borde de papel rasgado (polígono determinista).
const TORN = (() => {
  const pts = ['0% 100%']
  for (let i = 0; i <= 40; i++) {
    const y = 30 + Math.abs(Math.sin(i * 2.3) * 45 + Math.sin(i * 5.1) * 25)
    pts.push(`${(i * 2.5).toFixed(1)}% ${y.toFixed(0)}%`)
  }
  pts.push('100% 100%')
  return `polygon(${pts.join(',')})`
})()

function Parallax({ children, from = -40, to = 40, className, style }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [from, to])
  return <motion.div ref={ref} style={{ ...style, y }} className={className}>{children}</motion.div>
}

// Tramo de la ruta dorada (punteado) que se dibuja al entrar en pantalla.
function RouteLine({ from, to, height = 92, className = '' }) {
  const ref = useRef(null)
  const [w, setW] = useState(340)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const ro = new ResizeObserver(([e]) => setW(Math.max(1, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const x1 = (from / 100) * w
  const x2 = (to / 100) * w
  const h = height
  const d = `M${x1} 4 C${x1} ${h * 0.55} ${x2} ${h * 0.45} ${x2} ${h - 6}`
  const id = `route${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <div ref={ref} className={`${s.route} ${className}`} style={{ height: h }} aria-hidden="true">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4d27a" />
            <stop offset="1" stopColor="#b9831f" />
          </linearGradient>
          <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
            <motion.path
              d={d} fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 1.3, ease: [0.4, 0, 0.2, 1] }}
            />
          </mask>
        </defs>
        <g mask={`url(#${id}-m)`}>
          <path d={d} fill="none" stroke="#7a4d10" strokeOpacity=".28" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 11" transform="translate(1.5 2.5)" />
          <path d={d} fill="none" stroke={`url(#${id}-g)`} strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 11" />
        </g>
        <circle cx={x2} cy={h - 6} r="4.5" fill="#d7263d" stroke="#fff4e0" strokeWidth="1.5" />
      </svg>
    </div>
  )
}

// La X pintada con pincel al final de la ruta.
function PaintedX() {
  return (
    <svg className={s.xMark} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <filter id="brush-x" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d" />
          <feDropShadow in="d" dx="1" dy="3" stdDeviation="2" floodColor="#4a0b10" floodOpacity=".35" />
        </filter>
        <linearGradient id="brush-xg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ef4a55" />
          <stop offset=".6" stopColor="#c41b2c" />
          <stop offset="1" stopColor="#8c0d1b" />
        </linearGradient>
      </defs>
      <g filter="url(#brush-x)" stroke="url(#brush-xg)" strokeLinecap="round" fill="none">
        <path d="M24 26 C46 48 70 72 96 96" strokeWidth="15" />
        <path d="M96 22 C74 46 50 70 26 98" strokeWidth="13" />
      </g>
    </svg>
  )
}

function Stop({ item, index, onOpen }) {
  const flip = index % 2 === 1
  const reduce = useReducedMotion()
  const Decor = DECOR[item.decor] || DECOR.mapa
  const enter = (x, r = 0) => (reduce ? false : { opacity: 0, x, y: 30, rotate: r })
  return (
    <li className={`${s.stop} ${flip ? s.flip : ''}`}>
      {index > 0 && <RouteLine from={flip ? 72 : 28} to={flip ? 20 : 80} />}
      <div className={s.stopGrid}>
        <motion.div
          className={s.photoCol}
          initial={enter(flip ? 40 : -40, flip ? 6 : -6)}
          whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <button type="button" className={s.polaroid} onClick={onOpen} aria-label={`Ver foto en grande: ${item.alt}`}>
            <span className={`${s.tape} ${s[TAPES[index % TAPES.length]]}`} aria-hidden="true" />
            <span className={s.photo}><Img src={item.photo} alt={item.alt} /></span>
            <span className={s.tag}>{item.tag}</span>
          </button>
          <SelloCera className={s.seal} label={String(index + 1)} tone={index % 3 === 2 ? 'gold' : 'red'} />
        </motion.div>

        <div className={`${s.sideCol} ${s[`d_${item.decor}`] || ''}`}>
          <Parallax from={-14} to={18} className={s.decor}>
            <div className="real-float" style={{ animationDelay: `${-index * 1.3}s` }}><Decor /></div>
          </Parallax>
          {item.note && (
            <Reveal delay={0.25} className={s.note}>
              <span>{item.note}</span>
              <svg className={s.arrow} viewBox="0 0 60 40" aria-hidden="true">
                <path d="M54 6 C40 4 22 10 12 30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M6 22 L12 31 L21 26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Reveal>
          )}
        </div>

        <motion.article
          className={s.card}
          initial={enter(flip ? -30 : 30)}
          whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className={s.cardKicker}><span aria-hidden="true">✦</span> Parada {index + 1}</p>
          <h3 className={s.cardTitle}>{item.title}</h3>
          <p className={s.cardText}>{item.text}</p>
        </motion.article>
      </div>
    </li>
  )
}

function Lightbox({ item, onClose, onNav }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose, onNav])
  return (
    <motion.div className={s.lb} role="dialog" aria-modal="true" aria-label={item.caption}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <button type="button" className={s.lbClose} onClick={onClose} aria-label="Cerrar">✕</button>
      <button type="button" className={`${s.lbNav} ${s.prev}`} onClick={(e) => { e.stopPropagation(); onNav(-1) }} aria-label="Anterior">‹</button>
      <motion.div className={s.lbBody} onClick={(e) => e.stopPropagation()}
        key={item.src} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35 }}>
        <div className={s.lbImg}><Img src={item.src} alt={item.alt} eager /></div>
        <p>{item.caption}</p>
      </motion.div>
      <button type="button" className={`${s.lbNav} ${s.next}`} onClick={(e) => { e.stopPropagation(); onNav(1) }} aria-label="Siguiente">›</button>
    </motion.div>
  )
}

export default function Mundo() {
  const m = config.mundo
  const r = m.recorrido
  const [open, setOpen] = useState(null)
  const photos = r.items.map((it) => ({ src: it.photo, alt: it.alt, caption: it.title }))
  const nav = useCallback((d) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length])
  const close = useCallback(() => setOpen(null), [])
  const lastFlip = (r.items.length - 1) % 2 === 1

  return (
    <main className={s.page}>
      {/* 1. HERO */}
      <section className={s.hero}>
        <div className={s.heroBokeh} aria-hidden="true" />
        <div className={`${s.heroGrain} real-grain`} aria-hidden="true" />
        <ConfetiReal className={s.heroConfetti} count={22} />
        <Parallax className={s.balloonsL} from={30} to={-70}><GlobosReales set="a" /></Parallax>
        <Parallax className={s.balloonsR} from={40} to={-110}><GlobosReales set="b" /></Parallax>
        <div className={s.heroInner}>
          <Reveal className={s.heroBow}><MonioSatinReal tone="pink" /></Reveal>
          <Reveal delay={0.1} className={s.kicker}><span>{m.hero.kicker}</span></Reveal>
          <Reveal delay={0.2} as="h1" className={s.name}>{config.name}</Reveal>
          <Reveal delay={0.3}><p className={s.phrase}>{m.hero.phrase}</p></Reveal>
          <Reveal delay={0.5} className={s.scrollHint}>{m.hero.scroll} <span aria-hidden="true">↓</span></Reveal>
        </div>
        <MariquitaReal className={s.heroBug} />
      </section>

      {/* 2. RECORRIDO: una sola ruta con fotos, textos y decoraciones mezcladas */}
      <section className={s.journey} aria-labelledby="recorrido-title">
        <div className={s.tornWrap} aria-hidden="true"><div className={s.torn} style={{ clipPath: TORN }} /></div>
        <div className={`${s.parchment} real-grain`} aria-hidden="true" />
        <div className={s.jInner}>
          <header className={s.jHead}>
            <Parallax from={-14} to={22} className={s.compassWrap}><BrujulaReal /></Parallax>
            <Reveal className={s.jKicker}>{r.kicker}</Reveal>
            <Reveal as="h2" delay={0.1} className={s.jTitle}><span id="recorrido-title">{r.title}</span></Reveal>
            <Reveal delay={0.2}><p className={s.jSub}>{r.subtitle}</p></Reveal>
          </header>
          <RouteLine from={50} to={80} height={70} />
          <ol className={s.stops}>
            {r.items.map((it, k) => <Stop key={it.photo + k} item={it} index={k} onOpen={() => setOpen(k)} />)}
          </ol>
          <div className={s.finale}>
            <RouteLine from={lastFlip ? 28 : 72} to={50} height={90} />
            <Reveal className={s.xWrap}><PaintedX /></Reveal>
            <Reveal as="p" delay={0.1} className={s.finTitle}>{r.final.title}</Reveal>
            <Reveal as="p" delay={0.25} className={s.finText}>{r.final.text}</Reveal>
          </div>
        </div>
        <OlasReales className={s.jWaves} height={150} />
      </section>

      {/* 3. CIERRE */}
      <section className={s.close}>
        <div className={s.closeStars} aria-hidden="true" />
        <ConfetiReal className={s.closeConfetti} count={18} />
        <div className={s.closeInner}>
          <Reveal className={s.closeBow}><MonioSatinReal tone="red" /></Reveal>
          <Reveal as="h2" delay={0.1} className={s.closeTitle}>{m.cierre.title}</Reveal>
          <Reveal delay={0.2} className={`${s.letter} real-grain`}>
            <p>{m.cierre.message}</p>
            <p className={s.sign}>{m.cierre.signature} <span aria-hidden="true">♥</span></p>
            <SelloCera className={s.letterSeal} label="V" tone="red" />
          </Reveal>
          <Reveal delay={0.3} className={s.cta}>
            <Link to="/cabina" className={s.btn}>{m.cierre.toBooth}</Link>
          </Reveal>
        </div>
      </section>

      <AnimatePresence>
        {open !== null && <Lightbox item={photos[open]} onClose={close} onNav={nav} />}
      </AnimatePresence>
    </main>
  )
}
