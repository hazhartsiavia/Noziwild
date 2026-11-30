import React, { useEffect, useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link, A } from '../i18n/router'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { ArrowUpRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageCta, { PAGE_CTA_GOLD } from '../components/PageCta'
import { fetchCircuits, assetUrl } from '../api'
import { useLanguage, useT } from '../i18n/LanguageContext'
import './circuits.css'

gsap.registerPlugin(ScrollTrigger)

/* Constantes partagées : mêmes valeurs que Blog et Contact */
const SECTION_WIDTH = 'w-[90vw] xl:w-[95vw]'
const BUTTON = 'text-sm font-medium px-5 py-2.5 rounded-full'

/* ---------------------------- Données ---------------------------- */

// Ordre d'affichage des régions connues ; une région créée depuis l'admin s'ajoute à la fin
const REGION_ORDER = ['North', 'Highlands', 'South & West', 'East']

/* ----------------------- Utilitaires GSAP ------------------------ */

/* matchMedia scopé à la section (évite que les sélecteurs touchent toute la page)
   + respect de prefers-reduced-motion + nettoyage au démontage. */
function useGsap(scope, setup, deps = []) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope)
    mm.add('(prefers-reduced-motion: no-preference)', () => setup())
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* fromTo qui coupe la transition CSS Tailwind pendant l'animation, puis
   restitue tous les styles d'origine à la fin (clearProps). */
const reveal = (targets, from, to, extra = {}) =>
  gsap.fromTo(
    targets,
    { transition: 'none', ...from },
    { transition: 'none', clearProps: 'all', ...to, ...extra }
  )

/* -------------------------- Composants --------------------------- */

// Carte d'un circuit, d'après le modèle Funway (circuits.css) : photo, badge « 10 jours », région, titre,
// niveau d'effort et durée, puis « Voir le circuit ». Pas de prix ni de note : ils ne sont pas en base.
function CircuitCard({ circuit }) {
  const t = useT('circuits')
  const home = useT('home')
  return (
    <Link to={`/circuits/${circuit.slug}`} className="nzct__card">
      <span className="nzct__photo">
        <img src={assetUrl(circuit.image)} alt="" loading="lazy" />
        <span className="nzct__badge">{t('days', { count: circuit.days })}</span>
      </span>
      <span className="nzct__body">
        <span className="nzct__region">{circuit.regionLabel || circuit.region}</span>
        <span className="nzct__title">{circuit.title}</span>
        <span className="nzct__meta">
          <span className="nzct__level">{circuit.level}</span>
          <span className="nzct__days">{home('strip.days', { days: circuit.days, nights: Math.max(circuit.days - 1, 0) })}</span>
        </span>
        <span className="nzct__foot">{t('view')}<ArrowUpRight aria-hidden="true" /></span>
      </span>
    </Link>
  )
}

