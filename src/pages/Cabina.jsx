import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { config } from '../content/config.js'
import { composeStrip } from '../lib/strip.js'
import { asset } from '../lib/asset.js'
import { BoothScene, BoothCurtain, BoothLegs, BoothBag, Confetti, Sparkles } from 'src/theme/decor'
import s from './Cabina.module.css'

/*
 * Cabina de fotos.
 * - Cada toma saca 4 fotos AL AZAR de config.cabina.pool que todavía no se hayan usado: ninguna
 *   foto se repite. Si fuera a sobrar 1 sola, esa toma saca 3 para que la última tira (corta) tenga 2.
 *   Al acabarse las fotos la cabina queda CERRADA (cortina abajo + letrero) y no se puede volver a entrar.
 * - Las tiras vuelan al bolso azul y se quedan asomando; tocar el bolso abre la ventana de tiras.
 * - El progreso se guarda en localStorage (clave STORE_KEY) para que siga igual al recargar.
 *
 * Reiniciar (para pruebas):
 *   · abre  /#/cabina?reset=1   (también vale /?reset=1#/cabina), o
 *   · en la consola del navegador:  vaalCabinaReset()
 */
const STORE_KEY = 'vaal-cabina-tiras-v1'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const canShare = typeof navigator !== 'undefined' && !!navigator.share
const PRINT_MS = 2600
const HOLD_MS = 1300 // la tira cuelga de la ranura antes de volar al bolso
const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro']

// Carga una foto; si aún no existe devuelve null (la tira dibuja un hueco decorado).
const loadImg = (src) => new Promise((res) => {
  const im = new Image()
  im.decoding = 'async'
  im.onload = () => res(im.naturalWidth ? im : null)
  im.onerror = () => res(null)
  im.src = asset(src)
})

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

// ---------- progreso guardado ----------
function wantsReset() {
  if (typeof window === 'undefined') return false
  const q = window.location.search + '&' + (window.location.hash.split('?')[1] || '')
  return /(^|[?&])reset=1(&|$)/.test(q)
}
function loadStrips(pool) {
  try {
    if (wantsReset()) { localStorage.removeItem(STORE_KEY); return [] }
    const data = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (!data || !Array.isArray(data.strips)) return []
    const seen = new Set()
    for (const st of data.strips) {
      if (!Array.isArray(st?.photos) || !st.photos.length) return []
      for (const p of st.photos) {
        if (!pool.includes(p) || seen.has(p)) return [] // datos de otra versión: se empieza de cero
        seen.add(p)
      }
    }
    return data.strips.map((st) => ({ photos: st.photos, frame: st.frame }))
  } catch { return [] }
}
function saveStrips(strips) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ strips })) } catch { /* sin almacenamiento */ }
}
if (typeof window !== 'undefined') {
  window.vaalCabinaReset = () => {
    try { localStorage.removeItem(STORE_KEY) } catch { /* nada */ }
    window.location.reload()
  }
}

const LAMP = { idle: 'off', entering: 'on', countdown: 'blink', shooting: 'on', exiting: 'on', printing: 'green', done: 'green', storing: 'green' }

