// Page /activities/:slug : détail d'une activité, d'après le modèle Funway (activities/hiking-and-tracking).
// Données réelles : admin > Offers > Activities (titre, photo, texte, type, durée, niveau, groupe, prix,
// meilleure période ; description longue, points forts et "ce qui est inclus" sont facultatifs).
// Adresse : /activities/<id>-<titre-en-slug> ; seul l'id compte (le titre change avec la langue).
import React, { useLayoutEffect, useRef } from 'react'
import { Link, useParams } from '../i18n/router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AddToTrip, { BookingAdd } from '../components/AddToTrip'
import { useLanguage, useT } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { formatPrice, monthName } from '../utils/format'
import { activityPath } from '../utils/activityPath'
import './activities.css'

gsap.registerPlugin(ScrollTrigger)

const W = 'w-[90vw] max-w-[1300px]'
const H2 = 'text-[26px] md:text-[34px] font-semibold leading-tight tracking-tight text-forest'
const BTN = 'inline-flex items-center justify-center w-full h-11 rounded-full text-sm md:text-base font-medium active:scale-95 transition'

const ICONS = {
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  gauge: <><path d="M4 18a9 9 0 1 1 16 0" /><path d="m12 14 4-5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
}
const Icon = ({ name, className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
)

/* Animations douces (expo.out), coupées si l'utilisateur préfère moins d'animations */
function useGsap(scope, setup, deps) {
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
const once = (trigger, start = 'top 88%') => ({ trigger, start, once: true })

// Liste à puces dorées (points forts, ce qui est inclus)
function Bullets({ title, items, icon }) {
  return (
    <div className="gs-block">
      <h2 className={H2}>{title}</h2>
      <ul className="mt-5 flex flex-col gap-3">
        {items.map((x) => (
          <li key={x} className="gs-li flex gap-3 text-base md:text-lg font-medium text-forest leading-snug">
            <span className="mt-0.5 flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-[#C49849] text-white">
              <Icon name={icon} className="w-3.5 h-3.5" />
            </span>
            {x}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ActivityDetail() {
  const { slug = '' } = useParams()
  const t = useT('activities')
  const { lang } = useLanguage()
  const { offers, status } = useOffers('activity')
  const id = Number.parseInt(slug, 10)
  const activity = offers.find((o) => o.id === id)
  const header = useRef(null)
  const body = useRef(null)
  const more = useRef(null)

  // En-tête : fil d'Ariane, titre et infos montent en fondu, la photo se dévoile avec un léger dézoom
  useGsap(header, () => {
    gsap.timeline({ defaults: { ease: 'expo.out', clearProps: 'all' } })
      .fromTo('.ad-crumb', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 1 })
      .fromTo('.ad-title', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3 }, 0.08)
      .fromTo('.ad-meta', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, 0.25)
      .fromTo('.ad-photo', { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5 }, 0.3)
      .fromTo('.ad-photo img', { scale: 1.2 }, { scale: 1, duration: 1.8, clearProps: 'transform' }, 0.3)
  }, [activity?.id])

  // Contenu : titres, textes et puces montent doucement en cascade, la carte suit
  useGsap(body, () => {
    const up = (targets, trigger, extra = {}) =>
      reveal(targets, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: once(trigger), ...extra })
    gsap.utils.toArray('.gs-up').forEach((el) => up(el, el))
    gsap.utils.toArray('.gs-block').forEach((block) => {
      up(block.querySelector('h2'), block)
      up(block.querySelectorAll('.gs-li'), block, { stagger: 0.07, delay: 0.1 })
    })
    reveal('.ad-card', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', scrollTrigger: once('.ad-card', 'top 92%') })
  }, [activity?.id])

  // Autres activités : cartes en fondu par lots
  useGsap(more, () => {
    const cards = gsap.utils.toArray('.nzac__item')
    if (!cards.length) return
    gsap.set(cards, { opacity: 0, y: 50 })
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, clearProps: 'all' }),
    })
  }, [activity?.id, offers.length])

  const crumb = (
    <nav aria-label="Breadcrumb" className="ad-crumb flex flex-wrap items-center gap-x-3 gap-y-1 text-sm md:text-base text-forest">
      <Link to="/" className="hover:text-[#a9813a]">{t('detail.home')}</Link>
      <span aria-hidden="true" className="text-[#C49849]">›</span>
      <Link to="/activities" className="hover:text-[#a9813a]">{t('detail.crumb')}</Link>
    </nav>
  )

  // Chargement, erreur ou activité inconnue
  if (!activity) {
    return (
      <>
        <section className="w-full overflow-x-clip bg-[#D5E8E2] flex flex-col items-center min-h-[70vh]">
          <Navbar />
          <div className={`${W} py-12 md:py-16`}>
            {crumb}
            {status !== 'loading' && (
              <div className="mt-10 flex flex-col items-start gap-5">
                <p className="text-xl text-forest">{t('detail.notFound')}</p>
                <Link to="/activities" className="rounded-full bg-[#C49849] hover:bg-[#a9813a] px-6 py-3 text-white font-medium transition">{t('detail.back')}</Link>
              </div>
            )}
          </div>
        </section>
        <Footer />
      </>
    )
  }

  const facts = [
    ['compass', 'type', activity.type],
    ['clock', 'duration', activity.duration],
    ['gauge', 'level', activity.level],
    ['users', 'group', activity.group],
  ].filter(([, , v]) => v)
  const highlights = (activity.highlights || []).filter(Boolean)
  const included = (activity.included || []).filter(Boolean)
  const months = Array.isArray(activity.months) ? activity.months : []
  const levels = t('levels')
  const others = offers.filter((o) => o.id !== activity.id).slice(0, 4)
  const tripItem = {
    kind: 'activity', ref: String(activity.id), title: activity.title, image: activity.image, link: activityPath(activity),
    details: [activity.duration, activity.level].filter(Boolean).join(' · '), price: activity.price, unit: 'person',
  }

  return (
    <>
      <section className="w-full overflow-x-clip bg-[#D5E8E2] flex flex-col items-center">
        <Navbar />

        {/* En-tête : fil d'Ariane, titre, infos, grande photo */}
        <header ref={header} className={`${W} pt-6 md:pt-10`}>
          {crumb}
          <h1 className="ad-title mt-4 text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.15] tracking-tight text-forest max-w-5xl">{activity.title}</h1>
          {facts.length > 0 && (
            <div className="ad-meta mt-3 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm md:text-base text-slate-600">
              {facts.map(([icon, key, value]) => (
                <span key={key} className="flex items-center gap-2"><Icon name={icon} className="w-5 h-5 text-[#C49849]" />{value}</span>
              ))}
            </div>
          )}
          <div className="ad-photo relative mt-6 md:mt-8 h-[clamp(260px,33vw,430px)] overflow-hidden rounded-[20px] bg-[#BBD9CF]">
            <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
          </div>
        </header>

        {/* Description, points forts, ce qui est inclus ; carte de réservation à droite */}
        <div ref={body} className={`${W} mt-10 md:mt-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-10 lg:gap-16 items-start`}>
          <div>
            <h2 className={`gs-up ${H2}`}>{t('detail.description')}</h2>
            <div className="mt-5 flex flex-col gap-4 max-w-3xl">
              {activity.description && activity.text && (
                <p className="gs-up text-lg md:text-xl text-forest leading-relaxed">{activity.text}</p>
              )}
              {(activity.description || activity.text || '').split(/\n+/).filter(Boolean).map((para, i) => (
                <p key={i} className="gs-up text-base md:text-lg text-slate-700 leading-relaxed">{para}</p>
              ))}
            </div>

            {(highlights.length > 0 || included.length > 0) && (
              <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
                {highlights.length > 0 && <Bullets title={t('detail.highlights')} items={highlights} icon="star" />}
                {included.length > 0 && <Bullets title={t('detail.included')} items={included} icon="check" />}
              </div>
            )}
          </div>

          <aside className="ad-card lg:sticky lg:top-8 rounded-[20px] bg-white p-5 md:p-6 flex flex-col gap-5">
            {activity.price != null && activity.price !== '' && (
              <p className="text-forest">
                <span className="block text-sm text-slate-600">{t('detail.from')}</span>
                <span className="text-3xl font-semibold">{formatPrice(activity.price, lang)}</span>
                <span className="text-sm text-slate-600"> {t('detail.perPerson')}</span>
              </p>
            )}

            {facts.length > 0 && (
              <ul className="flex flex-col divide-y divide-[rgba(12,62,46,.12)]">
                {facts.map(([icon, key, value]) => (
                  <li key={key} className="flex items-center gap-3 py-2.5 text-[15px] text-forest">
                    <Icon name={icon} className="w-5 h-5 shrink-0 text-[#C49849]" />
                    <span className="text-slate-600">{t(`detail.facts.${key}`)}</span>
                    <span className="ml-auto font-medium text-right">{value}</span>
                  </li>
                ))}
              </ul>
            )}

            {months.some((m) => m > 0) && (
              <div>
                <p className="text-sm font-medium text-forest">{t('detail.best')}</p>
                <div className="mt-2.5 grid grid-cols-12 gap-1">
                  {months.map((m, i) => (
                    <div key={i} className="flex flex-col items-center gap-1" title={`${monthName(i + 1, lang, 'long')} : ${levels[m] || '—'}`}>
                      <span className={`h-2 w-full rounded-full ${['bg-[#0c3e2e]/10', 'bg-[#C49849]/40', 'bg-[#C49849]'][m] || 'bg-[#0c3e2e]/10'}`} />
                      <span className="text-[11px] text-slate-600">{monthName(i + 1, lang, 'narrow')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <BookingAdd item={tripItem} />
              <Link to="/contact" className={`${BTN} border border-forest/25 text-forest hover:bg-[#D5E8E2]`}>{t('detail.quote')}</Link>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{t('detail.ctaText')}</p>
          </aside>
        </div>

        {/* Autres activités : mêmes cartes que la page Activités */}
        {others.length > 0 && (
          <div ref={more} className={`${W} mt-16 md:mt-24 mb-16 md:mb-24`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={H2}>{t('detail.more')}</h2>
              <Link to="/activities" className="text-sm md:text-base font-medium text-forest underline underline-offset-4 decoration-[#C49849] hover:text-[#a9813a]">{t('detail.all')}</Link>
            </div>
            <ul className="nzac__grid mt-6 md:mt-8">
              {others.map((a) => (
                <li key={a.id} className="nzac__item">
                  <Link to={activityPath(a)} className="nzac__card block">
                    <div className="nzac__photo">
                      <img src={a.image} alt="" loading="lazy" />
                      <AddToTrip
                        variant="icon"
                        className="nzac__add"
                        item={{ kind: 'activity', ref: String(a.id), title: a.title, image: a.image, link: activityPath(a), details: [a.duration, a.level].filter(Boolean).join(' · '), price: a.price, unit: 'person' }}
                      />
                    </div>
                    <h3 className="nzac__name">{a.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {others.length === 0 && <div className="mb-16 md:mb-24" />}
      </section>
      <Footer />
    </>
  )
}

export default ActivityDetail
