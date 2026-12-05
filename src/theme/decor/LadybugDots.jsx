import './decor.css'
export default function LadybugDots({ className = '', style }) {
  return <div className={`decor-dots ${className}`} style={style} aria-hidden="true" data-decor="LadybugDots" />
}
