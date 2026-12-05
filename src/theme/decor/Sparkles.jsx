import './decor.css'
export default function Sparkles({ className = '', style }) {
  return <div className={`decor-overlay ${className}`} style={style} aria-hidden="true" data-decor="Sparkles">{[[10,20],[28,70],[51,14],[72,62],[90,27],[48,85]].map(([x,y],i)=><svg key={i} className="decor-sparkle" style={{left:`${x}%`,top:`${y}%`,animationDelay:`${-i * .5}s`}} viewBox="0 0 24 24"><path d="M12 0c1.4 7.5 4.5 10.6 12 12-7.5 1.4-10.6 4.5-12 12C10.6 16.5 7.5 13.4 0 12 7.5 10.6 10.6 7.5 12 0Z" fill="var(--color-gold, #e9b44c)"/></svg>)}</div>
}
