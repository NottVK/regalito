import { useEffect, useState } from 'react'
import Intro from './Intro.jsx'
import { config } from '../content/config.js'
import { asset } from '../lib/asset.js'

const KEY = 'vaal-intro-seen'
const seen = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }

// Muestra la secuencia de carga una sola vez por sesión y precarga los assets en segundo plano.
export default function WithIntro({ variant, children }) {
  const [show, setShow] = useState(() => !seen())

  useEffect(() => {
    const srcs = new Set([
      ...config.mundo.recorrido.items.map((p) => p.photo),
    ])
    srcs.forEach((src) => { const im = new Image(); im.src = asset(src) })
  }, [])

  const done = () => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* modo privado */ }
    setShow(false)
  }

  return (
    <>
      {children}
      {show && <Intro variant={variant} onDone={done} />}
    </>
  )
}
