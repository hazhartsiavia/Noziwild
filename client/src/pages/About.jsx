import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { fetchCircuits, fetchDestinations } from '../api'
import { useLanguage } from '../i18n/LanguageContext'
import { useOffers } from '../utils/useOffers'
import { EMAIL, PHONE } from '../contactInfo'
import Deux from "../assets/images/2.jpg";
import Ambanja from "../assets/images/Ambanja.jpg";
import NosyLonjo from "../assets/images/NosyLonjo.jpg";
import NosyIranja from "../assets/images/NosyIranja.jpg";
import Ramena from "../assets/images/Ramena.jpg";
import TeamLookout from "../assets/images/site/noziwild-team-lookout.jpg";
import Icone from "../assets/logo/icon.svg";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useT } from '../i18n/LanguageContext';
import { useScrollReveal } from '../utils/useScrollReveal'
import { usePhoto } from '../sitePhotos'
import { A } from '../i18n/router'
import SiteMedia from '../components/SiteMedia'
import './about.css'

gsap.registerPlugin(ScrollTrigger)

/* Constantes partagées : mêmes valeurs que dans Explore, Choose, Trips et Blog */
const SECTION_WIDTH = "w-[90vw] xl:w-[95vw]"
const SECTION_TITLE = "text-[clamp(2.25rem,3vw,3.6rem)] font-normal text-forest leading-[1.15] tracking-[-0.5px]"
const SECTION_SUBTITLE = "text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed max-w-3xl"
const META_TEXT = "text-xs sm:text-sm"

// Propres à cette section
// Même échelle que SECTION_TITLE, en blanc pour être posé sur l'image

/* ---------------------------- Données ---------------------------- */
// Textes affichés : locales/<langue>/about.json (les listes suivent l'ordre de celles-ci)

const content = {
  title: 'Creating Unforgettable Journeys, Together',
  text: 'From the first idea to the last sunset, our team plans every detail so you can simply enjoy the journey.',
  helpLabel: 'Need Help?',
  helpHref: '#contact',
  label: 'Our Promise',
  cardTitle: 'Why Choose Us?',
  image: Deux, // à remplacer par ta photo
  imageAlt: 'A traveler jumping with a backpack',
}

// Avatars de la pastille "Need Help?" : mets `image` pour afficher une vraie photo
const team = [
  { name: 'Ava', image: null, bg: 'bg-rose-200' },
  { name: 'Marc', image: null, bg: 'bg-amber-200' },
  { name: 'Lea', image: null, bg: 'bg-stone-300' },
]

/* ---------------------------- Icônes ----------------------------- */

const Icon = ({ children }) => (
  <svg
    className="w-9 h-9 md:w-12 md:h-12 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const RouteIcon = () => (
  <Icon>
    <circle cx="6" cy="19" r="3" />
    <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
    <circle cx="18" cy="5" r="3" />
  </Icon>
)

const LuggageIcon = () => (
  <Icon>
    <path d="M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2" />
    <path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14" />
    <path d="M10 20v2" />
    <path d="M14 20v2" />
  </Icon>
)

const HotelIcon = () => (
  <Icon>
    <path d="M10 22v-6.57" />
    <path d="M14 15.43V22" />
    <path d="M15 16a5 5 0 0 0-6 0" />
    <path d="M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01" />
    <rect x="4" y="2" width="16" height="20" rx="2" />
  </Icon>
)

const CompassIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="10" />
    <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
  </Icon>
)

const features = [
  { id: 1, title: 'Numerous Routes', icon: RouteIcon },
  { id: 2, title: 'Easy Booking', icon: LuggageIcon },
  { id: 3, title: 'Accommodation', icon: HotelIcon },
  { id: 4, title: 'Best Tour Guidance', icon: CompassIcon },
]

/* ------------------- Section "Our Mission" : icônes + données ------------------- */

// Petites icônes blanches pour les pastilles (vision / mission / valeurs)
const SmallIcon = ({ children }) => (
  <svg
    className="w-5 h-5 md:w-6 md:h-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const FlagIcon = () => (
  <SmallIcon>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" x2="4" y1="22" y2="15" />
  </SmallIcon>
)

const EyeIcon = () => (
  <SmallIcon>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </SmallIcon>
)

const GemIcon = () => (
  <SmallIcon>
    <path d="M6 3h12l4 6-10 13L2 9Z" />
    <path d="M11 3 8 9l4 13 4-13-3-6" />
    <path d="M2 9h20" />
  </SmallIcon>
)

