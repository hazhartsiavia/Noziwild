// Appel final commun des pages, d'après le modèle fourni : bloc arrondi en dégradé vert forêt (index.css : .nz-cta),
// titre et texte en dégradé blanc → or clair à gauche, bouton(s) en pilule à droite (centré sur téléphone),
// avec une marge dessous avant le bloc suivant (le pied de page).
//   <PageCta title={t('ctaTitle')} text={t('ctaText')}>
//     <A href="/contact" className={PAGE_CTA_GOLD}>{t('ctaButton')}</A>
//   </PageCta>
// `slot` et `floats` (anciennes photos de fond) sont encore acceptés mais ne sont plus affichés.
import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const BTN = 'inline-flex items-center justify-center text-sm font-medium px-10 md:px-12 py-3 rounded-full active:scale-95 transition'
// Bouton principal : pilule blanche (comme le modèle) ; secondaire : contour clair
export const PAGE_CTA_GOLD = `${BTN} bg-white hover:bg-[#F6F1E7] text-[#0c3e2e]`
export const PAGE_CTA_GHOST = `${BTN} border border-white/40 hover:bg-white/10 text-white`

function PageCta({ title, text, children, className = '' }) {
  const root = useRef(null)

  // Le bloc monte en fondu, puis le titre, le texte et les boutons (animations douces)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: root.current, start: 'top 85%', once: true }
      gsap.fromTo('.nz-cta', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', clearProps: 'all', scrollTrigger: trigger })
      gsap.fromTo('.pc-in', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.2, clearProps: 'all', scrollTrigger: trigger })
    }, root.current)
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} data-no-reveal className={`w-full flex justify-center mt-16 md:mt-28 mb-16 md:mb-24 ${className}`}>
      <div className="nz-cta flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 text-center md:text-left">
        <div className="max-w-2xl">
          <h2 className="pc-in nz-cta-title">{title}</h2>
          {text && <p className="pc-in nz-cta-text">{text}</p>}
        </div>
        <div className="pc-in flex flex-wrap justify-center md:justify-end gap-3 shrink-0">{children}</div>
      </div>
    </section>
  )
}

export default PageCta