function Circuits() {
  const t = useT('circuits')
  const { lang } = useLanguage()
  const [region, setRegion] = useState('All')
  // Circuits lus depuis l'API
  const [circuits, setCircuits] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'

  useEffect(() => {
    let cancelled = false
    fetchCircuits(lang)
      .then((data) => {
        if (cancelled) return
        setCircuits(data.circuits)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [lang])

  // Nom affiché d'une région : traduit par l'API pour les circuits, sinon par le fichier de textes
  const regionLabel = (r) =>
    r === 'All' ? t('all') : circuits.find((c) => c.region === r)?.regionLabel || t('regions')[r] || r

  const present = new Set(circuits.map((c) => c.region))
  const regions = [
    'All',
    ...REGION_ORDER.filter((r) => present.has(r)),
    ...[...present].filter((r) => !REGION_ORDER.includes(r)),
  ]

  const introRef = useRef(null)
  // Trait doré sous l'onglet actif : il glisse d'un onglet à l'autre
  const tabsRef = useRef(null)
  const [ink, setInk] = useState({ opacity: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const active = tabsRef.current?.querySelector('.nzct__tab.is-active')
      if (!active) return
      setInk({ left: active.offsetLeft, width: active.offsetWidth, opacity: 1 })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [region, circuits.length])
  const gridRef = useRef(null)
  const highlightsRef = useRef(null)

  const visible = circuits.filter((c) => region === 'All' || c.region === region)

  /* Onglets : ils montent en cascade à l'arrivée */
  useGsap(introRef, () => {
    reveal('.nzct__tab', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: introRef.current, start: 'top 90%', once: true } })
  })

  /* Cartes (animations douces) : montée en fondu par lots, photo qui se dézoome lentement.
     Rejoué à chaque changement d'onglet. */
  useGsap(gridRef, () => {
    const cards = gsap.utils.toArray('.nzct__card')
    if (!cards.length) return
    gsap.set(cards, { opacity: 0, y: 50, transition: 'none' })
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, clearProps: 'all' })
        gsap.fromTo(batch.map((c) => c.querySelector('.nzct__photo img')), { scale: 1.18 }, { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.09, clearProps: 'transform' })
      },
    })
  }, [region, circuits])

  /* Points forts : chaque carte se dévoile de bas en haut (clip-path) */
  useGsap(highlightsRef, () => {
    reveal(
      '.highlight',
      { clipPath: 'inset(100% 0% 0% 0% round 1.5rem)', y: 30 },
      { clipPath: 'inset(0% 0% 0% 0% round 1.5rem)', y: 0, duration: 1, ease: 'power4.out', stagger: 0.18, scrollTrigger: { trigger: highlightsRef.current, start: 'top 85%', once: true } }
    )
  })

  /* CTA : la carte grandit, le fond se dézoome au scroll, le bouton rebondit */
  // Recalcule les positions une fois les images chargées
  useLayoutEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const t = setTimeout(refresh, 600)
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [])

  return (
    <>
      <main className="relative overflow-hidden w-full bg-[#D5E8E2] flex flex-col items-center">
        <Navbar />
        <PageHero slot="circ.hero" title={t('title')} crumb={t('crumb')} />

        {/* Intro + filtres */}
        <section className={`${SECTION_WIDTH} mt-10 md:mt-16`}>
          {/* Onglets des régions, d'après le modèle : trait et point sous chaque onglet, doré pour l'actif */}
          <div ref={introRef}>
            <h2 className="sr-only">{t('heading')}</h2>
            <div ref={tabsRef} className="nzct__tabs" role="tablist" aria-label={t('region')}>
              <span aria-hidden="true" className="nzct__ink" style={ink} />
              {regions.map((r) => (
                <button key={r} type="button" role="tab" aria-selected={region === r} onClick={() => setRegion(r)} className={`nzct__tab${region === r ? ' is-active' : ''}`}>
                  {r === 'All' ? t('allTab') : regionLabel(r)}
                </button>
              ))}
            </div>
          </div>

          {/* Grille de circuits */}
          <div ref={gridRef}>
            {status === 'loading' && (
              <div role="status" aria-label={t('loading')} className="mt-10 md:mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-9">
                {[0, 1, 2].map((n) => (
                  <div key={n} className="rounded-xl bg-white p-3 animate-pulse">
                    <div className="aspect-[4/3] rounded-md bg-slate-200" />
                    <div className="mx-3 mt-6 h-4 w-1/3 rounded bg-slate-200" />
                    <div className="mx-3 mt-4 mb-6 h-6 w-3/4 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            )}
            {status === 'error' && (
              <div role="alert" className="mt-10 md:mt-16 rounded-3xl bg-white p-8 text-center text-slate-700">
                <p className="text-lg">{t('loadError')}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className={`mt-4 bg-[#074636] hover:bg-[#0a5c47] active:scale-95 transition text-white ${BUTTON}`}
                >
                  {t('reload')}
                </button>
              </div>
            )}
            {status === 'ready' && (visible.length > 0 ? (
              <div className="nzct__grid">
                {visible.map((circuit) => (
                  <CircuitCard key={circuit.slug} circuit={circuit} />
                ))}
              </div>
            ) : (
              <div role="status" className="mt-10 md:mt-16 rounded-3xl bg-white p-8 text-center text-slate-700">
                <p className="text-lg">{t('empty')}</p>
                <button
                  type="button"
                  onClick={() => setRegion('All')}
                  className={`mt-4 bg-[#074636] hover:bg-[#0a5c47] active:scale-95 transition text-white ${BUTTON}`}
                >
                  {t('reset')}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Points forts */}
        <section ref={highlightsRef} className={`${SECTION_WIDTH} mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-3 gap-6`}>
          {t('highlights').map((item) => (
            <div key={item.title} className="highlight rounded-3xl bg-white p-6 md:p-8">
              <h3 className="text-xl md:text-2xl font-bold text-forest">{item.title}</h3>
              <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </section>

        {/* Appel à l'action */}
        <PageCta slot="circ.cta" title={t('ctaTitle')} text={t('ctaText')}>
          <A href="/contact" className={PAGE_CTA_GOLD}>{t('ctaButton')}</A>
        </PageCta>
      </main>

      <Footer />
    </>
  )
}

export default Circuits