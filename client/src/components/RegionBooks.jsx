// Étagère des carnets (page Destinations) : un livre cartonné par région, posé à plat comme sur la photo de
// référence (couverture blanc cassé, grand titre en couleur, grande illustration plate au centre). Un clic ouvre le livre : la couverture pivote,
// puis la page affiche le carnet de cette région (DestinationBook). Une région sans destination dans l'admin
// porte la mention « Bientôt » et ne s'ouvre pas. Styles : regionBooks.css.
import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useT } from '../i18n/LanguageContext'
import { usePhoto } from '../sitePhotos'
import './regionBooks.css'

gsap.registerPlugin(ScrollTrigger)

import { REGION_BOOKS } from './regionBooksData'

/* ---------------- Illustrations plates (une par région) ---------------- */
const ART = {
  // Le Nord : îlot, palmier, mer turquoise
  'The North': (
    <>
      <circle cx="150" cy="52" r="22" fill="#FFE29A" />
      <path d="M0 150 Q50 138 100 150 T200 150 V200 H0Z" fill="#3FA7A8" />
      <path d="M0 166 Q50 154 100 166 T200 166 V200 H0Z" fill="#2B8C8E" />
      <ellipse cx="96" cy="150" rx="52" ry="12" fill="#F4E2B8" />
      <path d="M96 148 C94 118 100 98 112 80" stroke="#7A5233" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M112 80 C96 70 80 74 70 86 C86 80 98 82 112 80Z M112 80 C124 64 142 62 152 70 C138 70 124 74 112 80Z M112 80 C108 62 116 48 128 42 C122 56 118 68 112 80Z M112 80 C128 80 142 90 146 102 C134 92 122 86 112 80Z" fill="#2F7D4E" />
    </>
  ),
  // Les Hautes Terres : rizières en terrasses et petite maison
  'The Highlands': (
    <>
      <circle cx="46" cy="50" r="18" fill="#FFF3C4" />
      <path d="M0 120 Q60 80 120 104 T200 96 V200 H0Z" fill="#7FAF5E" />
      <path d="M0 140 Q60 104 120 126 T200 118 V200 H0Z" fill="#5E9444" />
      <path d="M0 160 Q60 128 120 148 T200 140 V200 H0Z" fill="#477A33" />
      <path d="M0 180 Q60 152 120 170 T200 162 V200 H0Z" fill="#35602A" />
      <g stroke="#CFE3B8" strokeWidth="1.5" fill="none" opacity=".7">
        <path d="M10 132 Q60 100 110 118" /><path d="M20 152 Q70 124 130 140" /><path d="M30 172 Q80 148 150 160" />
      </g>
      <path d="M140 92 h22 v16 h-22z" fill="#B5543A" /><path d="M136 94 l15 -12 l15 12z" fill="#6E2F20" />
    </>
  ),
  // L'Ouest : baobab au coucher du soleil
  "The West": (
    <>
      <circle cx="100" cy="118" r="44" fill="#FFD08A" />
      <path d="M0 160 H200 V200 H0Z" fill="#C46A2B" />
      <path d="M88 160 C90 128 88 96 84 70 H116 C112 96 110 128 112 160Z" fill="#6B3A1F" />
      <g stroke="#6B3A1F" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M86 72 C78 60 70 56 60 56" /><path d="M92 70 C88 54 92 46 98 40" /><path d="M108 70 C112 54 120 48 130 46" /><path d="M114 72 C124 64 134 64 142 66" />
      </g>
      <g fill="#4F7A3A"><ellipse cx="58" cy="54" rx="12" ry="7" /><ellipse cx="98" cy="38" rx="12" ry="7" /><ellipse cx="132" cy="44" rx="12" ry="7" /><ellipse cx="144" cy="64" rx="11" ry="6" /></g>
    </>
  ),
  // Le Sud : canyon et soleil
  'The South': (
    <>
      <circle cx="148" cy="54" r="20" fill="#FFF1C9" />
      <path d="M0 200 V118 L30 112 L36 92 L70 90 L76 122 L110 126 L116 100 L150 98 L158 130 L200 128 V200Z" fill="#C9743A" />
      <path d="M0 200 V150 L40 144 L48 128 L84 130 L92 156 L140 158 L148 142 L200 146 V200Z" fill="#A9582A" />
      <path d="M0 200 V176 L60 170 L120 182 L200 176 V200Z" fill="#7E3F1D" />
      <g stroke="#E39A5E" strokeWidth="1.5" opacity=".7"><path d="M40 100 H66" /><path d="M120 108 H146" /><path d="M52 138 H80" /></g>
    </>
  ),
  // L'Est : forêt tropicale, grandes feuilles
  'The East': (
    <>
      <circle cx="56" cy="48" r="16" fill="#FFF0F3" />
      <path d="M100 200 C60 160 50 110 70 70 C96 100 108 150 100 200Z" fill="#2E7D4F" />
      <path d="M104 200 C130 150 160 120 190 112 C182 150 150 186 104 200Z" fill="#3E9A62" />
      <path d="M96 200 C70 170 30 158 6 162 C24 186 60 200 96 200Z" fill="#256B42" />
      <g stroke="#9FD3AE" strokeWidth="2" fill="none" opacity=".8">
        <path d="M100 196 C88 150 82 110 72 76" /><path d="M108 196 C134 160 160 132 186 116" /><path d="M92 198 C66 184 38 172 10 164" />
      </g>
      <circle cx="140" cy="70" r="6" fill="#F28FA6" /><circle cx="152" cy="80" r="4" fill="#F28FA6" />
    </>
  ),
}

