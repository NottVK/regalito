import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { config } from '../content/config.js'
import { asset } from '../lib/asset.js'
import { ConfetiReal, GlobosReales, MonioSatinReal, SelloCera, Sparkles } from 'src/theme/decor'
import s from './Detallito.module.css'

/*
 * Detallito: un video ("valen") que se puede ver UNA sola vez.
 *
 * Cuándo cuenta como visto (localStorage, clave STORE_KEY):
 * - Al EMPEZAR a reproducirse (evento `playing`) se guarda { status: 'started', t } y desde ahí
 *   ya no se puede volver a empezar. Mientras se ve se guarda cada segundo la posición más
 *   avanzada `t`, y el video NO deja retroceder (ni con los controles nativos del móvil).
 * - Si recarga, se cae la conexión o sale a mitad, NO pierde el detalle: al volver ve
 *   "Seguir viendo" y continúa desde `t` (nunca desde el principio). Así no se puede re-ver
 *   infinitamente: cada recarga solo continúa hacia adelante.
 * - Al TERMINAR (`ended`) se guarda { status: 'seen' }: estado final "Ya viste tu detallito ✦".
 *   En ese estado el <video> no se monta (el archivo ni se pide).
 *
 * Reiniciar (para pruebas), igual que en la cabina:
 *   · abre  /#/detallito?reset=1   (también vale /?reset=1#/detallito), o
 *   · en la consola del navegador:  vaalDetallitoReset()
 */
const STORE_KEY = 'vaal-detallito-v1'
const EASE = [0.22, 1, 0.36, 1]

// ---------- estado guardado ----------
function wantsReset() {
  if (typeof window === 'undefined') return false
  const q = window.location.search + '&' + (window.location.hash.split('?')[1] || '')
  return /(^|[?&])reset=1(&|$)/.test(q)
}
function load() {
  try {
    if (wantsReset()) { localStorage.removeItem(STORE_KEY); return null }
    const d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (d?.status === 'seen') return { status: 'seen' }
    if (d?.status === 'started') return { status: 'started', t: Math.max(0, Number(d.t) || 0) }
    return null
  } catch { return null }
}
// Mientras se reinicia no se guarda nada (al recargar, el reproductor guarda su posición al salir).
let resetting = false
function resetAndReload() {
  resetting = true
  try { localStorage.removeItem(STORE_KEY) } catch { /* nada */ }
  window.location.reload()
}
function save(data) {
  if (resetting) return
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ ...data, at: new Date().toISOString() })) } catch { /* sin almacenamiento */ }
}
if (typeof window !== 'undefined') {
  window.vaalDetallitoReset = resetAndReload
}

const fmt = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) sec = 0
  const m = Math.floor(sec / 60)
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
}

