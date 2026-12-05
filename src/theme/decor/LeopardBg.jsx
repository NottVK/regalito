import './decor.css'
export default function LeopardBg({ className = '', style }) {
  return <div className={`decor-leopard ${className}`} style={style} aria-hidden="true" data-decor="LeopardBg" />
}
