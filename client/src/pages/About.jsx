// Page « À propos », d'après le modèle Glamping X (About), couleurs et police de l'accueil :
//   1. titre centré, texte et deux boutons
//   2. mur de photos en 5 colonnes, les colonnes glissent à des vitesses différentes au défilement
//   3. chiffres réels du site (destinations, circuits, excursions, activités)
//   4. notre mission : grande photo + texte
//   5. nos valeurs : 6 points avec icône
//   6. bandeau vert final (contact)
// Textes : locales/<langue>/about.json. Photos : admin > Pages & photos > About (about.gallery.*, about.mission).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { fetchCircuits, fetchDestinations } from '../api'
import { useLanguage, useT } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { PHONE, PHONE_LINK } from '../contactInfo'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SiteMedia from '../components/SiteMedia'
import { usePhoto } from '../sitePhotos'
import { A } from '../i18n/router'
import './about.css'

gsap.registerPlugin(ScrollTrigger)

// Mur de photos : 5 colonnes de 2 photos (numéros des emplacements about.gallery.N) et forme de chaque photo.
// Les colonnes des bords montent à côté du titre (about.css) ; `speed` : déplacement au défilement (px).
const COLUMNS = [
  { photos: [[1, 'tall'], [2, 'square']], speed: -140 },
  { photos: [[3, 'square'], [4, 'tall']], speed: -60 },
  { photos: [[5, 'tall'], [6, 'square']], speed: 0 },
  { photos: [[7, 'square'], [8, 'tall']], speed: -60 },
  { photos: [[9, 'tall'], [10, 'square']], speed: -140 },
]

/* ---------------------------- Icônes des valeurs ---------------------------- */
const ICONS = {
  team: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />,
  tag: <><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1.5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8.5 15l2 2 4-4" /></>,
  leaf: <><path d="M11 20A7 7 0 0 1 4 13c0-6 6-9 16-10-1 10-4 16-10 16" /><path d="M4 20c4-5 7-7 11-9" /></>,
}
const VALUE_ICONS = ['team', 'compass', 'chat', 'tag', 'calendar', 'leaf']
const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>
)

/* ---------------------------- Chiffres réels ---------------------------- */
// Lus dans la base : rien n'est inventé ; un chiffre indisponible n'est pas affiché
function useRealStats() {
  const { lang } = useLanguage()
  const t = useT('about')
  const [counts, setCounts] = useState({ destinations: null, circuits: null })
  const excursions = useOffers('excursion')
  const activities = useOffers('activity')
  useEffect(() => {
    let cancelled = false
    fetchDestinations(lang).then((d) => !cancelled && setCounts((c) => ({ ...c, destinations: d.destinations?.length ?? null }))).catch(() => {})
    fetchCircuits(lang).then((d) => !cancelled && setCounts((c) => ({ ...c, circuits: d.circuits?.length ?? null }))).catch(() => {})
    return () => { cancelled = true }
  }, [lang])
  const ready = (state) => (state.status === 'ready' ? state.offers.length : null)
  return [
    ['destinations', counts.destinations],
    ['circuits', counts.circuits],
    ['excursions', ready(excursions)],
    ['activities', ready(activities)],
  ].filter(([, value]) => value).map(([key, value]) => ({ key, value, label: t(`stats.${key}`) }))
}

// Chiffre qui compte de 0 à sa valeur quand il entre à l'écran
function CountUp({ value }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const n = { v: 0 }
      el.textContent = '0'
      gsap.to(n, {
        v: value, duration: 1.8, ease: 'expo.out',
        onUpdate: () => { el.textContent = String(Math.round(n.v)) },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    })
    return () => { mm.revert(); el.textContent = String(value) }
  }, [value])
  return <span ref={ref}>{value}</span>
}

