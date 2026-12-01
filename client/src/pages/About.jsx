// Page « À propos », d'après le modèle Glamping X (About), couleurs et police de l'accueil :
//   1. titre centré, texte et deux boutons
//   2. mosaïque de 7 photos d'un bord à l'autre de l'écran (celles des bords à côté du titre)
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
import Icone from '../assets/logo/icon.svg'
import './about.css'

gsap.registerPlugin(ScrollTrigger)

// Mosaïque de photos, mesurée sur le modèle (écran de 1 901 px, bloc de 1 901 × 981 px) :
// [x, y, largeur, hauteur] en px du modèle, convertis en % pour suivre la largeur de l'écran.
// Photos des bords plus hautes, à côté du titre ; en bas, une grande photo sur deux colonnes.
const MOSAIC_W = 1901
const MOSAIC_H = 981
const MOSAIC = [
  [0, 0, 354, 520],      // 1 : bord gauche, en haut
  [384, 221, 357, 300],  // 2
  [772, 221, 357, 656],  // 3 : centre, haute
  [1159, 221, 358, 760], // 4 : très haute
  [1547, 0, 354, 520],   // 5 : bord droit, en haut
  [0, 541, 741, 440],    // 6 : large, sur deux colonnes
  [1547, 541, 354, 313], // 7
]
const pct = (v, total) => `${(v / total) * 100}%`
// Photo qui s'agrandit au défilement (index dans MOSAIC) : la haute photo du centre
const GROW = 2
// Carte « Ce que nous organisons » : pages Voyager [clé de nav.json, adresse] ; celle du milieu en avant
const OFFER_LINKS = [
  ['links.circuits', '/circuits'],
  ['links.excursions', '/excursions'],
  ['links.activities', '/activities'],
  ['links.longStay', '/long-stay'],
  ['links.tailorMade', '/tailor-made'],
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
  const nav = useT('nav')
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
        clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.6, ease, stagger: { each: 0.08, from: 'center' }, delay: 0.25, clearProps: 'clipPath',
      })
      gsap.fromTo('.nzab__shot img', { scale: 1.25 }, { scale: 1, duration: 2, ease, stagger: { each: 0.08, from: 'center' }, delay: 0.25, clearProps: 'transform' })

      // Ordinateur : pendant que la mosaïque reste à l'écran, la photo du milieu grandit jusqu'à le remplir
      // (coins qui s'effacent) et les autres s'écartent en fondu. Suit le défilement, dans les deux sens.
      mm.add('(min-width: 1024px)', () => {
        const wall = root.current.querySelector('.nzab__wall')
        const scroll = { trigger: '.nzab__pin', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true }
        // Puis, sur la photo en plein écran : voile sombre, titre, boutons et texte, enfin les 4 cartes qui montent
        const ease2 = 'power3.out'
        gsap.timeline({ scrollTrigger: scroll })
          .to('.nzab__shot--grow', {
            left: 0, top: 0, width: '100%', height: () => window.innerHeight, borderRadius: 0, ease: 'power2.inOut', duration: 1,
          }, 0)
          .to('.nzab__shot:not(.nzab__shot--grow)', { opacity: 0, scale: 0.92, ease: 'power1.in', duration: 0.6 }, 0)
          .fromTo('.nzab__imm', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0.95)
          .fromTo('.nzab__imm-shade', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.95)
          .fromTo('.nzab__imm-title', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: ease2 }, 1.05)
          .fromTo('.nzab__imm-buttons > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: ease2 }, 1.2)
          .fromTo('.nzab__imm-text', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: ease2 }, 1.25)
          .fromTo('.nzab__imm-card', { y: 140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.09, ease: ease2 }, 1.35)
          .fromTo('.nzab__imm-pill', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: ease2 }, 1.6)
          .fromTo('.nzab__imm-bar span', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: ease2 }, 1.65)
          .to({}, { duration: 0.35 }) // un temps de lecture avant que la page reprenne
        // La photo agrandie reste centrée dans son cadre pendant qu'il change de forme
        if (wall) gsap.set('.nzab__shot--grow img', { objectPosition: '50% 50%' })
      })

      // Téléphone et tablette : le contenu sur photo monte en douceur quand il arrive à l'écran
      mm.add('(max-width: 1023px)', () => {
        gsap.fromTo('.nzab__imm-bg', { scale: 1.2 }, { scale: 1, duration: 2, ease, clearProps: 'transform', scrollTrigger: once('.nzab__imm', 'top 90%') })
        gsap.fromTo('.nzab__imm-top > *, .nzab__imm-buttons > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.08, clearProps: 'all', scrollTrigger: once('.nzab__imm', 'top 80%') })
        gsap.utils.toArray('.nzab__imm-card').forEach((card) => {
          gsap.fromTo(card, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, clearProps: 'all', scrollTrigger: once(card, 'top 92%') })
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

        {/* 2. Mosaïque de photos ; sur ordinateur, elle reste à l'écran pendant le défilement
            et la photo du milieu s'agrandit jusqu'à le remplir (about.css : .nzab__pin, .nzab__sticky) */}
        <div className="nzab__pin">
          <div className="nzab__sticky">
            <div className="nzab__wall" aria-hidden="true">
              {MOSAIC.map(([x, y, w, h], i) => (
                <div
                  key={i}
                  className={`nzab__shot${i === GROW ? ' nzab__shot--grow' : ''}`}
                  style={{ left: pct(x, MOSAIC_W), top: pct(y, MOSAIC_H), width: pct(w, MOSAIC_W), height: pct(h, MOSAIC_H) }}
                >
                  <img src={photo(`about.gallery.${i + 1}`)} alt="" />
                </div>
              ))}
            </div>

            {/* Sur la photo en plein écran : titre, boutons, texte, puis 4 cartes vitrées (apparition au défilement).
                Téléphone : bloc vert normal sous la mosaïque. */}
            <div className="nzab__imm">
              <img className="nzab__imm-bg" src={photo(`about.gallery.${GROW + 1}`)} alt="" loading="lazy" />
              <div className="nzab__imm-shade" aria-hidden="true" />
              <div className="nzab__imm-top">
                <div>
                  <h2 className="nzab__imm-title">{t('imm.title')}</h2>
                  <div className="nzab__imm-buttons">
                    <A href="/contact?type=quote" className="nzab__btn nzab__btn--white">{t('quote')}</A>
                    <A href="/circuits" className="nzab__btn nzab__btn--light">{t('circuits')}</A>
                  </div>
                </div>
                <p className="nzab__imm-text">{t('imm.text')}</p>
              </div>

              <div className="nzab__imm-cards">
                {/* 1. Équipe locale + un vrai chiffre du site */}
                <div className="nzab__glass nzab__imm-card">
                  <h3>{t('imm.cardTitle')}</h3>
                  <p>{t('imm.cardText')}</p>
                  {stats[0] && (
                    <div className="nzab__imm-stat">
                      <p className="nzab__imm-stat-value">{stats[0].value}</p>
                      <p>{stats[0].label}</p>
                      <span className="nzab__imm-bar" aria-hidden="true"><span /></span>
                    </div>
                  )}
                </div>
                {/* 2. Photo */}
                <div className="nzab__imm-card nzab__imm-photo">
                  <img src={photo('about.gallery.7')} alt={t('imm.photoAlt')} loading="lazy" />
                </div>
                {/* 3. Ce que nous organisons : liens des pages Voyager */}
                <nav className="nzab__glass nzab__imm-card nzab__imm-offer" aria-label={t('imm.offer')}>
                  {OFFER_LINKS.map(([key, href], i) => (
                    <A key={href} href={href} className={`nzab__imm-pill${i === 2 ? ' is-on' : ''}`}>{nav(key)}</A>
                  ))}
                </nav>
                {/* 4. Notre promesse, signée de l'équipe (pas un avis client) */}
                <figure className="nzab__imm-card nzab__imm-quote">
                  <blockquote>{t('imm.quote')}</blockquote>
                  <figcaption>
                    <img src={Icone} alt="" />
                    <span><strong>{t('imm.sign')}</strong>{t('imm.signRole')}</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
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
