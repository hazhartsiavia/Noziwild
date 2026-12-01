// Pied de page du site (toutes les pages), d'après le modèle Funway, couleurs et police de l'accueil :
//   haut : titre + inscription à la lettre d'information, trois colonnes de liens (Noziwild, Voyager, Services)
//          et « Nous contacter » (e-mail, téléphone, adresse du siège)
//   bas  : grand nom Noziwild à gauche, copyright et « Retour en haut » à droite
// Libellés : locales/<langue>/footer.json (textes du pied de page), nav.json (noms des pages, comme le menu),
// contact.json (adresse). Une page masquée dans l'admin disparaît de ses colonnes.
import React, { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Link } from '../i18n/router'
import Wordmark from '../assets/logo/wordmark-blanc.svg'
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
  const contact = useT('contact')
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
      <div className="nzf__box">
        {/* Nuages très légers en fond, comme le modèle */}
        <span className="nzf__cloud nzf__cloud--1" aria-hidden="true" />
        <span className="nzf__cloud nzf__cloud--2" aria-hidden="true" />

        <div className="nzf__grid">
          <div className="nzf__lead">
            <p className="nzf__title">{t('newsTitle')}</p>
            <Newsletter />
          </div>

          {column('Noziwild', COMPANY, !isHidden('/contact') && (
            <li><Link to="/contact" className="nzf__link">{t('links.contact')}</Link></li>
          ))}
          {column(nav('travel'), TRAVEL)}
          {column(nav('services'), SERVICES)}

          <div className="nzf__col nzf__contact">
            <p className="nzf__col-title">{t('contactTitle')}</p>
            <a href={`mailto:${EMAIL}`} className="nzf__big">{EMAIL}</a>
            <a href={PHONE_LINK} className="nzf__big">{PHONE}</a>
            <p className="nzf__address">{contact('address')}</p>
          </div>
        </div>

        <div className="nzf__bottom">
          <Link to="/" aria-label={t('home')} className="nzf__wordmark">
            <img src={Wordmark} alt="" draggable="false" />
          </Link>
          <div className="nzf__legal">
            <button type="button" onClick={toTop} className="nzf__top-btn">
              {t('backToTop')}<span><ArrowUp aria-hidden="true" /></span>
            </button>
            <p>© {new Date().getFullYear()} Noziwild · Madagascar</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
