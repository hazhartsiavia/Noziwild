// Carnet de destinations (page Destinations) : un livre dont on tourne les pages en 3D.
//   Ordinateur : livre ouvert, deux pages. 1re double page : présentation du carnet + sommaire ;
//                puis une double page par destination (photo à gauche, texte, lieux à voir et lien à droite).
//   Téléphone  : une page à la fois (présentation, puis une page par destination), qui se tourne aussi.
// On tourne les pages avec les flèches, le clavier (← →), un clic sur la page ou en faisant glisser.
// Données réelles : les destinations de la base (admin > Destinations), dans la langue du site.
// Styles : destinationBook.css. Couleurs, police et échelle de titres : celles du site (index.css).
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useT } from '../i18n/LanguageContext'
import { A } from '../i18n/router'
import Icone from '../assets/logo/icon.svg'
import './destinationBook.css'

gsap.registerPlugin(ScrollTrigger)

const pad = (n) => String(n).padStart(2, '0')
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------------------- Pages ---------------------------- */

// Couverture intérieure : titre du carnet, texte, logo
function IntroPage({ t, count, title }) {
  return (
    <div className="nzbk__pg nzbk__intro">
      <img src={Icone} alt="" className="nzbk__logo" />
      <p className="nz-eyebrow">{t('book.eyebrow')}</p>
      <h3 className="nzbk__intro-title">{title || t('book.coverTitle')}</h3>
      <p className="nzbk__intro-text">{t('book.coverText')}</p>
      <p className="nzbk__intro-count">{t(count === 1 ? 'book.countOne' : 'book.count', { count })}</p>
      <p className="nzbk__hint">{t('book.hint')}</p>
    </div>
  )
}

