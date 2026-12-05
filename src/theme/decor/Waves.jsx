import './decor.css'
export default function Waves({ className = '', style }) {
  return <div className={`decor-waves ${className}`} style={style} aria-hidden="true" data-decor="Waves"><svg viewBox="0 0 800 100" preserveAspectRatio="none"><path className="decor-wave-back" d="M-400 43 Q-300 5-200 43T0 43T200 43T400 43T600 43T800 43T1000 43T1200 43V100H-400Z"/><path className="decor-wave-front" d="M-400 68 Q-300 30-200 68T0 68T200 68T400 68T600 68T800 68T1000 68T1200 68V100H-400Z"/></svg></div>
}
