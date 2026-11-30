// Page /excursions, d'après la page « All tours » du modèle Funway (comme Circuits) :
// onglets des lieux (trait doré qui glisse), cartes blanches centrées, puis la journée type et l'appel final.
// Les excursions (textes, photos, lieu, durée) sont en base : admin > Offers > Excursions.
// Autres textes : locales/<langue>/excursions.json.
import React, { useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import PageCta, { PAGE_CTA_GOLD } from '../components/PageCta'
import OffersStatus from '../components/OffersStatus'
import AddToTrip from '../components/AddToTrip'
import { useT } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { A } from '../i18n/router'
import './circuits.css'

gsap.registerPlugin(ScrollTrigger)

const W = 'w-[90vw] max-w-[1480px]'
const BTN = 'inline-flex items-center justify-center text-sm md:text-base font-medium px-6 py-3 rounded-full active:scale-95 transition'
const H2 = 'text-[clamp(1.9rem,3vw,2.9rem)] font-semibold text-forest leading-[1.12] tracking-tight'

// Ordre des onglets : les lieux connus d'abord, un lieu ajouté depuis l'admin s'ajoute à la fin
const REGION_ORDER = ['Nosy Be', 'Diego Suarez']

/* matchMedia scopé + prefers-reduced-motion + nettoyage au démontage */
function useGsap(scope, setup, deps = []) {
  useLayoutEffect(() => {
    if (!scope.current) return undefined
    const mm = gsap.matchMedia(scope)
    mm.add('(prefers-reduced-motion: no-preference)', () => setup())
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* fromTo qui coupe la transition CSS pendant l'animation, puis rend les styles d'origine (clearProps) */
const reveal = (targets, from, to) =>
  gsap.fromTo(targets, { transition: 'none', ...from }, { transition: 'none', clearProps: 'all', ...to })

/* -------------------------- Composants --------------------------- */

// Carte d'une excursion (circuits.css) : photo, badge durée, lieu, titre, niveau et groupe,
// puis « Voir le détail » si l'admin a indiqué une page, et l'ajout au voyage
function ExcursionCard({ item }) {
  const t = useT('excursions')
  const tripItem = { kind: 'excursion', ref: String(item.id), title: item.title, image: item.image, link: item.link || '/excursions', details: [item.duration, item.place].filter(Boolean).join(' · '), price: null, unit: 'person' }
  const photo = (
    <>
      <img src={item.image} alt="" loading="lazy" />
      {item.duration && <span className="nzct__badge">{item.duration}</span>}
    </>
  )
  return (
    <article className="nzct__card">
      {item.link ? <A href={item.link} className="nzct__photo">{photo}</A> : <span className="nzct__photo">{photo}</span>}
      <div className="nzct__body">
        {item.place && <span className="nzct__region">{item.place}</span>}
        <h3 className="nzct__title">{item.link ? <A href={item.link} className="hover:underline underline-offset-4">{item.title}</A> : item.title}</h3>
        {item.text && <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.text}</p>}
        <span className="nzct__meta">
          <span className="nzct__level">{[item.level, item.group].filter(Boolean).join(' · ')}</span>
        </span>
        <span className="nzct__foot">
          {item.link ? <A href={item.link} className="inline-flex items-center gap-2">{t('view')}<ArrowUpRight aria-hidden="true" /></A> : <span />}
          <AddToTrip item={tripItem} variant="icon" />
        </span>
      </div>
    </article>
  )
}

function Excursions() {
  const t = useT('excursions')
  const { offers, status } = useOffers('excursion')
  const [region, setRegion] = useState('All regions')
  const tabsRef = useRef(null)
  const gridRef = useRef(null)
  const dayRef = useRef(null)

  const present = new Set(offers.map((e) => e.region).filter(Boolean))
  const regions = ['All regions', ...REGION_ORDER.filter((r) => present.has(r)), ...[...present].filter((r) => !REGION_ORDER.includes(r))]
  const label = (r) => t('regions')[r] || r
  const visible = offers.filter((e) => region === 'All regions' || e.region === region)

  // Trait doré sous l'onglet actif : il glisse d'un onglet à l'autre
  const [ink, setInk] = useState({ opacity: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const active = tabsRef.current?.querySelector('.nzct__tab.is-active')
      if (active) setInk({ left: active.offsetLeft, width: active.offsetWidth, opacity: 1 })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [region, regions.length])

  /* Onglets puis cartes : montée douce (expo.out), photo qui se dézoome ; rejoué à chaque onglet */
  useGsap(tabsRef, () => {
    reveal('.nzct__tab', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07 })
  }, [regions.length])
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
  }, [region, offers])

  /* Journée type : le trait pointillé se dessine, les étapes montent l'une après l'autre */
  useGsap(dayRef, () => {
    const trigger = { trigger: dayRef.current, start: 'top 80%', once: true }
    reveal('.day-head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: trigger })
    reveal('.day-line', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', delay: 0.2, scrollTrigger: trigger })
    reveal('.day-step', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.15, delay: 0.35, scrollTrigger: trigger })
  })

  // La liste chargée allonge la page : les déclencheurs plus bas recalculent leur position
  useLayoutEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <>
      <main className="w-full overflow-x-clip bg-[#D5E8E2] flex flex-col items-center">
        <Navbar />
        <PageHero slot="exc.hero" alt={t('heroAlt')} title={t('title')} crumb={t('title')} text={t('intro')} />

        {/* Onglets des lieux + cartes */}
        <section id="results" className={`${W} mt-10 md:mt-16 scroll-mt-6`}>
          <h2 className="sr-only">{t('resultsTitle')}</h2>
          {regions.length > 1 && (
            <div ref={tabsRef} className="nzct__tabs" role="tablist" aria-label={t('region')}>
              <span aria-hidden="true" className="nzct__ink" style={ink} />
              {regions.map((r) => (
                <button key={r} type="button" role="tab" aria-selected={region === r} onClick={() => setRegion(r)} className={`nzct__tab${region === r ? ' is-active' : ''}`}>
                  {label(r)}
                </button>
              ))}
            </div>
          )}

          <div ref={gridRef}>
            {status !== 'ready' ? (
              <OffersStatus status={status} className="mt-10" />
            ) : visible.length > 0 ? (
              <div className="nzct__grid">
                {visible.map((item) => <ExcursionCard key={item.id} item={item} />)}
              </div>
            ) : (
              <div className="mt-10 rounded-[20px] bg-white p-10 text-center">
                <p className="text-lg text-slate-700">{t('empty')}</p>
                <button type="button" onClick={() => setRegion('All regions')} className={`${BTN} bg-[#0c3e2e] hover:bg-[#0a5c47] text-white mt-5`}>{t('showAll')}</button>
              </div>
            )}
          </div>
        </section>

        {/* Une journée type, comme l'itinéraire du modèle : trait pointillé et cercles dorés */}
        <section ref={dayRef} className="w-[90vw] max-w-[1300px] mt-20 md:mt-32">
          <div className="day-head text-center">
            <h2 className={H2}>{t('dayTitle')}</h2>
          </div>
          <ol className="relative mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8">
            <span aria-hidden="true" className="day-line hidden md:block absolute left-[12.5%] right-[12.5%] top-[17px] origin-left border-t border-dashed border-[#C49849]/70" />
            {t('steps').map((s, i) => (
              <li key={s.title} className="day-step relative flex flex-col items-center text-center">
                <span className="relative z-10 flex w-9 h-9 items-center justify-center rounded-full bg-[#C49849] text-white text-sm font-semibold">{i + 1}</span>
                <h3 className="mt-5 text-lg md:text-xl font-semibold text-forest">{s.title}</h3>
                <p className="mt-2 max-w-[16rem] text-[15px] md:text-base text-slate-600 leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Appel à l'action */}
        <PageCta slot="exc.cta" title={t('ctaTitle')} text={t('ctaText')}>
          <A href="/contact" className={PAGE_CTA_GOLD}>{t('ctaButton')}</A>
        </PageCta>
      </main>
      <Footer />
    </>
  )
}

export default Excursions