function Cover({ region, name, count, soon, onOpen }) {
  const t = useT('destinations')
  const photo = usePhoto()
  const look = REGION_BOOKS[region.name]
  return (
    <li className="nzrb__item" style={{ '--tilt': `${look.tilt}deg` }}>
      <button
        type="button"
        className={`nzrb__book${soon ? ' is-soon' : ''}${look.slot ? ' nzrb__book--mock' : ''}`}
        style={{ '--cover': look.color, '--ink': look.ink, '--title': look.title }}
        onClick={(e) => !soon && onOpen(region.name, e.currentTarget)}
        disabled={soon}
        aria-label={soon ? `${name} — ${t('shelf.soon')}` : t('shelf.open', { name })}
      >
        {look.slot ? (
          // Image d'un livre entier (dos, épaisseur et reflet compris) : posée telle quelle sur la table
          <span className="nzrb__mock">
            <img src={photo(look.slot)} alt="" />
            {soon && <span className="nzrb__soon">{t('shelf.soon')}</span>}
          </span>
        ) : (
          <>
            <span className="nzrb__face">
              <span className="nzrb__title">{name}</span>
              <svg className="nzrb__art" viewBox="0 0 200 200" aria-hidden="true">{ART[region.name]}</svg>
              <span className="nzrb__count">{soon ? t('shelf.soon') : t(count === 1 ? 'book.countOne' : 'book.count', { count })}</span>
            </span>
            <span className="nzrb__edge" aria-hidden="true" />
            <span className="nzrb__spine" aria-hidden="true" />
          </>
        )}
      </button>
    </li>
  )
}

// regions : [{ name (anglais), … }] ; names : noms affichés ; counts : { [name]: nombre de destinations }
function RegionBooks({ regions, names, counts, onOpen }) {
  const t = useT('destinations')
  const root = useRef(null)

  // Les livres se posent sur la table l'un après l'autre (montée douce, inclinaison qui s'installe)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: root.current, start: 'top 80%', once: true }
      gsap.fromTo('.nzrb__head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1, clearProps: 'all', scrollTrigger: trigger })
      gsap.fromTo('.nzrb__item', { y: 80, opacity: 0, rotate: 0 }, { y: 0, opacity: 1, rotate: (i, el) => parseFloat(el.style.getPropertyValue('--tilt')), duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: 0.1, clearProps: 'transform,opacity', scrollTrigger: trigger })
    }, root.current)
    return () => mm.revert()
  }, [])

  // Ouverture : la couverture pivote comme un vrai livre, les autres livres s'effacent, puis le carnet s'affiche
  const open = (region, el) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onOpen(region); return }
    const others = [...root.current.querySelectorAll('.nzrb__item')].filter((li) => !li.contains(el))
    gsap.timeline({ onComplete: () => onOpen(region) })
      .to(others, { opacity: 0, y: 30, duration: 0.5, ease: 'power2.in', stagger: 0.03 }, 0)
      .to(el, { scale: 1.08, rotate: 0, duration: 0.45, ease: 'power2.out' }, 0)
      .to(el.querySelector('.nzrb__face, .nzrb__mock img'), { rotateY: -150, transformOrigin: 'left center', duration: 0.75, ease: 'power2.inOut' }, 0.3)
      .to(el, { opacity: 0, duration: 0.25 }, 0.85)
  }

  return (
    <section ref={root} id="carnets" className="nzrb scroll-mt-8">
      <div className="nzrb__head">
        <p className="nz-eyebrow">{t('book.eyebrow')}</p>
        <h2 className="nz-title">{t('shelf.title')}</h2>
        <p className="nz-lead">{t('shelf.text')}</p>
      </div>
      <ul className="nzrb__table">
        {regions.map((r, i) => (
          <Cover key={r.name} region={r} name={names[i]} count={counts[r.name] || 0} soon={!counts[r.name]} onOpen={open} />
        ))}
      </ul>
    </section>
  )
}

export default RegionBooks
