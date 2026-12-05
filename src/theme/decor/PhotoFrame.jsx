import './decor.css'
export default function PhotoFrame({ variant = 'cumpleaños', children, className = '', style }) {
  return <div className={`decor-frame ${className}`} style={style} data-decor="PhotoFrame" data-variant={variant}><div className="decor-frame-content">{children}</div></div>
}
