import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import './booth.css'

/*
 * Bolso azul junto a la cabina: guarda las tiras impresas.
 * Se dibuja sobre el lienzo 360 × 640 de BoothScene (pásalo como prop `bag`).
 * Capas: fondo del bolso (asa trasera, forro, interior) → tiras asomadas → frente (panel, costuras, cierre, asa caída).
 *
 * strips: [{ key, url, count }]  (count = nº de fotos de la tira; 2 = tira corta)
 * flyKey: key de la tira que acaba de imprimirse → vuela desde la ranura hasta el bolso.
 * onLanded(): se llama cuando la tira termina de entrar.  onOpen(): tocar el bolso o una tira.
 */

// Tira que cuelga de la ranura (unidades del lienzo): ver .bth-side + .stripWrap de Cabina.module.css.
const FROM = { x: 63, y: 240, w: 60 }
const W = 27 // ancho de cada tira guardada
const ratio = (n) => (50 + 375 * n + 26 * (n - 1) + 50) / 600 // alto / ancho (ver lib/strip.js)
// Huecos dentro del bolso: [izquierda, arriba (tira de 4), giro]
const SLOTS = [[24, 525, -10], [44, 521, 3], [63, 527, 12], [33, 530, -4], [54, 532, 7]]
const slot = (i, n) => {
  const [l, t, r] = SLOTS[i % SLOTS.length]
  return [l, t + (4 - Math.min(4, n)) * 9, r]
}
const pct = (v, total) => `${(v / total) * 100}%`

