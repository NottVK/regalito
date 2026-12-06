import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { config } from '../content/config.js'
import { asset } from '../lib/asset.js'
import s from './Music.module.css'

const KEY = 'vaal-music-muted'
const readMuted = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }

// Música de fondo. Arranca con el primer toque (los navegadores no dejan sonar antes),
// se calla en las rutas de config.music.silentRoutes (Detallito) y se puede silenciar.
export default function Music() {
  const { pathname } = useLocation()
  const audio = useRef(null)
  const fade = useRef(0)
  const [armed, setArmed] = useState(false) // ya hubo un toque del usuario
  const [muted, setMuted] = useState(readMuted)
  const [broken, setBroken] = useState(false) // el mp3 aún no existe

  const { music } = config
  const silent = music.silentRoutes.includes(pathname)
  const shouldPlay = armed && !muted && !silent && !broken

  useEffect(() => {
    if (armed) return
    const arm = () => setArmed(true)
    window.addEventListener('pointerdown', arm, { once: true })
    window.addEventListener('keydown', arm, { once: true })
    return () => { window.removeEventListener('pointerdown', arm); window.removeEventListener('keydown', arm) }
  }, [armed])

  useEffect(() => {
    const a = audio.current
    if (!a) return
    cancelAnimationFrame(fade.current)
    const target = shouldPlay ? music.volume : 0
    if (shouldPlay && a.paused) a.play().catch(() => {})
    const step = () => {
      const d = target - a.volume
      if (Math.abs(d) < 0.01) {
        a.volume = target
        if (!shouldPlay) a.pause()
        return
      }
      a.volume = Math.min(1, Math.max(0, a.volume + Math.sign(d) * 0.015))
      fade.current = requestAnimationFrame(step)
    }
    fade.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(fade.current)
  }, [shouldPlay, music.volume])

  // Pausa si la pestaña queda en segundo plano.
  useEffect(() => {
    const onVis = () => {
      const a = audio.current
      if (!a) return
      if (document.hidden) a.pause()
      else if (shouldPlay) a.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [shouldPlay])

  const toggle = () => {
    setArmed(true)
    setMuted((m) => {
      try { localStorage.setItem(KEY, m ? '0' : '1') } catch { /* nada */ }
      return !m
    })
  }

  return (
    <>
      <audio ref={audio} src={asset(music.src)} loop preload="auto" onError={() => setBroken(true)} />
      {!silent && !broken && (
        <button
          type="button"
          className={s.btn}
          onClick={toggle}
          aria-pressed={!muted}
          aria-label={muted ? music.unmuteLabel : music.muteLabel}
        >
          <span aria-hidden="true">{muted ? '🔇' : '🎵'}</span>
        </button>
      )}
    </>
  )
}
