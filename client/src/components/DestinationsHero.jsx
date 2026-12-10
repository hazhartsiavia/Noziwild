// Haut de la page Destinations, d'après le modèle fourni (« Escape Into Nature's Beauty »), avec la barre de
// navigation des autres pages, la police et les couleurs de Noziwild. Données réelles uniquement :
//   - à gauche : titre (avec une petite photo en pilule), texte, boutons, trait pointillé avec le numéro,
//     puis les cartes des destinations (admin > Destinations), avec compteur, points et flèches ;
//   - à droite : grande photo de la destination choisie, ses lieux à voir en étiquettes flottantes,
//     région / meilleure période / durée conseillée en pastilles ; sur grand écran, la photo prend toute la
//     hauteur et le haut de la barre de navigation (langue, connexion, devis) se loge dans son encoche.
// Les destinations défilent seules toutes les 6 s (sauf au survol ou si l'utilisateur limite les animations).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Clock, MapPin, Sun } from 'lucide-react'
import Navbar from './Navbar'
import { useT } from '../i18n/LanguageContext'
import { A } from '../i18n/router'
import { usePhoto } from '../sitePhotos'
import { useDestinations } from '../pages/destinationsData'
import './destinationsHero.css'

const pad = (n) => String(n).padStart(2, '0')
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const AUTOPLAY = 6000

