import './decor.css'
const balloons = [{x:8,y:15,c:'var(--color-pink, #ff8fb8)',d:0},{x:32,y:4,c:'var(--color-red, #d7263d)',d:-2},{x:67,y:10,c:'var(--color-gold, #e9b44c)',d:-4},{x:88,y:20,c:'var(--color-pink, #ff8fb8)',d:-1}]
export default function Balloons({ className = '', style }) {
  return <div className={`decor-overlay ${className}`} style={style} aria-hidden="true" data-decor="Balloons">{balloons.map((b,i)=><svg key={i} className="decor-balloon" style={{left:`${b.x}%`,top:`${b.y}%`,color:b.c,animationDelay:`${b.d}s`}} viewBox="0 0 60 125"><path d="M30 72c-3 16 7 18 1 34s4 16 4 16" fill="none" stroke="var(--color-gold, #e9b44c)" strokeWidth="1.5"/><path d="M30 70l-5 6h10z" fill="currentColor"/><path d="M30 5C13 5 7 18 9 34c2 20 13 36 21 36s19-16 21-36C53 18 47 5 30 5Z" fill="currentColor"/><path d="M19 18q-5 8-3 17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55"/></svg>)}</div>
}
