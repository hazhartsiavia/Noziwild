// Page /long-stay, d'après le modèle Funway (couleurs et police de l'accueil, contenu centré sur 1 300 px) :
//   bannière commune, chiffres de la formule, texte + deux photos (comme la description d'une activité),
//   formules en onglets (trait doré qui glisse), un mois semaine par semaine (itinéraire en trait pointillé),
//   services en cartes blanches, appel final.
// Les formules (onglet, textes, points, photo) sont en base : admin > Offers > Long stays.
// Autres textes : locales/<langue>/longstay.json (listes dans le même ordre qu'ici).
import React, { useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import PageCta, { PAGE_CTA_GOLD, PAGE_CTA_GHOST } from '../components/PageCta'
import OffersStatus from '../components/OffersStatus'
import AddToTrip from '../components/AddToTrip'
import { useT } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { usePhoto } from '../sitePhotos'
import { A } from '../i18n/router'
import './circuits.css'
import './activities.css'

gsap.registerPlugin(ScrollTrigger)

const W = 'w-[90vw] max-w-[1300px]'
const H2 = 'text-[clamp(1.9rem,3vw,2.9rem)] font-semibold text-forest leading-[1.12] tracking-tight'

// Lieux des 4 semaines (noms propres, non traduits) ; textes dans longstay.json → weeks
const WEEK_PLACES = ['Antananarivo', 'Diego Suarez', 'Ambanja', 'Nosy Be']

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
const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true })
const up = (targets, trigger, extra = {}) =>
  reveal(targets, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: once(trigger), ...extra })
const unveil = (targets, trigger, extra = {}) =>
  reveal(targets, { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'expo.out', scrollTrigger: once(trigger), ...extra })

/* -------------------------- Sections --------------------------- */

// Chiffres de la formule, centrés comme les chiffres du modèle
function Facts() {
  const t = useT('longstay')
  const root = useRef(null)
  useGsap(root, () => up('.ls-fact', root.current, { stagger: 0.1 }))
  return (
    <ul ref={root} className={`${W} mt-12 md:mt-20 flex flex-wrap justify-center gap-x-[clamp(32px,7vw,120px)] gap-y-8 text-center`}>
      {t('facts').map((f) => (
        <li key={f.label} className="ls-fact">
          <p className="text-[clamp(40px,4.6vw,72px)] font-semibold leading-none tracking-tight text-forest">{f.value}</p>
          <p className="mt-3 text-[15px] md:text-base text-slate-600">{f.label}</p>
        </li>
      ))}
    </ul>
  )
}

// Texte à gauche, deux photos à droite (une grande, une plus petite), comme la galerie d'une activité
function Manifesto() {
  const photo = usePhoto()
  const t = useT('longstay')
  const root = useRef(null)
  useGsap(root, () => {
    up('.man-text > *', root.current, { stagger: 0.1 })
    unveil('.man-shot', root.current, { stagger: 0.15 })
    reveal('.man-shot img', { scale: 1.2 }, { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.15, scrollTrigger: once(root.current) })
  })
  return (
    <section ref={root} className={`${W} mt-20 md:mt-32 grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center`}>
      <div className="man-text">
        <h2 className={H2}>{t('manTitle')}</h2>
        <p className="mt-6 text-base md:text-lg text-slate-700 leading-[1.7]">{t('manText1')}</p>
        <p className="mt-4 text-base md:text-lg text-slate-700 leading-[1.7]">{t('manText2')}</p>
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-2.5 h-[clamp(300px,36vw,520px)]">
        <div className="man-shot relative overflow-hidden rounded-[20px] bg-[#BBD9CF]">
          <img src={photo('long.manage.1')} alt={t('manAlt1')} className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="man-shot relative overflow-hidden rounded-[20px] bg-[#BBD9CF] mt-[18%]">
          <img src={photo('long.manage.2')} alt={t('manAlt2')} className="absolute inset-0 w-full h-full object-cover" />
        </div>
      </div>
    </section>
  )
}