// Textes : ceux de la page Destinations (destinations.json → list) ; « Madagascar » en doré dans le titre
function DestinationsHero({ ready = true }) {
  const t = useT('home')
  const td = useT('destinations')
  const tl = (k, v) => td(`list.${k}`, v)
  const photo = usePhoto()
  const { destinations } = useDestinations()
  const list = Object.values(destinations)
  const [index, setIndex] = useState(0)
  const [hover, setHover] = useState(false)
  const root = useRef(null)
  const track = useRef(null)
  const current = list[index] || null
  const total = list.length

  const go = (to) => total && setIndex(((to % total) + total) % total)

  // Défilement automatique des destinations
  useEffect(() => {
    if (!ready || hover || total < 2 || reduced()) return undefined
    const timer = setTimeout(() => go(index + 1), AUTOPLAY)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, hover, ready, total])

  // La carte choisie reste visible : la rangée avance carte par carte (cartes toujours entières)
  useEffect(() => {
    const row = track.current
    const card = row?.children[index]
    if (!card) return
    row.scrollTo({ left: card.offsetLeft - row.children[0].offsetLeft, behavior: reduced() ? 'auto' : 'smooth' })
  }, [index])

  // Entrée du haut de page (douce, expo.out)
  useLayoutEffect(() => {
    if (!ready || reduced() || !root.current) return undefined
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.nzhd__title-line', { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.1)
        .fromTo('.nzhd__pill', { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2 }, 0.5)
        .fromTo('.nzhd__eyebrow, .nzhd__text, .nzhd__actions', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, clearProps: 'all' }, 0.45)
        .fromTo('.nzhd__visual', { clipPath: 'inset(8% 8% 8% 8% round 28px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, duration: 1.6, clearProps: 'clipPath' }, 0.2)
        .fromTo('.nzhd__cards-wrap, .nzhd__tab', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, clearProps: 'all' }, 0.7)
    }, root)
    return () => ctx.revert()
  }, [ready])

  // Changement de destination : la photo se dézoome, étiquettes et pastilles montent en douceur
  useLayoutEffect(() => {
    if (!root.current || reduced()) return undefined
    const ctx = gsap.context(() => {
      gsap.fromTo('.nzhd__photo.is-on', { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' })
      gsap.fromTo('.nzhd__tag', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, delay: 0.25, ease: 'expo.out' })
      gsap.fromTo('.nzhd__chip', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, delay: 0.35, ease: 'expo.out' })
      gsap.fromTo('.nzhd__count-num', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out' })
    }, root)
    return () => ctx.revert()
  }, [index])

  const tags = current ? [current.regionLabel, ...(current.visit || []).slice(0, 3).map((p) => p.name)] : []

  return (
    <section ref={root} className="nzhd" aria-label={tl('eyebrow')}>
      <Navbar />

      <div className="nzhd__card" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        {/* ---------- texte ---------- */}
        <div className="nzhd__left">
          <p className="nzhd__eyebrow">{tl('eyebrow')}</p>
          <h1 className="nzhd__title">
            <span className="nzhd__title-mask">
              <span className="nzhd__title-line">
                {tl('title1')}
                <span className="nzhd__pill" aria-hidden="true"><img src={photo('dest.hero.1')} alt="" /></span>
              </span>
            </span>
            <span className="nzhd__title-mask">
              <span className="nzhd__title-line"><em>{tl('title2')}</em></span>
            </span>
          </h1>
          <p className="nzhd__text">{tl('intro')}</p>
          <div className="nzhd__actions">
            <A href={current ? `/destinations/${current.slug}` : '/destinations'} className="nzhd__round" aria-label={t('heroExplore')}>
              <ArrowUpRight aria-hidden="true" />
            </A>
            {/* à côté de la flèche : trait pointillé avec le numéro de la destination montrée */}
            {/* flèches précédente / suivante de part et d'autre du numéro */}
            <div className="nzhd__rule">
              <span className="nzhd__rule-mid">
                {total > 1 && <button type="button" className="nzhd__step" onClick={() => go(index - 1)} aria-label={td('book.prev')}><ArrowLeft aria-hidden="true" /></button>}
                <span className="nzhd__rule-num" aria-hidden="true"><span className="nzhd__count-num">{pad(index + 1)}</span></span>
                {total > 1 && <button type="button" className="nzhd__step" onClick={() => go(index + 1)} aria-label={td('book.next')}><ArrowRight aria-hidden="true" /></button>}
              </span>
            </div>
          </div>

          {/* cartes des destinations, compteur, points, flèches */}
          {total > 0 && (
            <div className="nzhd__cards-wrap">
              <div className="nzhd__count">
                <p><strong>{index + 1}</strong>/{total}</p>
                <div className="nzhd__dots" aria-hidden="true">
                  {list.map((d, i) => <span key={d.slug} className={i === index ? 'is-on' : ''} />)}
                </div>
              </div>
              <ul ref={track} className="nzhd__cards">
                {list.map((d, i) => (
                  <li key={d.slug}>
                    <button type="button" className={`nzhd__dest${i === index ? ' is-on' : ''}`} onClick={() => go(i)} aria-pressed={i === index}>
                      <span className="nzhd__dest-img"><img src={d.image} alt="" loading="lazy" /></span>
                      <span className="nzhd__dest-name">{d.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ---------- grande photo ---------- */}
        <div className="nzhd__visual">
          {list.map((d, i) => (
            <img key={d.slug} src={d.image} alt={i === index ? d.name : ''} className={`nzhd__photo${i === index ? ' is-on' : ''}`} />
          ))}
          {!total && <img src={photo('dest.hero.2')} alt="" className="nzhd__photo is-on" />}
          <div className="nzhd__shade" aria-hidden="true" />

          {/* étiquettes flottantes : région et lieux à voir de la destination */}
          {tags.map((label, i) => (
            <span key={`${index}-${label}`} className={`nzhd__tag nzhd__tag--${i + 1}`}>{label}</span>
          ))}

          {current && (
            <A href={`/destinations/${current.slug}`} className="nzhd__name">
              <MapPin aria-hidden="true" />{current.name}
            </A>
          )}

          {/* pastilles : infos pratiques réelles */}
          {current && (
            <ul className="nzhd__chips">
              {current.regionLabel && <li className="nzhd__chip"><Sun aria-hidden="true" />{current.regionLabel}</li>}
              {current.best && <li className="nzhd__chip"><CalendarDays aria-hidden="true" />{current.best}</li>}
              {current.stay && <li className="nzhd__chip"><Clock aria-hidden="true" />{current.stay}</li>}
            </ul>
          )}

          {/* encoche en haut à droite : sur grand écran, la photo monte jusque sous la bande du haut et
              le drapeau, « Connexion » et « Demander un devis » de la barre de navigation s'y logent */}
          <span className="nzhd__tab" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

export default DestinationsHero