const mission = {
  title: 'Our Mission & What We Believe In',
  text: 'We design journeys around the people who take them, with honest advice, fair prices and local knowledge you can trust.',
  // Les 2 photos "polaroid" (à remplacer)
  photos: [
    { src: Ambanja, alt: 'A smiling traveler exploring a town' },
    { src: NosyLonjo, alt: 'Two friends planning their trip with a map' },
  ],
  // Grande image (à remplacer)
  image: NosyIranja,
  imageAlt: 'A traveler walking along a coastal path',
  pillars: [
    { id: 1, label: 'Our Vision', icon: FlagIcon },
    { id: 2, label: 'Our Mission', icon: EyeIcon },
    { id: 3, label: 'Our Value', icon: GemIcon },
  ],
}

/* ------------------- Section "Travel Experts" : données ------------------- */

// Ajoute autant d'experts que tu veux : les boutons prev/next les font défiler en boucle.
// (il en faut au moins 3 pour afficher les deux cartes latérales)
const expertsSection = {
  title: 'Meet Our Travel Experts',
  startIndex: 1, // l'expert affiché au centre au chargement
}

// Coordonnées de Noziwild, affichées sur chaque fiche de l'équipe
const NOZIWILD_PHONE = PHONE
const NOZIWILD_EMAIL = EMAIL

const experts = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Local Experience Curator',
    image: Ambanja,
    bio: 'Sarah builds trips around the places locals actually love, from family-run guesthouses to quiet beaches away from the crowds.',
    phone: NOZIWILD_PHONE,
    email: NOZIWILD_EMAIL,
  },
  {
    id: 2,
    name: 'James Carter',
    role: 'Adventure Guide',
    image: NosyLonjo,
    bio: 'Lorem ipsum dolor sit amet consectetur. Pharetra proin eget iaculis nulla commodo sem vitae. Odio vulputate pellentesque id leo.',
    phone: NOZIWILD_PHONE,
    email: NOZIWILD_EMAIL,
  },
  {
    id: 3,
    name: 'Mark Rivera',
    role: 'Senior Travel Consultant',
    image: NosyIranja,
    bio: 'With more than ten years of planning experience, Mark turns a rough idea into a smooth, well-paced itinerary.',
    phone: NOZIWILD_PHONE,
    email: NOZIWILD_EMAIL,
  },
  {
    id: 4,
    name: 'Lina Rakoto',
    role: 'Cultural Tour Specialist',
    image: Ramena,
    bio: 'Lina shares the history, food and traditions of the island, and connects travelers with the people who keep them alive.',
    phone: NOZIWILD_PHONE,
    email: NOZIWILD_EMAIL,
  },
  {
    id: 5,
    name: 'Hery Andria',
    role: 'Wildlife Guide',
    image: TeamLookout,
    bio: 'Hery leads small-group wildlife walks and knows exactly when and where to find the island’s most unusual animals.',
    phone: NOZIWILD_PHONE,
    email: NOZIWILD_EMAIL,
  },
]

/* -------------------------- Composants --------------------------- */

