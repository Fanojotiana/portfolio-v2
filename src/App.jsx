import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ExperienceProvider } from './context/Experience.jsx'
import Nav from './components/Nav.jsx'
import Loader from './components/Loader.jsx'
import Settings from './components/Settings.jsx'
import Home from './pages/Home.jsx'

const Projets = lazy(() => import('./pages/Projets.jsx'))
const Stack = lazy(() => import('./pages/Stack.jsx'))
const Parcours = lazy(() => import('./pages/Parcours.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))

export default function App() {
  return (
    <ExperienceProvider>
      <div className="grain">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-star focus:px-4 focus:py-2 focus:text-void"
        >
          Aller au contenu
        </a>
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projets" element={<Projets />} />
              <Route path="/stack" element={<Stack />} />
              <Route path="/parcours" element={<Parcours />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </main>
        <Settings />
      </div>
    </ExperienceProvider>
  )
}