// Formules : onglets du modèle (trait doré qui glisse), puis une carte blanche photo + texte
function Formats() {
  const t = useT('longstay')
  const { offers: formats, status } = useOffers('longstay')
  const [active, setActive] = useState(0)
  const f = formats[active] || formats[0]
  const root = useRef(null)
  const tabsRef = useRef(null)
  const first = useRef(true)

  const [ink, setInk] = useState({ opacity: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabsRef.current?.querySelector('.nzct__tab.is-active')
      if (tab) setInk({ left: tab.offsetLeft, width: tab.offsetWidth, opacity: 1 })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [active, formats.length])

  useGsap(root, () => {
    up('.fmt-head > *', root.current, { stagger: 0.1 })
    up('.nzct__tab', root.current, { stagger: 0.07, delay: 0.1 })
    up('.fmt-panel', root.current, { delay: 0.2 })
  }, [formats.length])

  // Changement d'onglet : la photo se dévoile avec un léger dézoom, le texte monte
  useGsap(root, () => {
    if (first.current) { first.current = false; return }
    reveal('.fmt-frame', { clipPath: 'inset(0% 0% 0% 100% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.2, ease: 'expo.out' })
    reveal('.fmt-frame img', { scale: 1.2 }, { scale: 1, duration: 1.6, ease: 'expo.out' })
    reveal('.fmt-body > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: 'expo.out' })
  }, [active])

  return (
    <section ref={root} id="formats" className="w-[90vw] max-w-[1480px] mt-20 md:mt-32 scroll-mt-6">
      <div className="fmt-head text-center">
        <h2 className={H2}>{t('formatsTitle')}</h2>
      </div>

      {!f && <OffersStatus status={status} empty className="mt-8" />}
      {f && (
        <>
          <div ref={tabsRef} role="tablist" aria-label={t('formatsTitle')} className="nzct__tabs mt-10 md:mt-14">
            <span aria-hidden="true" className="nzct__ink" style={ink} />
            {formats.map((item, i) => (
              <button key={item.id} type="button" role="tab" aria-selected={active === i} onClick={() => setActive(i)} className={`nzct__tab${active === i ? ' is-active' : ''}`}>
                {item.tab}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="fmt-panel mx-auto mt-10 md:mt-14 max-w-[1300px] grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-14 items-center rounded-[28px] bg-white p-3 md:p-4 lg:pr-12">
            <div className="fmt-frame relative aspect-[4/3] lg:aspect-[6/5] overflow-hidden rounded-[20px] bg-[#BBD9CF]">
              <img key={f.id} src={f.image} alt={f.title} className="absolute inset-0 w-full h-full object-cover" />
            </div>
            <div className="fmt-body px-3 pb-5 lg:p-0">
              <p className="text-sm md:text-base font-semibold text-[#a9813a]">{f.tab}</p>
              <h3 className="mt-2 text-[26px] md:text-[34px] font-semibold leading-tight tracking-tight text-forest">{f.title}</h3>
              <p className="mt-4 text-base md:text-lg text-slate-600 leading-[1.7]">{f.text}</p>
              <ul className="mt-6 flex flex-col gap-3">
                {f.points.map((p) => (
                  <li key={p} className="flex gap-3 text-base md:text-lg font-medium text-forest leading-snug">
                    <span aria-hidden="true" className="mt-[9px] w-1.5 h-1.5 shrink-0 rounded-full bg-[#C49849]" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <AddToTrip variant="dark" item={{ kind: 'longstay', ref: String(f.id), title: f.title, image: f.image, link: '/long-stay', details: f.tab, price: null, unit: null }} />
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

// Un mois, semaine par semaine : itinéraire du modèle (trait pointillé, cercles dorés, lignes fines)
function Weeks() {
  const photo = usePhoto()
  const t = useT('longstay')
  const root = useRef(null)
  useGsap(root, () => {
    up('.wk-head > *', root.current, { stagger: 0.1 })
    reveal('.wk-track', { scaleY: 0 }, { scaleY: 1, duration: 1.8, ease: 'expo.inOut', scrollTrigger: once('.wk-list') })
    gsap.utils.toArray('.wk-row').forEach((row) => {
      up(row.querySelectorAll('.wk-text > *'), row, { stagger: 0.08 })
      unveil(row.querySelector('.wk-shot'), row)
    })
  })
  return (
    <section ref={root} className={`${W} mt-20 md:mt-32`}>
      <div className="wk-head flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h2 className={`${H2} max-w-2xl`}>{t('weeksTitle')}</h2>
        <p className="text-base md:text-lg text-slate-600 max-w-md">{t('weeksText')}</p>
      </div>
      <ol className="wk-list relative mt-10 md:mt-14">
        <span aria-hidden="true" className="wk-track absolute left-[18px] top-10 bottom-10 origin-top -translate-x-1/2 border-l border-dashed border-[#C49849]/70" />
        {t('weeks').map((w, i) => (
          <li key={w.week} className="wk-row relative pl-14 md:pl-16">
            <span aria-hidden="true" className="absolute left-0 top-8 md:top-10 z-10 flex w-9 h-9 items-center justify-center rounded-full bg-[#C49849] text-white text-sm font-semibold">{i + 1}</span>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-5 md:gap-10 items-center py-6 md:py-8 border-b border-[rgba(12,62,46,.15)]">
              <div className="wk-text">
                <p className="text-sm md:text-base font-medium text-[#a9813a]">{w.week}</p>
                <h3 className="mt-1 text-[22px] md:text-[26px] font-semibold text-forest">{WEEK_PLACES[i]}</h3>
                <p className="mt-2 max-w-2xl text-base md:text-lg text-slate-600 leading-relaxed">{w.text}</p>
              </div>
              <div className="wk-shot relative w-full sm:w-[220px] md:w-[260px] aspect-[4/3] overflow-hidden rounded-[14px] bg-[#BBD9CF]">
                <img src={photo(`long.week.${i + 1}`)} alt={WEEK_PLACES[i]} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

// Services : cartes blanches façon polaroïd, comme la page Activités (activities.css)
function Services() {
  const photo = usePhoto()
  const t = useT('longstay')
  const root = useRef(null)
  useGsap(root, () => {
    up('.svc-head > *', root.current, { stagger: 0.1 })
    up('.svc-card', '.svc-grid', { stagger: 0.08 })
  })
  return (
    <section ref={root} className="w-[90vw] max-w-[1480px] mt-20 md:mt-32">
      <div className="svc-head text-center">
        <h2 className={H2}>{t('servicesTitle')}</h2>
      </div>
      <ul className="svc-grid mt-10 md:mt-14 flex flex-wrap justify-center gap-[clamp(14px,1.6vw,28px)]">
        {t('services').map((s, i) => (
          <li key={s.title} className="svc-card w-[calc(50%-8px)] md:w-[calc(33.333%-19px)] lg:w-[calc(20%-23px)]">
            <article className="nzac__card h-full">
              <div className="nzac__photo">
                <img src={photo(`long.service.${i + 1}`)} alt="" loading="lazy" />
              </div>
              <h3 className="nzac__name !pb-1">{s.title}</h3>
              <p className="px-3 pb-4 text-center text-[14px] md:text-[15px] text-slate-600 leading-snug">{s.text}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LongStay() {
  const t = useT('longstay')
  // Les photos et formules chargées allongent la page : les déclencheurs recalculent leur position
  useLayoutEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const timer = setTimeout(refresh, 600)
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(timer)
    }
  }, [])

  return (
    <>
      <main className="w-full bg-[#D5E8E2] flex flex-col items-center overflow-x-clip">
        <Navbar />
        <PageHero slot="long.hero" alt={t('heroAlt')} title={t('titleLabel')} crumb={t('eyebrow')} />
        <Facts />
        <Manifesto />
        <Formats />
        <Weeks />
        <Services />
        <PageCta slot="long.cta" title={t('finalTitle')} text={t('finalText')}>
          <A href="/contact" className={PAGE_CTA_GOLD}>{t('planButton')}</A>
          <A href="/circuits" className={PAGE_CTA_GHOST}>{t('browse')}</A>
        </PageCta>
      </main>
      <Footer />
    </>
  )
}

export default LongStay