const ArrowIcon = ({ direction = 'right' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {direction === 'right'
      ? <path d="M5 12h14M13 6l6 6-6 6" />
      : <path d="M19 12H5M11 6l-6 6 6 6" />}
  </svg>
)

// Badge circulaire "Talk to a Travel Expert"
function TalkBadge() {
  const t = useT('about')
  return (
    <div className="relative shrink-0 w-24 h-24 md:w-32 md:h-32 text-slate-700" aria-hidden="true">
      {/* Texte circulaire : tourne lentement (20s par tour). Change la durée ici. */}
      <svg
        viewBox="0 0 140 140"
        className="absolute inset-0 w-full h-full animate-spin [animation-duration:20s] motion-reduce:animate-none"
      >
        <defs>
          <path id="talk-circle" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" />
        </defs>
        <text fontSize="10" fill="currentColor" letterSpacing="0.5">
          <textPath href="#talk-circle" textLength="326" lengthAdjust="spacing">
            {t('talkBadge')}
          </textPath>
        </text>
      </svg>

      {/* Icône au centre : reste fixe */}
      <span className="absolute inset-0 m-auto w-[48%] h-[48%] rounded-full flex items-center justify-center text-white">
        <img src={Icone} alt="" className="w-[64px] h-[64px] object-contain" />
      </span>
    </div>
  )
}

// Pastille "Need Help?" + avatars
function HelpPill() {
  const t = useT('about')
  return (
    <A
      href={content.helpHref}
      className="inline-flex items-center gap-5 md:gap-8 self-start rounded-full bg-[#074636] hover:bg-[#0a5c47] transition text-white pl-6 pr-2.5 py-2.5 md:pl-7 md:py-3"
    >
      <span className="text-lg md:text-xl font-medium">{t('helpLabel')}</span>
      <span className="flex items-center">
        {team.map((person) => (
          <span
            key={person.name}
            className={`-ml-3 first:ml-0 w-11 h-11 md:w-14 md:h-14 rounded-full overflow-hidden ring-2 ring-[#074636] flex items-center justify-center text-slate-800 font-medium ${person.bg}`}
          >
            {person.image
              ? <img src={person.image} alt={person.name} className="w-full h-full object-cover" />
              : person.name.charAt(0)}
          </span>
        ))}
      </span>
    </A>
  )
}

function FeatureCard({ feature, title }) {
  const IconComponent = feature.icon
  return (
    <div className="flex flex-row md:flex-col items-center md:items-start justify-between gap-3 md:min-h-[145px] rounded-xl border border-white/20 bg-white/10 backdrop-blur-md p-4 md:p-5 text-white">
      <h3 className="text-sm md:text-base font-bold leading-snug">{title}</h3>
      <IconComponent />
    </div>
  )
}

// Deux photos inclinées avec cadre blanc
function Polaroids() {
  const photo = usePhoto()
  const t = useT('about')
  const [first, second] = mission.photos.map((p, i) => ({ ...p, alt: t('photoAlts')[i] }))
  const frame = "absolute w-[50%] bg-white rounded-lg md:rounded-xl p-1.5 md:p-2.5 lg:p-3 shadow-sm"
  const photoCls = "w-full aspect-square object-cover rounded-sm md:rounded-md"

  return (
    <div className="relative w-full max-w-[440px] aspect-[3/2]">
      <div className={`${frame} left-0 top-0 -rotate-6`}>
        <img src={photo('about.mission.1')} alt={first.alt} className={photoCls} />
      </div>
      <div className={`${frame} left-[44%] top-[14%] rotate-6`}>
        <img src={photo('about.mission.2')} alt={second.alt} className={photoCls} />
      </div>
    </div>
  )
}

// Chiffres réels du site (comme « À propos » sur l'accueil) : destinations, puis circuits + excursions
function useRealStats() {
  const { lang } = useLanguage()
  const home = useT('home')
  const [counts, setCounts] = useState({ destinations: null, circuits: null })
  const { offers: excursions, status } = useOffers('excursion')
  useEffect(() => {
    let cancelled = false
    fetchDestinations(lang).then((d) => !cancelled && setCounts((c) => ({ ...c, destinations: d.destinations?.length ?? null }))).catch(() => {})
    fetchCircuits(lang).then((d) => !cancelled && setCounts((c) => ({ ...c, circuits: d.circuits?.length ?? null }))).catch(() => {})
    return () => { cancelled = true }
  }, [lang])
  const trips = counts.circuits != null && status === 'ready' ? counts.circuits + excursions.length : null
  return [
    counts.destinations ? { id: 'dest', value: counts.destinations, label: home('aboutUs.stats.destinations') } : null,
    trips ? { id: 'trips', value: trips, label: home('aboutUs.stats.trips.title') } : null,
  ].filter(Boolean)
}

function MissionSection() {
  const t = useT('about')
  const stats = useRealStats()
  return (
    <div className="mt-[50px] md:mt-[100px]">

      {/* Titre + texte (le texte est masqué sur mobile) */}
      <div className="mb-8 md:mb-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-12">
        <h2 className={`${SECTION_TITLE} lg:max-w-[52%]`}>{t('missionTitle')}</h2>
        <p className={`hidden md:block ${SECTION_SUBTITLE} lg:max-w-lg`}>{t('missionText')}</p>
      </div>

      {/* 2 colonnes sur mobile, 3 dès l'écran moyen */}
      <div className="grid grid-cols-2 md:grid-cols-[1fr_1fr_auto] lg:grid-cols-[1fr_1.4fr_auto] gap-4 md:gap-8 lg:gap-14">

        {/* Photos + chiffres */}
        <div className="flex flex-col justify-between gap-6 md:gap-8">
          <Polaroids />

          <div className="flex flex-col gap-3 md:flex-row md:gap-8 lg:gap-12">
            {stats.map((stat) => (
              <div key={stat.id} className="flex items-center gap-3 md:block">
                <p className="text-3xl md:text-5xl lg:text-6xl leading-none text-forest">{stat.value}</p>
                <p className="md:mt-3 text-sm md:text-base lg:text-lg leading-snug text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Grande image */}
        <div className="relative min-h-[280px] md:min-h-[375px] lg:min-h-[394px] overflow-hidden rounded-2xl md:rounded-3xl">
          <SiteMedia
            slot="about.mission"
            alt={t('missionImageAlt')}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Pastilles vision / mission / valeurs (masquées sur mobile) */}
        <ul className="hidden md:flex flex-col justify-center gap-3 lg:gap-4">
          {mission.pillars.map((pillar, i) => {
            const PillarIcon = pillar.icon
            return (
              <li
                key={pillar.id}
                className="flex items-center gap-3 lg:gap-4 rounded-full bg-white p-2.5 lg:p-3 pr-6 lg:pr-12"
              >
                <span className="shrink-0 w-11 h-11 lg:w-[62px] lg:h-[62px] rounded-full bg-[#C49849] flex items-center justify-center text-white">
                  <PillarIcon />
                </span>
                <span className="text-sm lg:text-lg leading-snug text-slate-700">{t('pillars')[i]}</span>
              </li>
            )
          })}
        </ul>

      </div>
    </div>
  )
}

// Petite carte d'un expert voisin : cliquer dessus l'affiche au centre
function ExpertSideCard({ expert, onSelect }) {
  const t = useT('about')
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={t('show', { name: expert.name })}
      className="group block w-full text-left"
    >
      <div className="aspect-[17/10] overflow-hidden rounded-xl">
        <img
          src={expert.image}
          alt={expert.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-4 md:mt-8 text-lg md:text-2xl font-bold leading-snug text-forest">
        {expert.name}
      </h3>
      <p className="mt-1 md:mt-3 text-sm md:text-base text-slate-600">{expert.role}</p>
    </button>
  )
}

function ExpertsSection() {
  const photo = usePhoto()
  const t = useT('about')
  // Rôle et présentation traduits, dans l'ordre de la liste
  const list = experts.map((expert, i) => ({ ...expert, ...t('experts')[i], image: photo(`about.expert.${i + 1}`) }))
  const total = list.length
  const [active, setActive] = useState(expertsSection.startIndex % total)

  // Défilement en boucle : après le dernier expert, on revient au premier
  const at = (index) => list[(index + total) % total]
  const goPrev = () => setActive((i) => (i - 1 + total) % total)
  const goNext = () => setActive((i) => (i + 1) % total)

  const current = at(active)
  const hasSides = total >= 3

  const arrowClass =
    "w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full border border-slate-700 text-slate-800 " +
    "hover:bg-[#074636]/10 active:bg-[#074636]/20 transition " +
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"

  return (
    <div className="mt-[50px] md:mt-[100px]">

      <h2 className={`${SECTION_TITLE} text-center mb-10 md:mb-16`}>{t('expertsTitle')}</h2>

      <div
        className={`grid gap-x-4 gap-y-10 ${
          hasSides
            ? 'grid-cols-2 lg:grid-cols-[1fr_1.9fr_1fr] lg:gap-x-0'
            : 'grid-cols-1 max-w-3xl mx-auto'
        }`}
      >
        {/* Expert précédent */}
        {hasSides && (
          <div className="lg:pr-14">
            <ExpertSideCard expert={at(active - 1)} onSelect={goPrev} />
          </div>
        )}

        {/* Expert mis en avant (au centre sur grand écran, en premier sur mobile) */}
        <article
          aria-live="polite"
          className={
            hasSides
              ? 'col-span-2 lg:col-span-1 order-first lg:order-none lg:border-x lg:border-slate-900/15 lg:px-14'
              : ''
          }
        >
          <div className="aspect-[3/2] md:aspect-[2/1] overflow-hidden rounded-xl">
            <img src={current.image} alt={current.name} className="w-full h-full object-cover" />
          </div>

          <hr className="mt-6 md:mt-9 border-slate-900/15" />

          <div className="mt-6 md:mt-8 flex flex-wrap items-center gap-x-4 gap-y-1">
            <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-forest">
              {current.name}
            </h3>
            <span className="hidden sm:block w-px h-5 bg-slate-500" aria-hidden="true" />
            <p className="text-sm md:text-base text-slate-700">{current.role}</p>
          </div>

          <p className="mt-4 md:mt-5 text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 max-w-xl">
            {current.bio}
          </p>

          <div className="mt-5 md:mt-6 flex flex-col gap-2 text-sm sm:text-base font-medium text-slate-800">
            <A href={`tel:${current.phone.replace(/\s/g, '')}`} className="w-fit hover:underline underline-offset-4">
              {current.phone}
            </A>
            <A href={`mailto:${current.email}`} className="w-fit hover:underline underline-offset-4">
              {current.email}
            </A>
          </div>
        </article>

        {/* Expert suivant */}
        {hasSides && (
          <div className="lg:pl-14">
            <ExpertSideCard expert={at(active + 1)} onSelect={goNext} />
          </div>
        )}
      </div>

      {/* Navigation prev / next */}
      <div className="mt-10 md:mt-14 flex items-center justify-center gap-4 md:gap-5">
        <button type="button" onClick={goPrev} aria-label={t('previous')} className={arrowClass}>
          <ArrowIcon direction="left" />
        </button>

        <span className={`${META_TEXT} tabular-nums text-slate-700`} aria-hidden="true">
          {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>

        <button type="button" onClick={goNext} aria-label={t('next')} className={arrowClass}>
          <ArrowIcon direction="right" />
        </button>
      </div>

    </div>
  )
}

// Grand titre tapé lettre par lettre au chargement (effet machine à écrire), curseur doré qui clignote.
// Le titre complet reste lu par les lecteurs d'écran ; sans animation si « moins d'animations » est demandé.
function TypedTitle({ text }) {
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [count, setCount] = useState(still ? Infinity : 0)
  useEffect(() => {
    if (still) return undefined
    let i = 0
    let timer = setTimeout(function tick() {
      i += 1
      setCount(i)
      if (i < text.length) timer = setTimeout(tick, 55)
    }, 400)
    return () => clearTimeout(timer)
  }, [text, still])
  const done = count >= text.length
  return (
    <h1 className="nzab__title" aria-label={text}>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      <span aria-hidden="true" className={`nzab__caret${done ? ' is-done' : ''}`} />
      {/* place réservée : le titre garde sa hauteur finale pendant la frappe */}
      <span aria-hidden="true" className="nzab__ghost">{text.slice(count)}</span>
    </h1>
  )
}

// Page « À propos », d'après le modèle Funway : grand titre et badge, petite photo à gauche avec le texte et
// « Besoin d'aide ? » à droite ; au défilement, la petite photo s'agrandit jusqu'à devenir la carte
// « Notre promesse » (4 points), puis la mission et les experts. Styles : about.css.
function About() {
  const t = useT('about')
  const root = useRef(null)
  const stage = useRef(null)
  useScrollReveal(root)

  useLayoutEffect(() => {
    if (!stage.current) return undefined
    const mm = gsap.matchMedia(stage.current)
    // Ordinateur : la carte part de la petite photo (découpe) et s'ouvre sur toute la largeur au défilement
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const small = 'inset(0% 51% 33% 15.5% round 18px)'
      const full = 'inset(0% 0% 0% 0% round 28px)'
      gsap.timeline({ scrollTrigger: { trigger: stage.current, start: 'top 45%', end: 'top 2%', scrub: 0.6 } })
        .fromTo('.nzab__promise', { clipPath: small }, { clipPath: full, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo('.nzab__promise-media', { scale: 1.25 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo('.nzab__aside', { opacity: 1, y: 0 }, { opacity: 0, y: -30, ease: 'power1.in', duration: 0.35 }, 0.1)
        .fromTo('.nzab__promise-body', { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.35 }, 0.65)
    })
    return () => mm.revert()
  }, [])

  return (
    <>
    <section ref={root} className="w-full pt-0 pb-12 bg-[#D5E8E2] flex flex-col items-center">
      <Navbar />
      <div className={`${SECTION_WIDTH} nzab`}>
        {/* Grand titre + badge « Parlez à un expert » qui tourne */}
        <header className="nzab__head" data-no-reveal>
          <TypedTitle text={t('title')} />
          <div className="nzab__badge"><TalkBadge /></div>
        </header>

        {/* Petite photo à gauche (le début de la carte « Notre promesse »), texte et aide à droite */}
        <div ref={stage} className="nzab__stage" data-no-reveal>
          <div className="nzab__promise">
            <SiteMedia slot="about.promise" alt={t('imageAlt')} className="nzab__promise-media" />
            <div className="nzab__promise-shade" aria-hidden="true" />
            <div className="nzab__promise-body">
              <p className="nzab__promise-label"><span aria-hidden="true" />{t('label')}</p>
              <div className="nzab__promise-bottom">
                <h2 className="nzab__promise-title">{t('cardTitle')}</h2>
                <div className="nzab__features">
                  {features.map((feature, i) => (
                    <FeatureCard key={feature.id} feature={feature} title={t('features')[i]} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="nzab__aside">
            <p>{t('text')}</p>
            <HelpPill />
          </div>
        </div>

        {/* Section « Notre mission » */}
        <MissionSection />

        {/* Section « Nos experts » */}
        <ExpertsSection />
      </div>
    </section>
    <Footer />
    </>
  )
}

export default About