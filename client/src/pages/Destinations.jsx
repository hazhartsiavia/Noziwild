import React, { useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Ramena from '../assets/images/Ramena.jpg'
import NosyIranja from '../assets/images/NosyIranja.jpg'
import NosyLonjo from '../assets/images/NosyLonjo.jpg'
import Ambanja from '../assets/images/Ambanja.jpg'
import Deux from '../assets/images/2.jpg'
import TeamLookout from '../assets/images/site/noziwild-team-lookout.jpg'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import PageCta, { PAGE_CTA_GOLD, PAGE_CTA_GHOST } from '../components/PageCta'
import { useDestinations } from './destinationsData'
import DestinationBook from '../components/DestinationBook'
import RegionBooks from '../components/RegionBooks'
import { REGION_BOOKS } from '../components/regionBooksData'
import { useLanguage, useT } from '../i18n/LanguageContext'
import { monthName } from '../utils/format'
import { usePhoto } from '../sitePhotos'
import { A } from '../i18n/router'

gsap.registerPlugin(ScrollTrigger)

const W = 'w-[90vw] xl:w-[95vw]'
const H2 = 'nz-title' // échelle commune (index.css)

/* ---------------------------- Données ---------------------------- */
// Noms, accroches, textes et lieux affichés : les mêmes que la page d'accueil (home.regions, même ordre).
// Les noms anglais des lieux servent à construire leur adresse.

const regions = [
  {
    id: 'north',
    name: 'The North',
    tagline: 'Emerald bays, spice islands and dry forests',
    text: 'Sail the bay of Diego Suarez, hike the sharp limestone of Ankarana and finish on the islands around Nosy Be.',
    slot: 'region.north', image: NosyIranja,
    months: [4, 5, 6, 7, 8, 9, 10, 11],
    places: [
      { name: 'Ramena Beach', slot: 'region.north.1', image: Ramena },
      { name: 'Nosy Iranja', slot: 'region.north.2', image: NosyIranja },
      { name: 'Ambanja', slot: 'region.north.3', image: Ambanja },
    ],
  },
  {
    id: 'highlands',
    name: 'The Highlands',
    tagline: 'Royal hills, rice terraces and cool mornings',
    text: 'Start in Antananarivo, climb to the royal hill of Ambohimanga and ride south through the terraced valleys to Antsirabe.',
    slot: 'region.highlands', image: TeamLookout,
    months: [5, 6, 7, 8, 9, 10],
    places: [
      { name: 'Antananarivo', slot: 'region.highlands.1', image: TeamLookout },
      { name: 'Ambohimanga', slot: 'region.highlands.2', image: Deux },
      { name: 'Antsirabe', slot: 'region.highlands.3', image: Ambanja },
    ],
  },
  {
    id: 'west',
    name: 'The West',
    tagline: 'Baobab avenues and stone forests',
    text: 'Drive the famous Baobab Avenue at sunset, then cross the river to walk the Tsingy of Bemaraha.',
    slot: 'region.west', image: Deux,
    months: [5, 6, 7, 8, 9, 10],
    places: [
      { name: 'Baobab Avenue', slot: 'region.west.1', image: Deux },
      { name: 'Morondava', slot: 'region.west.2', image: NosyLonjo },
      { name: 'Tsingy de Bemaraha', slot: 'region.west.3', image: Ambanja },
    ],
  },
  {
    id: 'south',
    name: 'The South',
    tagline: 'Canyons, white sand and coastal villages',
    text: 'Hike the sandstone canyons of Isalo, swim in natural pools and end the trip on the Vezo coast.',
    slot: 'region.south', image: NosyLonjo,
    months: [4, 5, 6, 7, 8, 9, 10, 11],
    places: [
      { name: 'Isalo', slot: 'region.south.1', image: NosyLonjo },
      { name: 'Ifaty coast', slot: 'region.south.2', image: Ramena },
      { name: 'Fort Dauphin', slot: 'region.south.3', image: NosyIranja },
    ],
  },
  {
    id: 'east',
    name: 'The East',
    tagline: 'Rainforest, lemurs and island beaches',
    text: 'Listen for the indri at dawn in Andasibe, then take a boat to Ile Sainte-Marie or into the Masoala peninsula.',
    slot: 'region.east', image: Ambanja,
    months: [9, 10, 11, 12],
    places: [
      { name: 'Andasibe', slot: 'region.east.1', image: Ambanja },
      { name: 'Ile Sainte-Marie', slot: 'region.east.2', image: NosyIranja },
      { name: 'Masoala', slot: 'region.east.3', image: TeamLookout },
    ],
  },
]

/* ----------------------- Hook utilitaire GSAP ---------------------- */
/* Crée un gsap.context lié à `scope`, respecte prefers-reduced-motion,
   et nettoie tout au démontage. */

function useGsap(scope, setup, deps = []) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope)
    mm.add('(prefers-reduced-motion: no-preference)', () => setup())
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* -------------------------- Composants --------------------------- */

