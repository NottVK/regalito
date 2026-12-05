import { motion, useReducedMotion } from 'framer-motion'

// Aparece al hacer scroll (se desactiva con prefers-reduced-motion).
export default function Reveal({ children, delay = 0, y = 36, className = '', style, as = 'div' }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  )
}