export default function BoothBag({ strips = [], flyKey = null, onLanded, onOpen, label = 'Ver tus tiras', disabled = false, reduce = false, buttonRef }) {
  const uid = useId().replace(/:/g, '')
  const id = (n) => `${uid}-${n}`
  const url = (n) => `url(#${id(n)})`
  const boxRef = useRef(null)
  const [u, setU] = useState(0) // px por unidad del lienzo
  const [bump, setBump] = useState(0)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => setU(el.offsetWidth / 360)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const landed = () => { setBump((b) => b + 1); onLanded?.() }
  const empty = strips.length === 0

  return (
    <div ref={boxRef} className="bth-bag" data-bump={bump ? (bump % 2 ? 'a' : 'b') : 'off'} data-empty={empty}>
      <button type="button" ref={buttonRef} className="bth-bag-btn" onClick={onOpen} disabled={disabled || empty} aria-label={label} />
      <div className="bth-bag-rig">
        {/* ---------- fondo del bolso ---------- */}
        <svg className="bth-layer" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={id('floor')}><stop offset="0" stopColor="#4a2236" stopOpacity=".42" /><stop offset=".6" stopColor="#4a2236" stopOpacity=".16" /><stop offset="1" stopColor="#4a2236" stopOpacity="0" /></radialGradient>
            <linearGradient id={id('lining')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5d8fc6" /><stop offset="1" stopColor="#2f5b8c" />
            </linearGradient>
            <radialGradient id={id('hole')} cx=".5" cy=".75" r=".7">
              <stop offset="0" stopColor="#0f2240" /><stop offset=".7" stopColor="#1d3a63" /><stop offset="1" stopColor="#2c5384" />
            </radialGradient>
            <linearGradient id={id('strap')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6fa5da" /><stop offset="1" stopColor="#3f73aa" />
            </linearGradient>
          </defs>
          <ellipse cx="58" cy="630" rx="58" ry="6" fill={url('floor')} />
          {/* asa trasera, de pie */}
          <path d="M31 563C29 524 87 524 85 563" fill="none" stroke="#2f5b8c" strokeWidth="6" strokeLinecap="round" />
          <path d="M31 563C29 524 87 524 85 563" fill="none" stroke={url('strap')} strokeWidth="4.6" strokeLinecap="round" />
          <path d="M32.6 560C31.5 530 84.5 530 83.4 560" fill="none" stroke="#fff8ec" strokeWidth=".6" strokeDasharray="1.6 1.4" opacity=".75" />
          {/* pared trasera (forro) e interior */}
          <path d="M11 573Q13 562 22 559.5Q58 552 94 559.5Q103 562 105 573Z" fill={url('lining')} />
          <path d="M14 573Q58 556 102 573Q58 584 14 573Z" fill={url('hole')} />
          {/* ribete y cierre abierto del borde trasero */}
          <path d="M11 573Q13 562 22 559.5Q58 552 94 559.5Q103 562 105 573" fill="none" stroke="#9fcbf1" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M13.4 571Q15.5 563.5 23 561.6Q58 554.6 93 561.6Q100.5 563.5 102.6 571" fill="none" stroke="#e9eef5" strokeWidth="1.8" strokeDasharray=".9 1.1" opacity=".9" />
        </svg>

        {/* ---------- tiras asomadas ---------- */}
        {strips.map((st, i) => {
          const n = st.count || 4
          const h = W * ratio(n)
          const [l, t, r] = slot(i, n)
          const flying = st.key === flyKey
          const s0 = FROM.w / W
          const x0 = (FROM.x - l - (W / 2) * (1 - s0)) * u
          const y0 = (FROM.y - t - (h / 2) * (1 - s0)) * u
          const fly = flying && !reduce && u > 0
          return (
            <motion.span
              key={st.key}
              className="bth-bag-strip"
              style={{ left: pct(l, 360), top: pct(t, 640), width: pct(W, 360), zIndex: i + 1 }}
              initial={fly ? { x: x0, y: y0, scale: s0, rotate: 0, opacity: 1 }
                : flying ? { x: 0, y: -14 * u, scale: 1, rotate: r, opacity: 0 }
                  : false}
              animate={fly ? {
                x: [x0, x0 + 6 * u, 0, 0],
                y: [y0, y0 - 16 * u, -92 * u, 0],
                scale: [s0, s0 * 0.9, 1, 1],
                rotate: [0, -7, r + 10, r],
                opacity: 1,
              } : { x: 0, y: 0, scale: 1, rotate: r, opacity: 1 }}
              transition={fly
                ? { duration: 1.55, times: [0, 0.2, 0.7, 1], ease: ['easeOut', 'easeInOut', [0.5, 0, 0.75, 0]] }
                : { duration: reduce ? 0.3 : 0.5 }}
              onAnimationComplete={flying ? landed : undefined}
            >
              <img src={st.url} alt="" draggable="false" />
            </motion.span>
          )
        })}

        {/* ---------- frente del bolso ---------- */}
        <svg className="bth-layer" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={id('body')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#a9d3f6" /><stop offset=".22" stopColor="#8fc2ee" /><stop offset=".7" stopColor="#77ade3" /><stop offset="1" stopColor="#5288c2" />
            </linearGradient>
            <linearGradient id={id('bodyV')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".35" stopColor="#fff" stopOpacity="0" />
              <stop offset=".8" stopColor="#1f4777" stopOpacity=".08" /><stop offset="1" stopColor="#1f4777" stopOpacity=".32" />
            </linearGradient>
            <linearGradient id={id('rimShade')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0f2240" stopOpacity="0" /><stop offset="1" stopColor="#0f2240" stopOpacity=".5" />
            </linearGradient>
            <pattern id={id('weave')} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <rect width="3" height="1" fill="#fff" opacity=".07" />
            </pattern>
            <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fdf3cf" /><stop offset=".45" stopColor="#ddb35a" /><stop offset="1" stopColor="#8d6421" />
            </linearGradient>
            <linearGradient id={id('silver')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#c4ccd6" /><stop offset="1" stopColor="#7c8794" />
            </linearGradient>
            <linearGradient id={id('pocket')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9ccbf2" /><stop offset="1" stopColor="#6fa5dc" />
            </linearGradient>
            <clipPath id={id('bodyClip')}><path d="M11 573Q58 581 105 573L110.5 619Q111.5 629 100 629H16Q4.5 629 5.5 619Z" /></clipPath>
          </defs>
          {/* sombra del interior sobre las tiras, justo encima del borde delantero */}
          <path d="M14 573Q58 575 102 573L103 566Q58 570 13 566Z" fill={url('rimShade')} opacity=".8" />
          {/* panel delantero */}
          <path d="M11 573Q58 581 105 573L110.5 619Q111.5 629 100 629H16Q4.5 629 5.5 619Z" fill={url('body')} stroke="#3f72a8" strokeWidth="1" />
          <g clipPath={url('bodyClip')}>
            <rect x="0" y="560" width="120" height="75" fill={url('weave')} />
            <rect x="0" y="560" width="120" height="75" fill={url('bodyV')} />
            {/* fuelle lateral y base */}
            <path d="M99 576L104 627H112V570Z" fill="#2f5b8c" opacity=".22" />
            <path d="M17 576L12 627H4V570Z" fill="#fff" opacity=".12" />
            <path d="M5 621Q58 626 111 621V630H5Z" fill="#2a5384" opacity=".35" />
            <ellipse cx="25" cy="598" rx="7" ry="17" fill="#fff" opacity=".13" />
          </g>
          {/* ribete y cierre del borde delantero */}
          <path d="M11 573Q58 581 105 573" fill="none" stroke="#9fcbf1" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M11 573Q58 581 105 573" fill="none" stroke="#3f72a8" strokeWidth=".6" transform="translate(0 1.6)" opacity=".7" />
          <path d="M13 575.6Q58 583.2 103 575.6" fill="none" stroke="#e9eef5" strokeWidth="1.8" strokeDasharray=".9 1.1" />
          {/* costuras */}
          <g fill="none" stroke="#f3f8ff" strokeWidth=".55" strokeDasharray="1.7 1.3" opacity=".85" strokeLinecap="round">
            <path d="M14 579.5Q58 587 102 579.5" />
            <path d="M14.2 581L9.2 618Q8.8 625.4 16 625.4H100Q107.2 625.4 106.8 618L101.8 581" />
            <path d="M7 619.6Q58 624.4 109 619.6" />
          </g>
          {/* bolsillo con moño */}
          <path d="M40 596H76V611Q76 616 71 616H45Q40 616 40 611Z" fill={url('pocket')} stroke="#4a7fb6" strokeWidth=".7" />
          <path d="M40 596H76V599.5H40Z" fill="#5f97cf" opacity=".55" />
          <path d="M42 600.6H74V610.5Q74 613.8 70.6 613.8H45.4Q42 613.8 42 610.5Z" fill="none" stroke="#f3f8ff" strokeWidth=".5" strokeDasharray="1.5 1.2" opacity=".85" />
          <g transform="translate(58 597.4)">
            <path d="M0 0C-5-5.4-10-3.6-9 .2S-4 4 0 0C5-5.4 10-3.6 9 .2S4 4 0 0Z" fill="#f39ab2" stroke="#c45d7c" strokeWidth=".5" />
            <path d="M0 0L-3.2 6.4M0 0L3.2 6.4" stroke="#f39ab2" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M-6.6-1.6Q-4-2.6-1.6-.4M6.6-1.6Q4-2.6 1.6-.4" fill="none" stroke="#ffd3de" strokeWidth=".6" />
            <circle r="1.7" fill="#f8b6c6" stroke="#c45d7c" strokeWidth=".4" />
          </g>
          {/* asa delantera, caída sobre el frente */}
          <path d="M27 580C24 606 92 606 89 580" fill="none" stroke="#2f5b8c" strokeWidth="6" strokeLinecap="round" opacity=".25" transform="translate(.6 2)" />
          <path d="M27 580C24 606 92 606 89 580" fill="none" stroke="#3a6ca3" strokeWidth="6" strokeLinecap="round" />
          <path d="M27 580C24 606 92 606 89 580" fill="none" stroke="#7fb6e6" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M28.4 581.4C26 603 90 603 87.6 581.4" fill="none" stroke="#fff8ec" strokeWidth=".55" strokeDasharray="1.6 1.4" opacity=".8" />
          <path d="M26.6 584C26.8 596 40 600.4 58 600.4" fill="none" stroke="#fff" strokeWidth=".9" opacity=".35" strokeLinecap="round" />
          {/* lengüetas y remaches */}
          {[27, 89].map((x) => (
            <g key={x}>
              <rect x={x - 4} y="575.4" width="8" height="8.6" rx="1.6" fill="#4a7fb6" />
              <rect x={x - 3.2} y="576.2" width="6.4" height="7" rx="1.2" fill="none" stroke="#f3f8ff" strokeWidth=".45" strokeDasharray="1.2 1" />
              <circle cx={x} cy="579.6" r="1.7" fill={url('metal')} stroke="#7d5719" strokeWidth=".35" />
              <circle cx={x - .5} cy="579.1" r=".5" fill="#fff" opacity=".8" />
            </g>
          ))}
          {/* tirador del cierre colgando */}
          <g transform="translate(104.6 573.6) rotate(8)">
            <rect x="-2.2" y="-1.4" width="4.4" height="4.6" rx="1" fill={url('silver')} stroke="#6c7783" strokeWidth=".35" />
            <path d="M0 3.2V6.2" stroke="#8b95a1" strokeWidth=".9" />
            <path d="M-2.4 6H2.4L2 16.4Q0 18.6-2 16.4Z" fill="#f39ab2" stroke="#c45d7c" strokeWidth=".45" />
            <circle cy="8.4" r=".9" fill={url('metal')} />
            <path d="M-1.2 10.6V15.2" stroke="#fff" strokeWidth=".4" opacity=".6" />
          </g>
        </svg>
      </div>
    </div>
  )
}
