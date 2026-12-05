import { useState } from 'react'
import { asset } from '../lib/asset.js'
import { MonioSatinReal } from 'src/theme/decor'
import s from './Img.module.css'

const TINTS = ['blush', 'gold', 'sea', 'rouge']
const tintFor = (src = '') => TINTS[[...String(src)].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length]

// Imagen con lazy-loading. Si el archivo aún no existe, muestra un placeholder tipo
// "fondo de estudio" con luz suave, grano de papel y un moño de satén.
export default function Img({ src, alt = '', className = '', style, eager = false }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`${s.ph} ${s[tintFor(src)]} ${className}`} style={style} role="img" aria-label={alt || 'Foto pendiente'}>
        <span className={`${s.grain} real-grain`} aria-hidden="true" />
        <div className={s.badge}>
          <MonioSatinReal className={s.bow} still />
          <span className={s.label}>{alt || 'Tu foto aquí'}</span>
          <span className={s.hint}>foto pendiente</span>
        </div>
      </div>
    )
  }
  if (/\.(mp4|webm|mov)$/i.test(src)) {
    return (
      <video
        src={asset(src)}
        className={className}
        style={{ objectFit: 'cover', width: '100%', height: '100%', ...style }}
        autoPlay muted loop playsInline
        controls={eager}
        preload={eager ? 'auto' : 'metadata'}
        aria-label={alt}
        onError={() => setFailed(true)}
      />
    )
  }
  return (
    <img
      src={asset(src)}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