/* ---------------------------- Page ---------------------------- */
function About() {
  const t = useT('about')
  const photo = usePhoto()
  const stats = useRealStats()
  const root = useRef(null)
  const values = t('values')

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ease = 'expo.out'
      const once = (trigger, start = 'top 88%') => ({ trigger, start, once: true })

      // Titre, texte et boutons montent en fondu ; les photos du mur se dévoilent de bas en haut
      gsap.fromTo('.nzab__hero > *', { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease, stagger: 0.1, clearProps: 'all' })
      gsap.fromTo('.nzab__shot', { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.6, ease, stagger: { each: 0.07, from: 'center' }, delay: 0.25, clearProps: 'clipPath',
      })
      gsap.fromTo('.nzab__shot img', { scale: 1.25 }, { scale: 1, duration: 2, ease, stagger: { each: 0.07, from: 'center' }, delay: 0.25, clearProps: 'transform' })

      // Ordinateur : chaque colonne glisse à sa vitesse pendant le défilement
      mm.add('(min-width: 768px)', () => {
        gsap.utils.toArray('.nzab__col').forEach((col, i) => {
          if (!COLUMNS[i].speed) return
          gsap.to(col, { y: COLUMNS[i].speed, ease: 'none', scrollTrigger: { trigger: '.nzab__wall', start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
        })
      })

      // Chiffres, mission, valeurs, bandeau final : montée douce en cascade
      gsap.fromTo('.nzab__stat', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, clearProps: 'all', scrollTrigger: once('.nzab__stats') })
      gsap.fromTo('.nzab__mission-photo', { clipPath: 'inset(0% 100% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease, clearProps: 'clipPath', scrollTrigger: once('.nzab__mission') })
      gsap.fromTo('.nzab__mission-photo img, .nzab__mission-photo video', { scale: 1.2 }, { scale: 1, duration: 2, ease, clearProps: 'transform', scrollTrigger: once('.nzab__mission') })
      gsap.fromTo('.nzab__mission-text > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, delay: 0.2, clearProps: 'all', scrollTrigger: once('.nzab__mission') })
      gsap.fromTo('.nzab__values-head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, clearProps: 'all', scrollTrigger: once('.nzab__values-head') })
      gsap.fromTo('.nzab__value', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.08, clearProps: 'all', scrollTrigger: once('.nzab__values-grid') })
      gsap.fromTo('.nzab__cta', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease, clearProps: 'all', scrollTrigger: once('.nzab__cta', 'top 92%') })
      gsap.fromTo('.nzab__cta-inner > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, delay: 0.2, clearProps: 'all', scrollTrigger: once('.nzab__cta', 'top 92%') })
    })
    return () => mm.revert()
  }, [])

  // La page s'allonge quand les chiffres arrivent : les déclencheurs plus bas recalculent leur position
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(frame)
  }, [stats.length])

  return (
    <>
      <main ref={root} className="nzab w-full bg-[#D5E8E2] flex flex-col items-center overflow-x-clip">
        <Navbar />

        {/* 1. Titre centré */}
        <header className="nzab__hero">
          <p className="nzab__eyebrow">{t('eyebrow')}</p>
          <h1 className="nzab__title">{t('title')}</h1>
          <p className="nzab__text">{t('text')}</p>
          <div className="nzab__buttons">
            <A href="/contact?type=quote" className="nzab__btn nzab__btn--gold">{t('quote')}</A>
            <A href="/circuits" className="nzab__btn nzab__btn--ghost">{t('circuits')}</A>
          </div>
        </header>

        {/* 2. Mur de photos */}
        <div className="nzab__wall" aria-hidden="true">
          {COLUMNS.map((col, i) => (
            <div key={i} className={`nzab__col nzab__col--${i + 1}`}>
              {col.photos.map(([n, shape]) => (
                <div key={n} className={`nzab__shot nzab__shot--${shape}`}>
                  <img src={photo(`about.gallery.${n}`)} alt="" loading={i === 2 ? 'eager' : 'lazy'} />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* 3. Chiffres réels */}
        {stats.length > 0 && (
          <ul className="nzab__stats">
            {stats.map((s) => (
              <li key={s.key} className="nzab__stat">
                <p className="nzab__stat-value"><CountUp value={s.value} /></p>
                <p className="nzab__stat-label">{s.label}</p>
              </li>
            ))}
          </ul>
        )}

        {/* 4. Notre mission */}
        <section className="nzab__mission">
          <div className="nzab__mission-photo">
            <SiteMedia slot="about.mission" alt={t('missionImageAlt')} className="w-full h-full object-cover" />
          </div>
          <div className="nzab__mission-text">
            <p className="nzab__eyebrow">{t('missionLabel')}</p>
            <h2 className="nzab__h2">{t('missionTitle')}</h2>
            <p className="nzab__body">{t('missionText')}</p>
          </div>
        </section>

        {/* 5. Nos valeurs */}
        <section className="nzab__values">
          <div className="nzab__values-head">
            <div>
              <p className="nzab__eyebrow">{t('valuesLabel')}</p>
              <h2 className="nzab__h2">{t('valuesTitle')}</h2>
            </div>
            <div className="nzab__buttons">
              <A href="/contact?type=quote" className="nzab__btn nzab__btn--gold">{t('quote')}</A>
              <A href="/destinations" className="nzab__btn nzab__btn--ghost">{t('explore')}</A>
            </div>
          </div>
          <ul className="nzab__values-grid">
            {Array.isArray(values) && values.map((v, i) => (
              <li key={v.title} className="nzab__value">
                <span className="nzab__value-icon"><Icon name={VALUE_ICONS[i]} /></span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Bandeau vert final */}
        <section className="nzab__cta">
          <div className="nzab__cta-inner">
            <h2>{t('ctaTitle')}</h2>
            <p>{t('ctaText')}</p>
            <div className="nzab__buttons">
              <A href="/contact" className="nzab__btn nzab__btn--gold">{t('ctaButton')}</A>
              <a href={PHONE_LINK} className="nzab__btn nzab__btn--light">{PHONE}</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export default About
