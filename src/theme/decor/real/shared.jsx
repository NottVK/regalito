import { useId, useState } from 'react'
import available from 'virtual:decor-manifest'
import { asset } from '../../../lib/asset.js'
import './real.css'

// Id único y válido para usar dentro de url(#...) en defs de SVG.
export function useSvgId(prefix = 'd') {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
}

const has = new Set(available)

// Si existe public/media/decor/<name>.png se muestra esa imagen real;
// si no existe (o falla al cargar) se dibuja la versión SVG (children).
export function DecorSlot({ name, className = '', style, imgClassName = '', children }) {
  const [failed, setFailed] = useState(false)
  if (has.has(name) && !failed) {
    return (
      <span className={`real-slot ${className}`} style={style} aria-hidden="true" data-decor-real={name}>
        <img
          className={`real-slot-img ${imgClassName}`}
          src={asset(`media/decor/${name}.png`)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      </span>
    )
  }
  return (
    <span className={`real-slot ${className}`} style={style} aria-hidden="true" data-decor-real={name}>
      {children}
    </span>
  )
}