function Planner({ onPick }) {
  const photo = usePhoto()
  const root = useRef(null)
  const list = useRef(null)
  const t = useT('destinations')
  const names = useT('home')('regions').map((r) => r.name)
  const { lang } = useLanguage()
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const good = regions.filter((r) => r.months.includes(month))

  // Entrée du bloc au scroll
  useGsap(root, () => {
    gsap.from(root.current, {
      y: 80,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      clearProps: 'all',
      scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
    })
    gsap.from('.planner-month', {
      y: 16,
      opacity: 0,
      duration: 0.5,
      stagger: 0.04,
      ease: 'power2.out',
      clearProps: 'all',
      scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
    })
  })

  // Les cartes se ré-animent à chaque changement de mois
  useGsap(list, () => {
    gsap.fromTo(
      '.planner-card',
      { y: 40, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'all' }
    )
  }, [month])

  return (
    <section ref={root} id="planner" className={`${W} mt-20 md:mt-32 scroll-mt-8 rounded-[1.5rem] md:rounded-[2rem] bg-[#074636] text-white p-5 sm:p-8 md:p-14`}>
      <h2 className={`${H2} !text-white max-w-3xl`}>{t('list.plannerTitle')}</h2>
      <p className="mt-4 text-sm md:text-base text-white/75 max-w-xl">{t('list.plannerText')}</p>

      <div className="mt-8 flex flex-wrap gap-2 md:gap-3">
        {Array.from({ length: 12 }, (_, i) => (
          <button
            key={i}
            onClick={() => setMonth(i + 1)}
            aria-pressed={month === i + 1}
            className={`planner-month rounded-full px-4 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49849] ${
              month === i + 1 ? 'bg-[#C49849] text-white' : 'border border-white/30 text-white/80 hover:border-white'
            }`}
          >
            {monthName(i + 1, lang)}
          </button>
        ))}
      </div>

      <div ref={list}>
        {good.length > 0 ? (
          <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {good.map((r) => (
              <li key={r.id} className="planner-card">
                <A href="#carnet" onClick={(e) => { e.preventDefault(); onPick(r.name) }} className="group relative block aspect-[3/4] overflow-hidden rounded-[1.5rem]">
                  <img src={photo(r.slot)} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#072a1f]/85 to-transparent" />
                  <p className="absolute inset-x-0 bottom-0 p-4 text-lg md:text-xl font-medium">{names[regions.indexOf(r)]}</p>
                </A>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="planner-card mt-10 text-white/80">{t('list.noRegion', { month: monthName(month, lang, 'long') })}</p>
        )}
      </div>
    </section>
  )
}

function Destinations() {
  const t = useT('destinations')
  // Destinations réelles (admin > Destinations), dans la langue du site, feuilletées dans le carnet
  const { destinations } = useDestinations()
  const all = Object.values(destinations)
  const names = useT('home')('regions').map((r) => r.name)
  const counts = all.reduce((c, d) => ({ ...c, [d.region]: (c[d.region] || 0) + 1 }), {})
  // Région ouverte (nom anglais) : son carnet remplace l'étagère ; null = les 5 livres posés
  const [open, setOpen] = useState(null)
  const openIdx = regions.findIndex((r) => r.name === open)
  const show = (region) => {
    setOpen(counts[region] ? region : null)
    requestAnimationFrame(() => document.getElementById(counts[region] ? 'carnet' : 'carnets')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  // Recalcule les positions une fois les images chargées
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
      <main className="w-full overflow-x-clip bg-[#D5E8E2] flex flex-col items-center">
        <Navbar />
        <PageHero slot="dest.hero.2" title={`${t('list.title1')} ${t('list.title2')}`} crumb={t('list.eyebrow')} text={t('list.intro')} moreHref="#carnets" moreLabel={t('list.explore')} />
        {/* Carnets : un livre par région (RegionBooks.jsx) ; un clic ouvre celui de la région (DestinationBook.jsx) */}
        {open ? (
          <DestinationBook
            key={open}
            destinations={all.filter((d) => d.region === open)}
            title={names[openIdx]}
            color={REGION_BOOKS[open]?.color}
            onClose={() => show(null)}
          />
        ) : (
          <RegionBooks regions={regions} names={names} counts={counts} onOpen={(r) => show(r)} />
        )}
        {/* Quand partir : un clic sur une région ouvre son carnet */}
        <Planner onPick={(region) => show(region)} />
        <PageCta slot="dest.cta" title={t('list.ctaTitle')} text={t('list.ctaText')} floats={['dest.hero.1', 'dest.hero.3']}>
          <A href="/contact" className={PAGE_CTA_GOLD}>{t('list.ctaExpert')}</A>
          <A href="/circuits" className={PAGE_CTA_GHOST}>{t('list.ctaCircuits')}</A>
        </PageCta>
      </main>
      <Footer />
    </>
  )
}

export default Destinations