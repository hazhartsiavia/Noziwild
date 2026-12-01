// Défilement doux sur tout le site public (Lenis), synchronisé avec GSAP ScrollTrigger :
// la molette et le pavé tactile glissent au lieu de sauter, les animations au défilement suivent.
// Désactivé dans l'admin et si l'utilisateur préfère moins d'animations. Sur écran tactile, le défilement
// reste celui du téléphone (Lenis ne l'adoucit pas). Rendu une seule fois, dans App.jsx.
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const isAdmin = (path) => /^\/admin(\/|$)/.test(path)

function SmoothScroll() {
  const { pathname, hash } = useLocation()
  const lenisRef = useRef(null)
  const admin = isAdmin(pathname)

  useEffect(() => {
    if (admin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const lenis = new Lenis({
      lerp: 0.09, // plus petit = plus doux
      smoothWheel: true,
      allowNestedScroll: true, // menus, listes et fenêtres qui défilent seules gardent leur défilement
    })
    lenisRef.current = lenis
    window.__lenis = lenis // pour « Retour en haut » (Footer.jsx)
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)

    // Fenêtre ouverte (visionneuse photo…) : la page derrière est bloquée, Lenis aussi
    const sync = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] })

    return () => {
      observer.disconnect()
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
      if (window.__lenis === lenis) window.__lenis = null
    }
  }, [admin])

  // Nouvelle page : on repart du haut, sans glisser (sauf lien vers une ancre #…)
  useEffect(() => {
    if (hash) return
    lenisRef.current?.scrollTo(0, { immediate: true, force: true })
  }, [pathname, hash])

  return null
}

export default SmoothScroll
