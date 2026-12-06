import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import WithIntro from './components/WithIntro.jsx'
import Music from './components/Music.jsx'
import Home from './pages/Home.jsx'

const Mundo = lazy(() => import('./pages/Mundo.jsx'))
const Cabina = lazy(() => import('./pages/Cabina.jsx'))
const Detallito = lazy(() => import('./pages/Detallito.jsx'))

export default function App() {
  return (
    <Suspense fallback={null}>
      <Music />
      <Routes>
        <Route path="/" element={<WithIntro variant="home"><Home /></WithIntro>} />
        <Route path="/mundo" element={<WithIntro variant="mundo"><Mundo /></WithIntro>} />
        <Route path="/cabina" element={<WithIntro variant="cabina"><Cabina /></WithIntro>} />
        <Route path="/detallito" element={<WithIntro variant="detallito"><Detallito /></WithIntro>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