const Icon = {
  play: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>,
  again: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.05-4.95M19 4.5V9h-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  back: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  next: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  close: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11m0-11-11 11" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>,
  download: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  share: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bag: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14l-1.2 10.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 9Zm4 0V7a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  lock: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

export default function Cabina() {
  const c = config.cabina
  const st = c.status || {}
  const reduce = useReducedMotion()

  // Tiras ya hechas (persisten). stripsRef = copia síncrona para el ritual asíncrono.
  const [strips, setStrips] = useState(() => loadStrips(c.pool))
  const stripsRef = useRef(strips)
  const [stored, setStored] = useState(() => strips.length) // cuántas ya están dentro del bolso

  const [phase, setPhase] = useState('idle') // idle | entering | countdown | shooting | exiting | printing | done | storing
  const [pose, setPose] = useState('idle')
  const [beat, setBeat] = useState(0)
  const [legs, setLegs] = useState(false)
  const [flash, setFlash] = useState(0)
  const [count, setCount] = useState(null)
  const [shotNo, setShotNo] = useState(0)
  const [shotsN, setShotsN] = useState(c.shots)
  const [isLast, setIsLast] = useState(false) // esta toma usa las últimas fotos
  const [printed, setPrinted] = useState(null) // índice de la tira que cuelga de la ranura
  const [printRun, setPrintRun] = useState(0)
  const [flyKey, setFlyKey] = useState(null)
  const [urls, setUrls] = useState({}) // vista previa (dataURL) por tira
  const [cur, setCur] = useState(0)
  const [dir, setDir] = useState(1)
  const [sheet, setSheet] = useState(false)

  const runRef = useRef(0)
  const urlsRef = useRef({})
  const landRef = useRef(null)
  const lastFocus = useRef(null)
  const panelRef = useRef(null)
  const firstBtnRef = useRef(null)
  const bagBtnRef = useRef(null)
  const ctaRef = useRef(null)

  const used = new Set(strips.flatMap((x) => x.photos))
  const remaining = c.pool.filter((p) => !used.has(p))
  const busy = phase !== 'idle'
  const closed = remaining.length === 0 && !busy
  const shown = Array.from({ length: stored }, (_, i) => i).filter((i) => urls[i])

  useEffect(() => () => { runRef.current++ }, [])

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
      try { localStorage.removeItem(STORE_KEY) } catch { /* nada */ }
      clean()
      window.location.reload()
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const fontReady = useCallback(async () => {
    try { await document.fonts?.ready } catch { /* sin fuentes */ }
  }, [])

  // Compone la tira (solo fotos + marco) y guarda una vista previa liviana.
  const preview = useCallback(async (idx) => {
    if (urlsRef.current[idx]) return urlsRef.current[idx]
    const strip = stripsRef.current[idx]
    if (!strip) return null
    await fontReady()
    const images = await Promise.all(strip.photos.map(loadImg))
    const cv = document.createElement('canvas')
    composeStrip(cv, { images, frame: strip.frame, scale: 1, count: strip.photos.length })
    const url = cv.toDataURL('image/jpeg', 0.9)
    urlsRef.current = { ...urlsRef.current, [idx]: url }
    setUrls(urlsRef.current)
    return url
  }, [fontReady])

  // Al entrar: prepara las tiras que ya estaban guardadas en el bolso.
  useEffect(() => {
    let off = false
    ;(async () => {
      for (let i = 0; i < stripsRef.current.length && !off; i++) await preview(i)
    })()
    return () => { off = true }
  }, [preview])

  // PNG en alta resolución (1200 px de ancho) para descargar o compartir.
  const hiResBlob = async (idx) => {
    const strip = stripsRef.current[idx]
    const images = await Promise.all(strip.photos.map(loadImg))
    const cv = document.createElement('canvas')
    composeStrip(cv, { images, frame: strip.frame, scale: 2, count: strip.photos.length })
    return new Promise((res) => cv.toBlob(res, 'image/png'))
  }
  const fileName = (idx) => `vaal-photo-booth-tira-${idx + 1}.png`

  // Ritual: entran, cuenta regresiva, flashes, salen, se imprime la tira y vuela al bolso.
  const start = async () => {
    if (phase !== 'idle') return
    const used0 = new Set(stripsRef.current.flatMap((x) => x.photos))
    const free = c.pool.filter((p) => !used0.has(p))
    if (!free.length) return
    // 4 fotos (c.shots) por toma; si fuera a quedar 1 suelta, esta toma saca una menos.
    const take = free.length <= c.shots ? free.length : free.length - c.shots === 1 ? c.shots - 1 : c.shots
    const photos = shuffle(free).slice(0, take)
    const n = photos.length

    const id = ++runRef.current
    const alive = () => runRef.current === id
    setSheet(false); setPrinted(null); setFlash(0); setCount(null); setShotNo(0); setShotsN(n); setIsLast(free.length === n)

    setPhase('entering'); setLegs(true); setPose('enter'); setBeat(0)
    await sleep(reduce ? 500 : 1700); if (!alive()) return
    setPose('pose')
    await sleep(reduce ? 300 : 650); if (!alive()) return

    setPhase('countdown')
    for (let k = c.countdownFrom; k >= 1; k--) {
      setCount(k); setBeat((b) => b + 1)
      await sleep(900); if (!alive()) return
    }
    setCount(null)
    setPhase('shooting')
    for (let k = 0; k < n; k++) {
      setShotNo(k + 1)
      setPose(k % 2 ? 'jump' : 'pose'); setBeat((b) => b + 1)
      await sleep(c.shotDelayMs * 0.55); if (!alive()) return
      setFlash((f) => f + 1)
      await sleep(c.shotDelayMs * 0.45); if (!alive()) return
    }
    await sleep(350); if (!alive()) return

    // La tira queda guardada desde ya (si se sale a mitad, aparece en el bolso al volver).
    const idx = stripsRef.current.length
    const next = [...stripsRef.current, { frame: c.stripFrames[idx % c.stripFrames.length], photos }]
    stripsRef.current = next
    setStrips(next)
    saveStrips(next)
    const ready = preview(idx)
    setShotNo(0); setPhase('exiting'); setPose('exit')
    await sleep(reduce ? 400 : 1250); if (!alive()) return
    setLegs(false); setFlash(0); setPose('idle')

    await ready; if (!alive()) return
    setPrinted(idx); setPrintRun((r) => r + 1)
    setPhase('printing')
    await sleep(reduce ? 500 : PRINT_MS); if (!alive()) return
    setPhase('done')
    await sleep(reduce ? 700 : HOLD_MS); if (!alive()) return

    // Vuela al bolso y se queda asomando.
    const landed = new Promise((res) => { landRef.current = res })
    setPhase('storing'); setPrinted(null); setFlyKey(idx); setStored(idx + 1)
    await Promise.race([landed, sleep(reduce ? 600 : 2600)]); if (!alive()) return
    setFlyKey(null)
    await sleep(reduce ? 150 : 650); if (!alive()) return
    setPhase('idle')
    setCur(idx); setDir(1)
    openSheet()
  }
  const startRef = useRef(null)
  startRef.current = start

  const openSheet = () => {
    lastFocus.current = document.activeElement
    setSheet(true)
  }
  const openBag = () => {
    if (!shown.length || busy) return
    if (!shown.includes(cur)) setCur(shown[shown.length - 1])
    setDir(1)
    openSheet()
  }
  const closeSheet = () => {
    setSheet(false)
    const back = lastFocus.current
    requestAnimationFrame(() => {
      const ok = back && back !== document.body && document.contains(back) && !back.disabled
      const target = ok ? back : (bagBtnRef.current && !bagBtnRef.current.disabled ? bagBtnRef.current : ctaRef.current)
      target?.focus?.({ preventScroll: true })
    })
  }
  const again = () => {
    setSheet(false)
    setTimeout(() => startRef.current?.(), reduce ? 50 : 380)
  }

  const go = async (d) => {
    const pos = shown.indexOf(cur)
    const idx = shown[(pos + d + shown.length) % shown.length]
    setDir(d)
    await preview(idx)
    setCur(idx)
  }

  const download = async () => {
    const blob = await hiResBlob(cur)
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = fileName(cur)
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const share = async () => {
    const blob = await hiResBlob(cur)
    if (!blob) return
    const file = new File([blob], fileName(cur), { type: 'image/png' })
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: c.title, text: c.shareText })
      else await navigator.share({ title: c.title, text: c.shareText })
    } catch { /* cancelado */ }
  }

  // Ventana: foco inicial, Escape, trampa de foco y sin scroll de fondo.
  useEffect(() => {
    if (!sheet) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => firstBtnRef.current?.focus({ preventScroll: true }), 60)
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet() }
      else if (e.key === 'ArrowLeft' && shown.length > 1) go(-1)
      else if (e.key === 'ArrowRight' && shown.length > 1) go(1)
      else if (e.key === 'Tab' && panelRef.current) {
        const f = [...panelRef.current.querySelectorAll('button:not([disabled]), [href]')]
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, shown.length, cur])

  const live = phase === 'countdown' || phase === 'shooting'
  const stripUrl = printed != null ? urls[printed] : null
  const sheetUrl = urls[cur]
  const curN = strips[cur]?.photos.length || 4

  const statusText = {
    idle: '',
    entering: isLast ? `${st.entering || 'Entrando a la cabina…'} ${c.lastStrip}` : (st.entering || 'Entrando a la cabina…'),
    countdown: st.countdown || '¡Prepárate!',
    shooting: st.shooting || '¡Sonríe!',
    exiting: st.exiting || '¡Listo! Ya salen…',
    printing: st.printing || 'Imprimiendo tu tira…',
    done: st.done || '¡Tu tira está lista!',
    storing: c.saved,
  }[phase]

  const btnState = closed ? 'closed' : phase === 'countdown' ? 'count' : phase === 'shooting' ? 'shot' : busy ? 'busy' : 'idle'
  const bagStrips = shown.map((i) => ({ key: i, url: urls[i], count: strips[i]?.photos.length || 4 }))
  const bagLabel = shown.length
    ? `${c.bagLabel}: ${shown.length} ${shown.length === 1 ? 'tira' : 'tiras'}. Toca para verlas`
    : c.bagEmpty
  const startLabel = strips.length ? c.again : c.enterLabel

  return (
    <main className={s.page} data-sheet={sheet} data-closed={closed}>
      <header className={s.head}>
        <Link to="/" className={s.back} aria-label="Volver al inicio">{Icon.back}</Link>
        <h1 className={s.title}>{c.title}<span className={s.titleSpark} aria-hidden="true">✦</span></h1>
      </header>

      <div className={s.scene}>
        <BoothScene
          title={c.signText}
          lamp={closed ? 'off' : LAMP[phase]}
          flash={flash}
          phase={phase}
          closed={closed}
          bag={
            <BoothBag
              strips={bagStrips}
              flyKey={flyKey}
              reduce={!!reduce}
              buttonRef={bagBtnRef}
              disabled={busy}
              label={bagLabel}
              onOpen={openBag}
              onLanded={() => landRef.current?.()}
            />
          }
          side={
            <div className={s.sideBox} data-phase={phase}>
              <span className={s.printLed} aria-hidden="true">{c.printing}</span>
              <span className={s.slot} aria-hidden="true" />

              <div className={s.stripWrap} aria-hidden="true">
                <AnimatePresence>
                  {stripUrl && (
                    <motion.div
                      key={printRun}
                      className={s.miniStrip}
                      initial={{ y: '-101%' }}
                      animate={reduce ? { y: '0%' } : {
                        y: ['-101%', '-101%', '-76%', '-76%', '-51%', '-51%', '-25%', '-25%', '3.5%', '-1.2%', '0%'],
                        rotate: [0, 0, 0.5, -0.3, 0.4, -0.3, 0.4, -0.2, -0.6, 0.3, 0],
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={reduce ? { duration: 0.3 } : {
                        duration: PRINT_MS / 1000,
                        times: [0, 0.07, 0.2, 0.3, 0.43, 0.53, 0.66, 0.74, 0.88, 0.94, 1],
                        ease: 'easeInOut',
                      }}
                    >
                      <span className={s.vib}>
                        <span className={s.paper}><img src={stripUrl} alt="" draggable="false" /></span>
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {phase === 'done' && !reduce && <Sparkles className={s.stripFx} />}

              <button type="button" className={s.boothBtn} data-state={btnState}
                onClick={start} disabled={busy || closed}
                aria-label={closed ? c.closedTitle : undefined}>
                <span className={s.bezel}>
                  <span className={s.dome}>
                    {btnState === 'count' && count != null && (
                      <>
                        <svg className={s.ring} viewBox="0 0 100 100" key={`r${count}`} aria-hidden="true"><circle cx="50" cy="50" r="46" /></svg>
                        <span className={s.count} key={count}>{count}</span>
                      </>
                    )}
                    {btnState === 'shot' && <span className={s.shotTxt} key={shotNo}>{shotNo}<small>/{shotsN}</small></span>}
                    {(btnState === 'idle' || btnState === 'busy') && <span className={s.glyph}>{stored && btnState === 'idle' ? Icon.again : Icon.play}</span>}
                    {btnState === 'closed' && <span className={`${s.glyph} ${s.lock}`}>{Icon.lock}</span>}
                  </span>
                </span>
                <span className={s.plate}>{closed ? c.closedSign : stored ? c.again : c.buttonLabel}</span>
              </button>
            </div>
          }
        >
          {legs && <BoothLegs pose={pose} beat={beat} />}
          <BoothCurtain flash={flash} closed={closed} sign={c.closedSign} note={c.closedNote} />
        </BoothScene>
      </div>

      <div className={s.actions}>
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'idle' && !closed && (
            <motion.div key="idle" className={s.stack} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: reduce ? 0.01 : 0.25 }}>
              <div className={s.row}>
                <button type="button" ref={ctaRef} className={s.cta} onClick={start}>{strips.length ? Icon.again : null}{startLabel}</button>
                {shown.length > 0 && <button type="button" className={s.ghost} onClick={openBag}>{Icon.bag}{c.viewAll}</button>}
              </div>
            </motion.div>
          )}
          {closed && (
            <motion.div key="closed" className={s.closedCard} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.01 : 0.35, delay: reduce ? 0 : 0.2 }}>
              <p className={s.closedTitle}>{c.closedTitle}</p>
              <p className={s.closedText}>{c.closedText}</p>
              {shown.length > 0 && <button type="button" ref={ctaRef} className={s.cta} onClick={openBag}>{Icon.bag}{c.viewAll}</button>}
            </motion.div>
          )}
        </AnimatePresence>
        <p className={s.status} role="status" aria-live="polite" data-show={busy}>
          {busy && <span className={s.statusDot} aria-hidden="true" />}
          {statusText}
          {phase === 'countdown' && count != null && <span className="sr-only"> {count}</span>}
          {live && phase === 'shooting' && shotNo > 0 && <span className="sr-only"> Foto {shotNo} de {shotsN}</span>}
        </p>
      </div>

      <AnimatePresence>
        {sheet && sheetUrl && (
          <motion.div className={s.sheet} role="dialog" aria-modal="true" aria-label="Tus tiras de fotos"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.01 : 0.3 }}
            onClick={(e) => { if (e.target === e.currentTarget) closeSheet() }}>
            {!reduce && <><Confetti className={s.fx} /><Sparkles className={s.fx} /></>}
            <motion.div ref={panelRef} className={s.panel}
              initial={reduce ? false : { y: 70, scale: 0.94, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: 40, scale: 0.97, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 210, damping: 22 }}>
              <button type="button" className={s.close} onClick={closeSheet} aria-label="Cerrar">{Icon.close}</button>
              <div className={s.carousel}>
                {shown.length > 1 && <button type="button" className={s.arrow} onClick={() => go(-1)} aria-label="Tira anterior">{Icon.back}</button>}
                <div className={s.stage}>
                  <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                    <motion.img key={cur} className={s.big} src={sheetUrl} alt={`Tira de fotos de la cabina con ${NUM[curN] || curN} fotos`}
                      custom={dir}
                      initial={reduce ? false : { opacity: 0, y: 36, x: dir * 40, rotate: dir * 6, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, x: 0, rotate: -2, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -dir * 40, rotate: -dir * 6, transition: { duration: 0.2 } }}
                      transition={{ type: 'spring', stiffness: 170, damping: 17, delay: reduce ? 0 : 0.08 }}
                      draggable="false" />
                  </AnimatePresence>
                </div>
                {shown.length > 1 && <button type="button" className={s.arrow} onClick={() => go(1)} aria-label="Tira siguiente">{Icon.next}</button>}
              </div>
              {shown.length > 1 && (
                <p className={s.counter} aria-live="polite">{c.stripCounter} {shown.indexOf(cur) + 1} de {shown.length}</p>
              )}
              <div className={s.btns}>
                <button type="button" ref={firstBtnRef} className={`${s.cta} ${s.wide}`} onClick={download}>{Icon.download}{c.download}</button>
                {canShare && <button type="button" className={`${s.cta} ${s.alt}`} onClick={share}>{Icon.share}{c.share}</button>}
                {remaining.length > 0 && !busy && <button type="button" className={s.ghost} onClick={again}>{Icon.again}{c.again}</button>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
