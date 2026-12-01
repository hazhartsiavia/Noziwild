// Pied de page du site (toutes les pages), d'après le modèle fourni (PrebuiltUI), couleurs et police de Noziwild :
//   haut : logo, trait dégradé, phrase et contact ; colonnes de liens (Noziwild, Voyager, Services) ;
//          inscription à la lettre d'information (pilule avec bouton doré)
//   bas  : trait dégradé, copyright et « Retour en haut », puis le grand mot « Noziwild » coupé en bas
// Libellés : locales/<langue>/footer.json (textes du pied de page) et nav.json (noms des pages, comme le menu).
// Une page masquée dans l'admin disparaît de ses colonnes. Styles : footer.css.
import React, { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Link } from '../i18n/router'
import LogoPrincipal from '../assets/logo/principal-sur-vert.svg'
import { useT } from '../i18n/LanguageContext'
import { useSitePages } from '../context/SitePagesContext'
import { subscribeNewsletter } from '../api'
import { EMAIL, PHONE, PHONE_LINK } from '../contactInfo'
import './footer.css'

// Colonnes : [clé du libellé dans nav.json, adresse] ; même ordre que le menu (Navbar.jsx)
const COMPANY = [
  ['about', '/about'],
  ['destinations', '/destinations'],
  ['blog', '/blog'],
]

const TRAVEL = [
  ['links.circuits', '/circuits'],
  ['links.excursions', '/excursions'],
  ['links.activities', '/activities'],
  ['links.cruise', '/cruise-excursions'],
  ['links.longStay', '/long-stay'],
  ['links.tailorMade', '/tailor-made'],
]

const SERVICES = [
  ['links.accommodation', '/accommodation'],
  ['links.transport', '/transport'],
  ['links.guides', '/guides'],
  ['links.food', '/food-dining'],
  ['links.equipment', '/equipment-rentals'],
  ['links.photography', '/photography'],
  ['links.tickets', '/ticket-reservation'],
]

// Inscription à la lettre d'information (même envoi que la page Guides)
function Newsletter() {
  const t = useT('footer')
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const { email } = Object.fromEntries(new FormData(form))
    setStatus('sending')
    try {
      await subscribeNewsletter(email)
      setStatus('sent')
      form.reset()
    } catch (err) {
      setError(err.message)
      setStatus('error')
    }
  }

  return (
    <div className="nzf__news">
      <p className="nzf__col-title">{t('newsLabel')}</p>
      <form onSubmit={submit} className="nzf__form">
        <label htmlFor="footer-email" className="sr-only">{t('emailLabel')}</label>
        <input id="footer-email" name="email" type="email" required autoComplete="email" placeholder={t('emailPlaceholder')} />
        <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? t('sending') : t('subscribe')}</button>
      </form>
      {status === 'sent' && <p role="status" className="nzf__msg">{t('subscribed')}</p>}
      {status === 'error' && <p role="alert" className="nzf__msg nzf__msg--error">{error}</p>}
    </div>
  )
}

const Footer = () => {
  const t = useT('footer')
  const nav = useT('nav')
  const { isHidden } = useSitePages()

  const column = (title, links, extra) => {
    const visible = links.filter(([, to]) => !isHidden(to))
    if (!visible.length) return null
    return (
      <nav className="nzf__col" aria-label={title}>
        <p className="nzf__col-title">{title}</p>
        <ul>
          {visible.map(([key, to]) => (
            <li key={to}><Link to={to} className="nzf__link">{nav(key)}</Link></li>
          ))}
          {extra}
        </ul>
      </nav>
    )
  }

  // Avec le défilement doux (SmoothScroll.jsx) : remontée glissée ; sinon, défilement du navigateur
  const toTop = () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.6 })
    else window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <footer className="nzf">
      <div className="nzf__inner">
        <div className="nzf__grid">
          {/* Marque : logo, trait dégradé, phrase, contact */}
          <div className="nzf__brand">
            <Link to="/" aria-label={t('home')} className="nzf__logo"><img src={LogoPrincipal} alt="" /></Link>
            <span className="nzf__fade-line" aria-hidden="true" />
            <p className="nzf__tagline">{t('tagline')}</p>
            <p className="nzf__contact">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href={PHONE_LINK}>{PHONE}</a>
            </p>
          </div>

          {column('Noziwild', COMPANY, !isHidden('/contact') && (
            <li><Link to="/contact" className="nzf__link">{t('links.contact')}</Link></li>
          ))}
          {column(nav('travel'), TRAVEL)}
          {column(nav('services'), SERVICES)}
          <Newsletter />
        </div>

        <span className="nzf__rule" aria-hidden="true" />

        <div className="nzf__bottom">
          <p>© {new Date().getFullYear()} Noziwild · Madagascar</p>
          <button type="button" onClick={toTop} className="nzf__top-btn">
            {t('backToTop')}<span><ArrowUp aria-hidden="true" /></span>
          </button>
        </div>

        {/* Grand mot en fond, coupé en bas comme le modèle */}
        <p className="nzf__giant" aria-hidden="true">Noziwild</p>
      </div>
    </footer>
  )
}

export default Footer
