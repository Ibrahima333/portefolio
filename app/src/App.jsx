import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useFrames } from './hooks/useFrames'
import { useLenis } from './hooks/useLenis'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import ScrollHero from './components/ScrollHero'
import { About, Skills, Experience, Contact } from './components/Sections'
import CollageFooter from './components/CollageFooter'

// Below-the-fold sections load in their own files, so the first screen arrives sooner.
// They are fetched right after the first paint (while the loader still shows), long before
// the visitor scrolls to them. The fallbacks keep each section's id for the nav links.
const loadStack = () => import('./components/TechStack')
const loadBook = () => import('./components/ProjectBook')
const loadTerminal = () => import('./components/Terminal')
const loadActivities = () => import('./components/Activities')
const loadAssistant = () => import('./components/Assistant')
const TechStack = lazy(loadStack)
const ProjectBook = lazy(loadBook)
const Terminal = lazy(loadTerminal)
const Activities = lazy(loadActivities)
const Assistant = lazy(loadAssistant)
const Hold = ({ id }) => <section id={id} style={{ minHeight: '100vh' }} />

export default function App() {
  const { images, progress, ready } = useFrames()
  const [showLoader, setShowLoader] = useState(true)
  const [heroIn, setHeroIn] = useState(false)

  useEffect(() => { loadStack(); loadBook(); loadTerminal(); loadActivities(); loadAssistant() }, [])

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setShowLoader(false), 500)
    const t2 = setTimeout(() => setHeroIn(true), 500 + 750) // loader curtain is ~1s
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [ready])

  useEffect(() => {
    document.documentElement.style.overflow = showLoader ? 'hidden' : ''
    if (showLoader) window.scrollTo(0, 0)
  }, [showLoader])

  useLenis(!showLoader)

  return (
    <>
      <AnimatePresence>{showLoader && <Loader key="loader" progress={progress} />}</AnimatePresence>
      <Cursor />
      <Nav />
      <main>
        <ScrollHero images={images} ready={ready} revealed={heroIn} />
        <About />
        <Skills />
        <Suspense fallback={<Hold id="stack" />}><TechStack /></Suspense>
        <Suspense fallback={<Hold id="work" />}><ProjectBook /></Suspense>
        <Suspense fallback={<Hold id="terminal" />}><Terminal /></Suspense>
        <Suspense fallback={<Hold id="activities" />}><Activities /></Suspense>
        <Experience />
        <Contact />
      </main>
      <CollageFooter />
      <Suspense fallback={null}><Assistant /></Suspense>
    </>
  )
}
