// Page « À propos », d'après le modèle Glamping X (About), couleurs et police de l'accueil :
//   1. titre centré, texte et deux boutons
//   2. mosaïque de 7 photos ; en défilant, celle du milieu remplit l'écran et un contenu apparaît dessus
//      (titre, boutons, texte, 4 cartes dont les chiffres réels du site : destinations, circuits, excursions, activités)
//   3. notre histoire : mission, vision et valeurs, avec une photo découpée en 4 cadres
//   4. bandeau vert final (contact)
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
// Carte « Ce que nous organisons » : pages Services [clé de nav.json, adresse] ; celle du milieu en avant
// Photo de « Notre histoire » découpée en 4 cadres : [x, y, largeur, hauteur] en fraction du bloc
// (comme la référence : colonne gauche coupée haut, colonne droite coupée bas)
const STORY_TILES = [
  [0, 0, 0.44, 0.37],
  [0, 0.37, 0.44, 0.63],
  [0.44, 0, 0.56, 0.71],
  [0.44, 0.71, 0.56, 0.29],
]
// Ordre « en losange » comme le modèle : courtes en haut et en bas, la plus longue au milieu
const OFFER_LINKS = [
  ['links.transport', '/transport'],
  ['links.food', '/food-dining'],
  ['links.guides', '/guides'],
  ['links.equipment', '/equipment-rentals'],
  ['links.accommodation', '/accommodation'],
]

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
          .fromTo('.nzab__imm-stat', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: ease2 }, 1.55)
          .fromTo('.nzab__imm-pill', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, ease: ease2 }, 1.6)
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
      // Notre histoire : texte qui monte, cases de la grille en cascade, les 4 morceaux de photo se dévoilent
      gsap.fromTo('.nzab__story-text > :not(dl)', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, clearProps: 'all', scrollTrigger: once('.nzab__story') })
      gsap.fromTo('.nzab__story-cell', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease, stagger: 0.1, clearProps: 'all', scrollTrigger: once('.nzab__story-grid') })
      gsap.fromTo('.nzab__tile', { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease, stagger: 0.12, clearProps: 'clipPath', scrollTrigger: once('.nzab__story-photo') })
      gsap.fromTo('.nzab__tile img', { scale: 1.15 }, { scale: 1, duration: 2, ease, stagger: 0.12, clearProps: 'transform', scrollTrigger: once('.nzab__story-photo') })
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
                {/* 1. Équipe locale + les 4 chiffres réels du site (destinations, circuits, excursions, activités) */}
                <div className="nzab__glass nzab__imm-card">
                  <h3>{t('imm.cardTitle')}</h3>
                  {stats.length > 0 && (
                    <ul className="nzab__imm-stats">
                      {stats.map((s) => (
                        <li key={s.key} className="nzab__imm-stat">
                          <p className="nzab__imm-stat-value">{s.value}</p>
                          <p>{s.label}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {/* 2. Photo */}
                <div className="nzab__imm-card nzab__imm-photo">
                  <img src={photo('about.gallery.7')} alt={t('imm.photoAlt')} loading="lazy" />
                </div>
                {/* 3. Ce que nous organisons : liens des pages Voyager */}
                <nav className="nzab__glass nzab__imm-card nzab__imm-offer" aria-label={t('imm.offer')}>
                  {OFFER_LINKS.map(([key, href], i) => (
                    <A key={href} href={href} className={`nzab__imm-pill${i === 2 ? ' is-on' : Math.abs(i - 2) === 1 ? ' is-near' : ''}`}>{nav(key)}</A>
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

        {/* 3. Notre histoire : mission, vision et valeurs en une section (d'après la référence) :
            texte et grille encadrée à gauche, une photo découpée en 4 morceaux à droite */}
        <section className="nzab__story">
          <div className="nzab__story-text">
            <p className="nzab__story-eyebrow"><span aria-hidden="true" />{t('story.eyebrow')}</p>
            <h2 className="nzab__story-title">{t('missionTitle')}</h2>
            <p className="nzab__story-body"><strong>{t('story.lead')}</strong> {t('missionText')}</p>
            <dl className="nzab__story-grid">
              <div className="nzab__story-cell">
                <dt>{t('story.mission')}</dt>
                <dd>{t('story.missionText')}</dd>
              </div>
              <div className="nzab__story-cell">
                <dt>{t('story.vision')}</dt>
                <dd>{t('story.visionText')}</dd>
              </div>
              <div className="nzab__story-cell nzab__story-cell--wide">
                <dt>{t('story.values')}</dt>
                <dd>
                  <ul className="nzab__story-values">
                    {Array.isArray(values) && values.map((v) => <li key={v.title}>{v.title}</li>)}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>

          {/* Une seule photo, montrée à travers 4 cadres arrondis séparés par un fin espace */}
          <div className="nzab__story-photo" role="img" aria-label={t('missionImageAlt')}>
            {STORY_TILES.map(([x, y, w, h], i) => (
              <div
                key={i}
                className="nzab__tile"
                style={{
                  left: `calc(${x * 100}% + ${x ? 3 : 0}px)`,
                  top: `calc(${y * 100}% + ${y ? 3 : 0}px)`,
                  width: `calc(${w * 100}% - ${(x ? 3 : 0) + (x + w < 1 ? 3 : 0)}px)`,
                  height: `calc(${h * 100}% - ${(y ? 3 : 0) + (y + h < 1 ? 3 : 0)}px)`,
                }}
              >
                <img
                  src={photo('about.mission')}
                  alt=""
                  loading="lazy"
                  style={{ width: `${100 / w}%`, height: `${100 / h}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }}
                />
              </div>
            ))}
          </div>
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