// Sommaire : chaque destination, avec sa région et son numéro de page ; un clic y mène
function TocPage({ t, items, onGo }) {
  return (
    <div className="nzbk__pg nzbk__toc">
      <p className="nz-eyebrow">{t('book.toc')}</p>
      <ol>
        {items.map((d, i) => (
          <li key={d.slug}>
            <button type="button" onClick={(e) => { e.stopPropagation(); onGo(i + 1) }}>
              <span className="nzbk__toc-num">{pad(i + 1)}</span>
              <span className="nzbk__toc-name">{d.name}</span>
              <span className="nzbk__toc-dots" aria-hidden="true" />
              <span className="nzbk__toc-region">{d.regionLabel}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

// Page photo : grande photo avec une marge de papier, numéro et région
function PhotoPage({ d, n }) {
  return (
    <div className="nzbk__pg nzbk__photo-pg">
      <div className="nzbk__photo">
        <img src={d.image} alt={d.name} loading="lazy" />
        <span className="nzbk__photo-tag">{d.regionLabel}</span>
      </div>
      <p className="nzbk__caption"><span>{pad(n)}</span>{d.name}</p>
    </div>
  )
}

// Page texte : nom, accroche, présentation, infos pratiques, lieux à voir, lien vers la destination
function TextPage({ d, t }) {
  return (
    <div className="nzbk__pg nzbk__text-pg">
      <p className="nz-eyebrow">{d.regionLabel}</p>
      <h3 className="nzbk__name">{d.name}</h3>
      {d.tagline && <p className="nzbk__tagline">{d.tagline}</p>}
      {d.intro?.[0] && <p className="nzbk__intro-p">{d.intro[0]}</p>}
      <dl className="nzbk__facts">
        {d.best && <div><dt>{t('detail.best')}</dt><dd>{d.best}</dd></div>}
        {d.stay && <div><dt>{t('detail.stay')}</dt><dd>{d.stay}</dd></div>}
      </dl>
      {d.visit?.length > 0 && (
        <>
          <p className="nzbk__see">{t('detail.placesTitle')}</p>
          <ul className="nzbk__places">
            {d.visit.slice(0, 3).map((p) => (
              <li key={p.slug || p.name}>
                <A href={`/destinations/${d.slug}/${p.slug}`} onClick={(e) => e.stopPropagation()}>
                  <span className="nzbk__place-img"><img src={p.image} alt="" loading="lazy" /></span>
                  <span className="nzbk__place-name">{p.name}</span>
                </A>
              </li>
            ))}
          </ul>
        </>
      )}
      <A href={`/destinations/${d.slug}`} className="nzbk__go" onClick={(e) => e.stopPropagation()}>
        {t('detail.discover', { name: d.name })}<ArrowUpRight aria-hidden="true" />
      </A>
    </div>
  )
}

// Téléphone : une page par destination, photo en haut et texte dessous
function MobilePage({ d, n, t }) {
  return (
    <div className="nzbk__pg nzbk__mobile-pg">
      <div className="nzbk__photo nzbk__photo--mobile">
        <img src={d.image} alt={d.name} loading="lazy" />
        <span className="nzbk__photo-tag">{pad(n)} · {d.regionLabel}</span>
      </div>
      <h3 className="nzbk__name">{d.name}</h3>
      {d.tagline && <p className="nzbk__tagline">{d.tagline}</p>}
      {d.intro?.[0] && <p className="nzbk__intro-p">{d.intro[0]}</p>}
      <dl className="nzbk__facts">
        {d.best && <div><dt>{t('detail.best')}</dt><dd>{d.best}</dd></div>}
        {d.stay && <div><dt>{t('detail.stay')}</dt><dd>{d.stay}</dd></div>}
      </dl>
      <A href={`/destinations/${d.slug}`} className="nzbk__go" onClick={(e) => e.stopPropagation()}>
        {t('detail.discover', { name: d.name })}<ArrowUpRight aria-hidden="true" />
      </A>
    </div>
  )
}

/* ---------------------------- Livre ---------------------------- */

// ref.goTo(slugOuRégion) : ouvre la page d'une destination (ou de la 1re destination d'une région)
// title / color : carnet d'une région (titre et couleur de couverture du livre choisi) ; onClose : retour aux livres
const DestinationBook = forwardRef(function DestinationBook({ destinations, title, color, onClose }, ref) {
  const t = useT('destinations')
  const root = useRef(null)
  const bookRef = useRef(null)
  const leafRef = useRef(null)
  const busy = useRef(false)
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches)
  const [page, setPage] = useState(0)
  // Feuille en train de tourner : { from, to, dir } (index de pages ou de doubles pages)
  const [flip, setFlip] = useState(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const on = () => { setMobile(mq.matches); setPage(0); setFlip(null); busy.current = false }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Autant de pages sur téléphone que de doubles pages sur ordinateur : présentation + une par destination
  const total = destinations.length + 1

  // Tourne jusqu'à la page `to` (une seule feuille, même pour un saut depuis le sommaire)
  const go = useCallback((to) => {
    if (busy.current) return
    const target = Math.max(0, Math.min(to, total - 1))
    if (target === page) return
    if (reduced()) { setPage(target); return }
    busy.current = true
    setFlip({ from: page, to: target, dir: target > page ? 1 : -1 })
  }, [page, total])

  // Ordinateur : doubles pages [gauche, droite] ; téléphone : pages seules
  const num = (node, n, side) => <>{node}<span className={`nzbk__num nzbk__num--${side}`} aria-hidden="true">{n}</span></>
  const spreads = [
    { left: num(<TocPage t={t} items={destinations} onGo={(i) => go(i)} />, 2, 'l'), right: num(<IntroPage t={t} count={destinations.length} title={title} />, 3, 'r') },
    ...destinations.map((d, i) => ({ left: num(<PhotoPage d={d} n={i + 1} />, 2 * i + 4, 'l'), right: num(<TextPage d={d} t={t} />, 2 * i + 5, 'r') })),
  ]
  const singles = [<IntroPage key="intro" t={t} count={destinations.length} title={title} />, ...destinations.map((d, i) => <MobilePage key={d.slug} d={d} n={i + 1} t={t} />)]

  useImperativeHandle(ref, () => ({
    goTo(key) {
      const i = destinations.findIndex((d) => d.slug === key || d.region === key)
      root.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' })
      if (i >= 0) setTimeout(() => go(i + 1), 500)
    },
  }), [destinations, go])

  // Animation de la feuille : elle pivote autour de la reliure (ou du bord gauche sur téléphone)
  useLayoutEffect(() => {
    if (!flip || !leafRef.current) return undefined
    const leaf = leafRef.current
    const fwd = flip.dir > 0
    const shades = leaf.querySelectorAll('.nzbk__shade')
    const tl = gsap.timeline({
      onComplete: () => { setPage(flip.to); setFlip(null); busy.current = false },
    })
    const D = 1.25
    const casts = bookRef.current.querySelectorAll('.nzbk__cast')
    const [castL, castR] = casts
    tl.fromTo(leaf, { rotateY: fwd ? 0 : -180 }, { rotateY: fwd ? -180 : 0, duration: D, ease: 'power2.inOut' }, 0)
      // la feuille se soulève (vers le lecteur) puis se repose, avec une légère courbure
      .fromTo(leaf, { z: 0, skewY: 0 }, { z: 40, skewY: fwd ? -1.6 : 1.6, duration: D / 2, ease: 'sine.out', yoyo: true, repeat: 1 }, 0)
      .fromTo(shades, { opacity: 0 }, { opacity: 0.5, duration: D / 2, ease: 'power1.in', yoyo: true, repeat: 1 }, 0)
    // ombre portée : d'abord sur la page découverte, puis sur celle où la feuille se pose
    if (castL && castR) {
      const first = fwd ? castR : castL
      const second = fwd ? castL : castR
      tl.fromTo(first, { opacity: 0 }, { opacity: 1, duration: D * 0.45, ease: 'sine.in', yoyo: true, repeat: 1 }, 0)
        .fromTo(second, { opacity: 0 }, { opacity: 0.8, duration: D * 0.3, ease: 'sine.out', yoyo: true, repeat: 1 }, D * 0.55)
    }
    if (mobile) tl.fromTo(leaf, { opacity: 1 }, { opacity: fwd ? 0 : 1, duration: 0.35, ease: 'none' }, fwd ? 0.75 : 0)
    return () => tl.kill()
  }, [flip, mobile])

  // Clavier (quand le livre a le focus) et glissement du doigt
  const swipe = useRef(null)
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(page + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(page - 1) }
  }
  const onPointerDown = (e) => { swipe.current = { x: e.clientX, y: e.clientY } }
  const onPointerUp = (e) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(page + (dx < 0 ? 1 : -1))
  }

  // Entrée du livre au défilement : il monte en douceur
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: root.current, start: 'top 80%', once: true }
      gsap.fromTo('.nzbk__head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1, clearProps: 'all', scrollTrigger: trigger })
      gsap.fromTo('.nzbk__book', { y: 60, opacity: 0, rotateX: 8 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.5, ease: 'expo.out', delay: 0.15, clearProps: 'transform,opacity', scrollTrigger: trigger })
    }, root.current)
    return () => mm.revert()
  }, [])

  if (!destinations.length) return null

  // Ce qui est affiché sous la feuille qui tourne
  let under
  let leaf = null
  if (mobile) {
    const shown = flip ? (flip.dir > 0 ? flip.to : flip.from) : page
    under = <div className="nzbk__single">{singles[shown]}</div>
    if (flip) {
      const face = flip.dir > 0 ? flip.from : flip.to
      leaf = (
        <div ref={leafRef} className="nzbk__leaf nzbk__leaf--single">
          <div className="nzbk__face nzbk__face--front">{singles[face]}<span className="nzbk__shade" /></div>
          <div className="nzbk__face nzbk__face--back"><div className="nzbk__pg nzbk__blank" /><span className="nzbk__shade" /></div>
        </div>
      )
    }
  } else {
    const leftIdx = flip ? (flip.dir > 0 ? flip.from : flip.to) : page
    const rightIdx = flip ? (flip.dir > 0 ? flip.to : flip.from) : page
    under = (
      <>
        <div className="nzbk__half nzbk__half--left">{spreads[leftIdx].left}</div>
        <div className="nzbk__half nzbk__half--right">{spreads[rightIdx].right}</div>
      </>
    )
    if (flip) {
      // Feuille : recto = page de droite de la double page de départ (ou d'arrivée en arrière),
      //           verso = page de gauche de la double page d'arrivée (ou de départ en arrière)
      const front = flip.dir > 0 ? spreads[flip.from].right : spreads[flip.to].right
      const back = flip.dir > 0 ? spreads[flip.to].left : spreads[flip.from].left
      leaf = (
        <div ref={leafRef} className="nzbk__leaf">
          <div className="nzbk__face nzbk__face--front">{front}<span className="nzbk__shade" /></div>
          <div className="nzbk__face nzbk__face--back">{back}<span className="nzbk__shade" /></div>
        </div>
      )
    }
  }

  const current = flip ? flip.to : page

  return (
    <section ref={root} id="carnet" className="nzbk scroll-mt-8" aria-roledescription="carnet">
      <div className="nzbk__head">
        <p className="nz-eyebrow">{t('book.eyebrow')}</p>
        <h2 className="nz-title">{title || t('book.title')}</h2>
        <p className="nz-lead">{t('book.text')}</p>
        {onClose && <button type="button" className="nzbk__back" onClick={onClose}><ArrowLeft aria-hidden="true" />{t('shelf.back')}</button>}
      </div>

      <div className="nzbk__stage">
        <div
          ref={bookRef}
          className={`nzbk__book${mobile ? ' nzbk__book--single' : ''}`}
          style={{ '--p': total > 1 ? current / (total - 1) : 0, ...(color && { '--cover-color': color }) }}
          tabIndex={0}
          role="group"
          aria-label={t('book.label')}
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onClick={(e) => {
            // Un clic sur la moitié droite tourne vers l'avant, sur la moitié gauche vers l'arrière
            if (e.target.closest('a, button')) return
            const r = bookRef.current.getBoundingClientRect()
            go(page + (e.clientX - r.left > r.width / 2 ? 1 : -1))
          }}
        >
          {/* couverture rigide et tranche des pages (plus épaisse du côté déjà lu) */}
          <span className="nzbk__cover" aria-hidden="true" />
          <span className="nzbk__stack nzbk__stack--l" aria-hidden="true" />
          <span className="nzbk__stack nzbk__stack--r" aria-hidden="true" />
          {under}
          {!mobile && <span className="nzbk__cast nzbk__cast--l" aria-hidden="true" />}
          {!mobile && <span className="nzbk__cast nzbk__cast--r" aria-hidden="true" />}
          {leaf}
          {!mobile && <span className="nzbk__spine" aria-hidden="true" />}
          <span className="nzbk__ribbon" aria-hidden="true" />
        </div>
      </div>

      <div className="nzbk__nav">
        <button type="button" onClick={() => go(page - 1)} disabled={current === 0} aria-label={t('book.prev')}><ArrowLeft aria-hidden="true" /></button>
        <p aria-live="polite">{t('book.page', { n: pad(current + 1), total: pad(total) })}</p>
        <button type="button" onClick={() => go(page + 1)} disabled={current === total - 1} aria-label={t('book.next')}><ArrowRight aria-hidden="true" /></button>
      </div>
    </section>
  )
})

export default DestinationBook
