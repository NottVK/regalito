import './decor.css'
const pieces = Array.from({length: 24}, (_, i) => ({left: (i * 37 + 7) % 100, delay: -(i % 8) * .65, duration: 4 + (i % 5) * .5, color: ['var(--color-red, #d7263d)','var(--color-pink, #ff8fb8)','var(--color-gold, #e9b44c)','var(--color-cream, #fff4e0)'][i % 4]}))
export default function Confetti({ className = '', style }) {
  return <div className={`decor-overlay decor-confetti ${className}`} style={style} aria-hidden="true" data-decor="Confetti">{pieces.map((p,i)=><i key={i} style={{left:`${p.left}%`,background:p.color,animationDelay:`${p.delay}s`,animationDuration:`${p.duration}s`}} />)}</div>
}
