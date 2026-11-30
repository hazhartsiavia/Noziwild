// Page /cruise-excursions, d'après le modèle Funway (page « All tours », comme Circuits) :
// onglets des ports (trait doré qui glisse), temps à terre, cartes blanches centrées,
// puis nos engagements, la journée d'escale (trait pointillé et cercles dorés), les questions et l'appel final.
// Les excursions sont en base : admin > Offers > Cruise excursions (hours = durée, transferts compris ;
// port = id d'un des ports ci-dessous). Autres textes : locales/<langue>/cruise.json (listes dans le même ordre).
import React, { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import PageCta, { PAGE_CTA_GOLD } from '../components/PageCta'
import OffersStatus from '../components/OffersStatus'
import AddToTrip from '../components/AddToTrip'
import { useT } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { A } from '../i18n/router'
import { usePhoto } from '../sitePhotos'
import './circuits.css'

gsap.registerPlugin(ScrollTrigger)

const W = 'w-[90vw] max-w-[1300px]'
const H2 = 'text-[clamp(1.9rem,3vw,2.9rem)] font-semibold text-forest leading-[1.12] tracking-tight'

// Ports : id (champ `port` des excursions) et nom ; sous-titre et texte dans cruise.json → ports
const PORTS = [
  { id: 'nosybe', name: 'Nosy Be' },
  { id: 'diego', name: 'Diego Suarez' },
]

const TIMELINE = ['08:00', '08:30', '09:00', '14:00', '16:30']

const fmt = (h) => (Number.isInteger(h) ? `${h} h` : `${Math.floor(h)} h 30`)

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
const reveal = (targets, from, to) =>
  gsap.fromTo(targets, { transition: 'none', ...from }, { transition: 'none', clearProps: 'all', ...to })
const up = (targets, trigger, extra = {}) =>
  reveal(targets, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 85%', once: true }, ...extra })

/* -------------------------- Composants --------------------------- */

// Carte d'une excursion (circuits.css) : badge du thème, durée, titre, texte, barre du temps à terre
function ExcursionCard({ item, ashore }) {
  const t = useT('cruise')
  const fits = item.hours <= ashore
  const spare = Math.round((ashore - item.hours) * 60)
  const pct = Math.min(100, (item.hours / ashore) * 100)
  return (
    <article className={`nzct__card ${fits ? '' : 'opacity-55'}`}>
      <span className="nzct__photo">
        <img src={item.image} alt="" loading="lazy" />
        {t('tags')[item.tag] && <span className="nzct__badge">{t('tags')[item.tag]}</span>}
      </span>
      <div className="nzct__body">
        <span className="nzct__region">{fmt(item.hours)}</span>
        <h3 className="nzct__title">{item.title}</h3>
        {item.text && <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.text}</p>}
        <span className="nzct__meta flex-col !items-stretch">
          <span aria-hidden="true" className="block h-1.5 rounded-full bg-[#0c3e2e]/10 overflow-hidden">
            <span className="block h-full rounded-full bg-[#C49849]" style={{ width: `${pct}%` }} />
          </span>
          <span className="text-[13px] text-slate-600">{fits ? t('spare', { minutes: spare }) : t('tooLong')}</span>
        </span>
        <span className="nzct__foot">
          <span />
          <AddToTrip variant="icon" item={{ kind: 'cruise', ref: String(item.id), title: item.title, image: item.image, link: '/cruise-excursions', details: fmt(item.hours), price: null, unit: 'person' }} />
        </span>
      </div>
    </article>
  )
}

function CruiseExcursions() {
  const t = useT('cruise')
  const photo = usePhoto()
  const { offers, status } = useOffers('cruise')
  const [port, setPort] = useState('nosybe')
  const [ashore, setAshore] = useState(6)
  const tabsRef = useRef(null)
  const gridRef = useRef(null)
  const restRef = useRef(null)

  const portTexts = t('ports')
  const list = offers
    .filter((e) => e.port === port)
    .sort((a, b) => (a.hours <= ashore ? 0 : 1) - (b.hours <= ashore ? 0 : 1) || a.hours - b.hours)
  const fitting = list.filter((e) => e.hours <= ashore).length
  const current = PORTS.findIndex((p) => p.id === port)

  // Trait doré sous l'onglet actif
  const [ink, setInk] = useState({ opacity: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const active = tabsRef.current?.querySelector('.nzct__tab.is-active')
      if (active) setInk({ left: active.offsetLeft, width: active.offsetWidth, opacity: 1 })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [port])

  useGsap(tabsRef, () => {
    reveal('.nzct__tab', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07 })
    up('.cr-plan > *', '.cr-plan', { stagger: 0.1 })
  })

  // Cartes : montée douce par lots, photo qui se dézoome ; rejoué à chaque port
  useGsap(gridRef, () => {
    const cards = gsap.utils.toArray('.nzct__card')
    if (!cards.length) return
    gsap.set(cards, { y: 50, transition: 'none' })
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, { y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, clearProps: 'transform,transition' })
        gsap.fromTo(batch.map((c) => c.querySelector('.nzct__photo img')), { scale: 1.18 }, { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.09, clearProps: 'transform' })
      },
    })
  }, [port, offers])

  // Engagements, journée d'escale, questions : montée douce en cascade
  useGsap(restRef, () => {
    up('.cr-promises-head > *', '.cr-promises-head', { stagger: 0.1 })
    up('.cr-promise', '.cr-promises', { stagger: 0.1 })
    up('.cr-day-head > *', '.cr-day-head', { stagger: 0.1 })
    reveal('.cr-line', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.cr-day', start: 'top 85%', once: true } })
    up('.cr-step', '.cr-day', { stagger: 0.12, delay: 0.2 })
    up('.cr-faq > *', '.cr-faq', { stagger: 0.1 })
  })

  useLayoutEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <>
      <main className="w-full overflow-x-clip bg-[#D5E8E2] flex flex-col items-center">
        <Navbar />
        <PageHero slot="cruise.hero" alt={t('heroAlt')} title={t('title')} crumb={t('eyebrow')} text={t('intro')} />

        {/* Ports (onglets), temps à terre, excursions */}
        <section id="plan" className="w-[90vw] max-w-[1480px] mt-10 md:mt-16 scroll-mt-6">
          <h2 className="sr-only">{t('planTitle')}</h2>
          <div ref={tabsRef}>
            <div className="nzct__tabs" role="tablist" aria-label={t('planTitle')}>
              <span aria-hidden="true" className="nzct__ink" style={ink} />
              {PORTS.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={port === p.id} onClick={() => setPort(p.id)} className={`nzct__tab${port === p.id ? ' is-active' : ''}`}>
                  {p.name}
                </button>
              ))}
            </div>

            {/* Port choisi + temps à terre */}
            <div className="cr-plan mx-auto mt-10 md:mt-14 grid max-w-[1300px] grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6 lg:gap-12 items-center">
              <div className="relative overflow-hidden rounded-[20px] aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[300px] text-white">
                <img key={port} src={photo(`cruise.port.${port}`)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#072a1f]/85 via-[#072a1f]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="text-sm text-white/80">{portTexts[current]?.sub}</p>
                  <p className="text-3xl md:text-4xl font-semibold">{PORTS[current].name}</p>
                  <p className="mt-1 text-[15px] md:text-base text-white/85">{portTexts[current]?.text}</p>
                </div>
              </div>
              <div className="rounded-[20px] bg-white p-6 md:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="ashore" className="text-base md:text-lg font-medium text-forest">{t('ashore')}</label>
                  <p className="text-3xl md:text-4xl font-semibold text-forest" aria-live="polite">{fmt(ashore)}</p>
                </div>
                <input id="ashore" type="range" min="3" max="10" step="0.5" value={ashore} onChange={(e) => setAshore(Number(e.target.value))} className="mt-5 w-full accent-[#C49849]" />
                <div className="flex justify-between text-xs md:text-sm text-slate-500"><span>3 h</span><span>10 h</span></div>
                <p className="mt-3 text-sm text-slate-600">{t('ashoreHint')}</p>
                <p className="mt-4 pt-4 border-t border-[rgba(12,62,46,.12)] text-[15px] text-slate-600">{t('planText')}</p>
              </div>
            </div>
          </div>

          <div ref={gridRef}>
            {status === 'ready' ? (
              <>
                <p role="status" className="mt-10 md:mt-14 text-center text-sm md:text-base text-slate-700">{t('fit', { fit: fitting, total: list.length, port: PORTS[current].name })}</p>
                <div className="nzct__grid !mt-6">
                  {list.map((item) => <ExcursionCard key={item.id} item={item} ashore={ashore} />)}
                </div>
              </>
            ) : (
              <OffersStatus status={status} className="mt-10" />
            )}
          </div>
        </section>

        <div ref={restRef} className="w-full flex flex-col items-center">
          {/* Nos engagements : trois colonnes sur fond blanc */}
          <section className={`${W} mt-20 md:mt-32`}>
            <div className="cr-promises-head text-center">
              <h2 className={H2}>{t('promisesTitle')}</h2>
            </div>
            <ul className="cr-promises mt-10 md:mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
              {t('promises').map((p) => (
                <li key={p.title} className="cr-promise rounded-[20px] bg-white p-6 md:p-8">
                  <span aria-hidden="true" className="block w-10 h-[3px] rounded-full bg-[#C49849]" />
                  <h3 className="mt-5 text-xl md:text-[22px] font-semibold text-forest">{p.title}</h3>
                  <p className="mt-2 text-[15px] md:text-base text-slate-600 leading-relaxed">{p.text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Une journée d'escale, comme l'itinéraire du modèle */}
          <section className={`cr-day ${W} mt-20 md:mt-32`}>
            <div className="cr-day-head text-center">
              <h2 className={H2}>{t('timelineTitle')}</h2>
              <p className="mt-3 text-base md:text-lg text-slate-600">{t('timelineText')}</p>
            </div>
            <ol className="relative mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-5 gap-8">
              <span aria-hidden="true" className="cr-line hidden md:block absolute left-[10%] right-[10%] top-[17px] origin-left border-t border-dashed border-[#C49849]/70" />
              {TIMELINE.map((time, i) => (
                <li key={time} className="cr-step relative flex flex-col items-center text-center">
                  <span className="relative z-10 flex w-9 h-9 items-center justify-center rounded-full border-2 border-[#C49849] bg-[#D5E8E2]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C49849]" />
                  </span>
                  <p className="mt-4 text-2xl md:text-[28px] font-semibold text-forest">{time}</p>
                  <p className="mt-1 text-[15px] md:text-base text-slate-600">{t('timeline')[i]}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Questions */}
          <section className={`cr-faq ${W} mt-20 md:mt-32 grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8 lg:gap-16`}>
            <h2 className={H2}>{t('faqTitle')}</h2>
            <div className="rounded-[20px] bg-white px-6 md:px-10">
              {t('faqs').map((f) => (
                <details key={f.q} className="group border-b border-[rgba(12,62,46,.12)] last:border-b-0 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base md:text-lg font-medium text-forest">
                    {f.q}
                    <span aria-hidden="true" className="shrink-0 w-8 h-8 rounded-full bg-[#C49849] text-white flex items-center justify-center group-open:rotate-45 transition-transform duration-500">+</span>
                  </summary>
                  <p className="mt-3 pr-12 text-[15px] md:text-base text-slate-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Groupe */}
        <PageCta slot="cruise.cta" title={t('groupTitle')} text={t('groupText')}>
          <A href="/contact?type=cruise-group" className={PAGE_CTA_GOLD}>{t('groupButton')}</A>
        </PageCta>
      </main>
      <Footer />
    </>
  )
}

export default CruiseExcursions