const Icon = {
  back: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  play: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>,
  pause: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.3" fill="currentColor" /><rect x="13.8" y="5" width="4.2" height="14" rx="1.3" fill="currentColor" /></svg>,
  sound: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  muted: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M16 9.5l5 5m0-5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  exitFull: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  star: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c1.2 6.4 3.8 9 10.2 10.2C15.8 12.4 13.2 15 12 21.4 10.8 15 8.2 12.4 1.8 11.2 8.2 10 10.8 7.4 12 1Z" fill="currentColor" /></svg>,
  home: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

// ---------- confeti de celebración (una ráfaga al terminar) ----------
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
const BURST = Array.from({ length: 46 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2
  const d = 120 + rnd(i, 2) * 260
  return {
    x: Math.cos(a) * d, y: Math.sin(a) * d * 0.75 - 80, fall: 260 + rnd(i, 3) * 260,
    rot: (rnd(i, 4) - 0.5) * 900, delay: rnd(i, 5) * 0.25, dur: 2.4 + rnd(i, 6) * 1.4,
    w: 6 + rnd(i, 7) * 6, h: i % 4 === 0 ? 6 + rnd(i, 7) * 6 : 12 + rnd(i, 8) * 8, round: i % 4 === 0,
    c: ['#e9b44c', '#ff8fb8', '#fff4e0', '#d7263d', '#f7d983', '#ffc4d6'][i % 6],
  }
})
function Burst() {
  return (
    <div className={s.burst} aria-hidden="true">
      {BURST.map((p, i) => (
        <motion.i key={i}
          style={{ width: p.w, height: p.h, background: p.c, borderRadius: p.round ? '50%' : 2 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: [0, p.x, p.x * 1.1], y: [0, p.y, p.y + p.fall], opacity: [1, 1, 0], rotate: p.rot, scale: 1 }}
          transition={{ duration: p.dur, delay: p.delay, ease: ['easeOut', 'easeIn'], times: [0, 0.35, 1] }} />
      ))}
    </div>
  )
}

// ---------- reproductor de una sola vez ----------
// Va DENTRO de la pantalla de la computadora. onRatio avisa la proporción real del video.
function Player({ c, startAt, onStarted, onProgress, onEnded, onRatio }) {
  const p = c.player
  const wrapRef = useRef(null)
  const videoRef = useRef(null)
  const furthest = useRef(startAt)
  const lastSave = useRef(0)
  const started = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [blocked, setBlocked] = useState(false) // el navegador no dejó reproducir solo: hay que tocar
  const [error, setError] = useState(false)
  const [muted, setMuted] = useState(false)
  const [full, setFull] = useState(false)
  const [time, setTime] = useState(startAt)
  const [dur, setDur] = useState(0)
  const [hint, setHint] = useState(true) // etiqueta "Ver en pantalla completa" visible al principio

  const tryPlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    const r = v.play()
    if (r?.catch) r.then(() => setBlocked(false)).catch((e) => { if (e?.name !== 'AbortError') setBlocked(true) })
  }, [])

  // Al cargar: salta a donde iba (si recargó a mitad) y arranca.
  const onMeta = () => {
    const v = videoRef.current
    if (!v) return
    if (v.videoWidth && v.videoHeight) onRatio(v.videoWidth / v.videoHeight)
    setDur(v.duration || 0)
    if (startAt > 0 && startAt < (v.duration || Infinity)) v.currentTime = Math.max(0, startAt - 1)
    tryPlay()
  }

  const persist = (force) => {
    const now = Date.now()
    if (!force && now - lastSave.current < 1000) return
    lastSave.current = now
    onProgress(furthest.current)
  }

  const onPlaying = () => {
    setPlaying(true); setReady(true); setBlocked(false)
    if (!started.current) { started.current = true; onStarted(furthest.current) }
  }
  const onTime = () => {
    const v = videoRef.current
    if (!v || v.seeking) return
    setTime(v.currentTime)
    if (v.currentTime > furthest.current) { furthest.current = v.currentTime; if (started.current) persist(false) }
  }
  // No se puede retroceder: si algo intenta volver atrás (controles nativos, teclado), regresa.
  const onSeeking = () => {
    const v = videoRef.current
    if (v && v.currentTime < furthest.current - 1.5) v.currentTime = furthest.current
  }
  const onEnd = () => {
    setPlaying(false)
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    setCssFull(false)
    onEnded()
  }

  // Guarda la posición al salir de la página o del apartado.
  useEffect(() => {
    const flush = () => { if (started.current) onProgress(furthest.current) }
    window.addEventListener('pagehide', flush)
    return () => { window.removeEventListener('pagehide', flush); flush() }
  }, [onProgress])

  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === wrapRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) tryPlay(); else v.pause()
  }
  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }
  // Pantalla completa: API del navegador; si no se puede (p. ej. iPhone o permiso denegado),
  // el reproductor se expande a toda la ventana con CSS (sigue con los mismos controles y reglas).
  const [cssFull, setCssFull] = useState(false)
  const toggleFull = () => {
    setHint(false)
    const el = wrapRef.current
    if (document.fullscreenElement) { document.exitFullscreen?.().catch(() => {}); return }
    if (cssFull) { setCssFull(false); return }
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => setCssFull(true))
    else setCssFull(true)
  }
  useEffect(() => {
    if (!cssFull) return
    const onEsc = (e) => { if (e.key === 'Escape') setCssFull(false) }
    const root = document.documentElement
    root.style.overflow = 'hidden'
    root.classList.add('dt-cssfull')
    window.addEventListener('keydown', onEsc)
    return () => { root.style.overflow = ''; root.classList.remove('dt-cssfull'); window.removeEventListener('keydown', onEsc) }
  }, [cssFull])
  const onKey = (e) => {
    if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle() }
    else if (e.key === 'm') toggleMute()
    else if (e.key === 'f') toggleFull()
  }
  const retry = () => {
    setError(false); setReady(false)
    const v = videoRef.current
    v?.load()
  }

  const isFull = full || cssFull
  const pct = dur ? Math.min(100, (time / dur) * 100) : 0
  const left = Math.max(0, dur - time)

  // La etiqueta de pantalla completa se encoge a solo icono tras unos segundos reproduciendo.
  useEffect(() => {
    if (!playing || !hint) return
    const t = setTimeout(() => setHint(false), 6000)
    return () => clearTimeout(t)
  }, [playing, hint])

  return (
    <div ref={wrapRef} className={s.vidWrap} data-full={full} data-cssfull={cssFull} onKeyDown={onKey}>
      <video
        ref={videoRef}
        className={s.video}
        src={asset(c.video)}
        preload="auto"
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nodownload noplaybackrate noremoteplayback"
        aria-label={c.videoLabel}
        onContextMenu={(e) => e.preventDefault()}
        onLoadedMetadata={onMeta}
        onCanPlay={() => setReady(true)}
        onPlaying={onPlaying}
        onPause={() => setPlaying(false)}
        onWaiting={() => setReady(false)}
        onTimeUpdate={onTime}
        onSeeking={onSeeking}
        onEnded={onEnd}
        onError={() => setError(true)}
        onClick={toggle}
      />

      {/* opción de pantalla completa, bien visible arriba */}
      <button type="button" className={s.fullChip} data-hint={hint && !isFull} onClick={toggleFull}
        aria-label={isFull ? p.exitFullscreen : p.fullscreen}>
        {isFull ? Icon.exitFull : Icon.full}
        <span className={s.fullChipText} aria-hidden="true">{isFull ? p.exitFullscreen : p.fullscreenHint}</span>
      </button>

      {/* capa: cargando / tocar para reproducir / pausa */}
      <AnimatePresence>
        {!error && (!ready || !playing) && (
          <motion.div key="ov" className={s.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}>
            {!ready && !blocked ? (
              <div className={s.loading} role="status"><span className={s.spinner} aria-hidden="true" />{p.loading}</div>
            ) : (
              <button type="button" className={s.bigPlay} onClick={toggle} aria-label={blocked ? p.tapToPlay : p.play}>
                {Icon.play}
                {blocked && <span className={s.bigPlayText}>{p.tapToPlay}</span>}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {error && (
        <div className={s.overlay} role="alert">
          <p className={s.errText}>{p.error}</p>
          <button type="button" className={s.btnGold} onClick={retry}>{p.retry}</button>
        </div>
      )}

      {/* controles (sin barra para adelantar/retroceder: solo se ve una vez) */}
      <div className={s.controls}>
        <button type="button" className={s.ctrl} onClick={toggle} aria-label={playing ? p.pause : p.play}>
          {playing ? Icon.pause : Icon.play}
        </button>
        <div className={s.track} role="progressbar" aria-label="Progreso del video"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-valuetext={`${fmt(time)} de ${fmt(dur)}`}>
          <span className={s.trackFill} style={{ width: `${pct}%` }} />
          <span className={s.trackHeart} style={{ left: `${pct}%` }} aria-hidden="true">♥</span>
        </div>
        <span className={s.time} aria-hidden="true">-{fmt(left)}</span>
        <button type="button" className={s.ctrl} onClick={toggleMute} aria-label={muted ? p.unmute : p.mute} aria-pressed={muted}>
          {muted ? Icon.muted : Icon.sound}
        </button>
        <button type="button" className={s.ctrl} onClick={toggleFull} aria-label={isFull ? p.exitFullscreen : p.fullscreen}>
          {isFull ? Icon.exitFull : Icon.full}
        </button>
      </div>
    </div>
  )
}

// ---------- la computadora ----------
// Monitor retro rosa con moldura dorada: entra flotando, se enciende (LED + destello de pantalla),
// muestra el arranque con el corazón y luego el contenido (aviso, video o final).
const BOOT_MS = 2100
function Computer({ c, mode, ratio, reduce, booted, children }) {
  return (
    <motion.div className={s.computer} data-mode={mode} style={{ '--ratio': ratio }}
      initial={reduce ? false : { opacity: 0, y: 60, scale: 0.86 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1, ease: EASE }}>
      <div className={s.monitor}>
        <div className={s.monitorBow} aria-hidden="true"><MonioSatinReal tone="pink" /></div>
        <span className={s.onceTag} aria-hidden="true">{c.player.once}</span>
        <span className={s.cam} aria-hidden="true" />
        <div className={s.screen} data-on={booted}>
          {/* destello de encendido */}
          {!reduce && (
            <motion.span className={s.powerFlash} aria-hidden="true"
              initial={{ scaleY: 0.004, scaleX: 0, opacity: 1 }}
              animate={{ scaleY: [0.004, 0.004, 1, 1], scaleX: [0, 1, 1, 1], opacity: [1, 1, 1, 0] }}
              transition={{ duration: 1.1, delay: 0.75, times: [0, 0.3, 0.6, 1], ease: 'easeOut' }} />
          )}
          <AnimatePresence mode="wait" initial={false}>
            {!booted ? (
              <motion.div key="boot" className={s.boot} aria-hidden="true"
                exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.35 }}>
                <span className={s.bootHeart}>♥</span>
                <span className={s.bootBar}><i /></span>
                <span className={s.bootText}>{c.computer.boot}</span>
              </motion.div>
            ) : children}
          </AnimatePresence>
          <span className={s.glass} aria-hidden="true" />
        </div>
        <div className={s.chin} aria-hidden="true">
          <span className={s.logo}>♥ {c.computer.brand}</span>
          <span className={s.led} data-on={booted} />
        </div>
      </div>
      <div className={s.neck} aria-hidden="true" />
      <div className={s.foot} aria-hidden="true" />
    </motion.div>
  )
}

// ---------- página ----------
export default function Detallito() {
  const c = config.detallito
  const reduce = useReducedMotion()
  const [saved, setSaved] = useState(() => load())
  // notice | resume | player | seen
  const [view, setView] = useState(() => (saved?.status === 'seen' ? 'seen' : saved?.status === 'started' ? 'resume' : 'notice'))
  const [booted, setBooted] = useState(!!reduce)
  const [ratio, setRatio] = useState(9 / 16)
  const [celebrate, setCelebrate] = useState(false)
  const moved = useRef(false)
  // Al cambiar de pantalla, el foco va al nuevo título (lectores de pantalla y teclado).
  const headRef = useCallback((el) => { if (el && moved.current) el.focus({ preventScroll: true }) }, [])
  const go = useCallback((v) => {
    moved.current = true
    setView(v)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  // Animación de encendido de la computadora.
  useEffect(() => {
    if (reduce) { setBooted(true); return }
    const t = setTimeout(() => setBooted(true), BOOT_MS)
    return () => clearTimeout(t)
  }, [reduce])

  // Quita ?reset=1 de la dirección para que recargar no vuelva a reiniciar.
  // Si se llega a ?reset=1 con la página ya abierta (solo cambia el hash), se borra y recarga.
  useEffect(() => {
    const clean = () => {
      const [path, q = ''] = window.location.hash.split('?')
      const rest = q.split('&').filter((kv) => kv && kv !== 'reset=1').join('&')
      const search = window.location.search.replace(/([?&])reset=1(&|$)/, '$1').replace(/[?&]$/, '')
      window.history.replaceState(null, '', `${window.location.pathname}${search}${path}${rest ? `?${rest}` : ''}`)
    }
    if (wantsReset()) clean()
    const onHash = () => {
      if (!wantsReset()) return
      clean()
      resetAndReload()
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const onStarted = useCallback((t) => { save({ status: 'started', t }); setSaved({ status: 'started', t }) }, [])
  const onProgress = useCallback((t) => {
    // nunca rebaja un "visto" a "empezado"
    try { if (resetting || JSON.parse(localStorage.getItem(STORE_KEY) || 'null')?.status === 'seen') return } catch { /* nada */ }
    save({ status: 'started', t })
  }, [])
  const onEnded = useCallback(() => {
    save({ status: 'seen' })
    setSaved({ status: 'seen' })
    setCelebrate(true)
    go('seen')
  }, [go])

  const notice = view === 'resume' ? { ...c.notice, ...c.resume, bullets: null } : c.notice
  // El contenido de la pantalla aparece escalonado justo después del arranque.
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE },
  })
  const screenAnim = {
    initial: reduce ? false : { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.35 },
  }
  const mode = view === 'player' ? 'video' : 'app'

  return (
    <main className={s.page} data-view={view}>
      <div className={s.backdrop} aria-hidden="true">
        <div className={s.spot} />
        <div className={s.bokeh} />
        <div className={`${s.grain} real-grain`} />
      </div>
      {view !== 'player' && <ConfetiReal className={s.confetti} count={view === 'seen' ? 22 : 12} />}
      {view !== 'player' && (
        <>
          <div className={s.balloonsL} aria-hidden="true"><GlobosReales set="a" /></div>
          <div className={s.balloonsR} aria-hidden="true"><GlobosReales set="b" /></div>
        </>
      )}

      <header className={s.head}>
        <Link to="/" className={s.back} aria-label="Volver al inicio">{Icon.back}</Link>
        <p className={s.title}>{c.title}<span className={s.titleSpark} aria-hidden="true">✦</span></p>
      </header>

      <div className={s.desk}>
        {!booted && <h1 className="sr-only">{c.computer.boot}</h1>}
        <Computer c={c} mode={mode} ratio={ratio} reduce={reduce} booted={booted}>
          {(view === 'notice' || view === 'resume') && (
            <motion.section key={view} className={s.app} aria-labelledby="dt-title" {...screenAnim}>
              <div className={s.titlebar} aria-hidden="true">
                <i /><i /><i /><span>{c.computer.file}</span>
              </div>
              <div className={s.appBody}>
                <motion.div className={s.onceBadge} aria-hidden="true"
                  initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 }}>
                  <span>1</span><small>vez</small>
                </motion.div>
                <motion.p className={s.kicker} {...rise(0.1)}>{notice.kicker}</motion.p>
                <motion.h1 id="dt-title" ref={headRef} tabIndex={-1} className={s.cardTitle} {...rise(0.2)}>{notice.title}</motion.h1>
                <motion.p className={s.cardText} {...rise(0.32)}>{notice.text}</motion.p>
                {notice.bullets && (
                  <motion.ul className={s.bullets} {...rise(0.44)}>
                    {notice.bullets.map((b) => <li key={b}><span className={s.bulletStar}>{Icon.star}</span>{b}</li>)}
                  </motion.ul>
                )}
                <motion.div className={s.actions}
                  initial={reduce ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 15, delay: 0.75 }}>
                  <button type="button" className={s.btnGold} onClick={() => go('player')}>
                    {Icon.play}{notice.confirm}
                  </button>
                  <Link to="/" className={s.btnGhost}>{notice.back}</Link>
                </motion.div>
              </div>
            </motion.section>
          )}

          {view === 'player' && (
            <motion.section key="player" className={s.playerSec} aria-labelledby="dt-video" {...screenAnim}>
              <h1 id="dt-video" ref={headRef} tabIndex={-1} className="sr-only">{c.videoLabel}</h1>
              <Player c={c} startAt={saved?.status === 'started' ? saved.t : 0}
                onStarted={onStarted} onProgress={onProgress} onEnded={onEnded} onRatio={setRatio} />
            </motion.section>
          )}

          {view === 'seen' && (
            <motion.section key="seen" className={`${s.app} ${s.appSeen}`} aria-labelledby="dt-done" {...screenAnim}>
              <div className={s.titlebar} aria-hidden="true">
                <i /><i /><i /><span>{c.computer.file}</span>
              </div>
              <div className={s.appBody}>
                <motion.div className={s.sealedIcon} aria-hidden="true"
                  initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}>
                  <span className={s.sealedHeart}>♥</span>
                  <SelloCera className={s.sealedSeal} label="♥" tone="gold" />
                </motion.div>
                <motion.p className={s.kicker} {...rise(0.25)}>{c.done.kicker}</motion.p>
                <motion.h1 id="dt-done" ref={headRef} tabIndex={-1} className={s.cardTitle} {...rise(0.35)}>{c.done.title}</motion.h1>
                <motion.p className={s.cardText} {...rise(0.45)}>{c.done.text}</motion.p>
                <motion.p className={s.note} {...rise(0.55)}>{c.done.note} <span aria-hidden="true">♥</span></motion.p>
                <motion.div className={s.actions} {...rise(0.65)}>
                  <Link to="/" className={s.btnGold}>{Icon.home}{c.done.home}</Link>
                </motion.div>
              </div>
            </motion.section>
          )}
        </Computer>
      </div>

      {view === 'seen' && <Sparkles className={s.sparkles} />}
      {celebrate && !reduce && <Burst />}
    </main>
  )
}
