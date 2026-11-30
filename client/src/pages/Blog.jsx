// Page /blog, d'après le modèle Funway (Blog page), couleurs et police de l'accueil :
// bannière commune, titre centré, bloc « à la une » (grande photo + liste), puis grille de cartes (blog.css).
// Articles : dans la base, gérés depuis /admin/blog. « À la une » : les 3 plus récents cochés comme tels.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PageHero from '../components/PageHero'
import OffersStatus from '../components/OffersStatus'
import { assetUrl, fetchPosts } from '../api'
import { useLanguage, useT } from '../i18n/LanguageContext'
import { formatDate } from '../utils/format'
import { A } from '../i18n/router'
import './blog.css'

gsap.registerPlugin(ScrollTrigger)

// Contenu centré, 1 300 px au plus (comme le modèle et les pages de détail)
const SECTION_WIDTH = 'w-[90vw] max-w-[1300px]'

export function usePosts() {
  const { lang } = useLanguage()
  const [state, setState] = useState({ posts: [], status: 'loading' })
  useEffect(() => {
    let cancelled = false
    fetchPosts(lang)
      .then(({ posts }) => !cancelled && setState({ posts: posts.map((p) => ({ ...p, image: assetUrl(p.image) })), status: 'ready' }))
      .catch(() => !cancelled && setState((s) => ({ ...s, status: 'error' })))
    return () => {
      cancelled = true
    }
  }, [lang])
  return state
}

// À la une : grande photo à gauche, liste des articles à droite (date en pastille dorée, titre, vignette)
function FeaturedJournal({ posts }) {
  const t = useT('blog')
  const { lang } = useLanguage()
  return (
    <div className="nzb__featured">
      <A href={`/blog/${posts[0].slug}`} className="nzb__featured-photo" tabIndex={-1} aria-hidden="true">
        <img src={posts[0].image} alt={t('imageAlt')} />
      </A>
      <ul className="nzb__featured-list">
        {posts.map((post) => (
          <li key={post.slug}>
            <A href={`/blog/${post.slug}`} className="nzb__row">
              <div>
                <span className="nzb__date">{formatDate(post.date, lang)}</span>
                <h3 className="nzb__row-title">{post.title}</h3>
              </div>
              <img src={post.image} alt="" className="nzb__thumb" />
            </A>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Carte d'article (grille du blog et « plus d'histoires » sous un article) :
// carte blanche, photo, « date | X min de lecture », titre souligné au survol
export function PostCard({ post }) {
  const t = useT('blog')
  const { lang } = useLanguage()
  return (
    <A href={`/blog/${post.slug}`} className="nzb__card">
      <div className="nzb__card-photo">
        <img src={post.image} alt={post.title} loading="lazy" />
      </div>
      <div className="nzb__card-body">
        <p className="nzb__meta">
          <span>{formatDate(post.date, lang)}</span>
          <span aria-hidden="true" className="nzb__sep" />
          <span>{t('readTime', { count: post.minutes })}</span>
        </p>
        <h3 className="nzb__card-title">{post.title}</h3>
      </div>
    </A>
  )
}

function Blog() {
  const t = useT('blog')
  const { posts, status } = usePosts()
  const featured = posts.filter((p) => p.isFeatured).slice(0, 3)
  // Sans article à la une, tout va dans la grille
  const grid = featured.length ? posts.filter((p) => !featured.includes(p)) : posts
  const sectionRef = useRef(null)

  // Animations douces (expo.out) : titre, bloc « à la une », puis cartes par lots au défilement
  useLayoutEffect(() => {
    if (status !== 'ready' || !sectionRef.current) return undefined
    const mm = gsap.matchMedia(sectionRef)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const up = { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', clearProps: 'all' }
      const once = (trigger) => ({ trigger, start: 'top 90%', once: true })
      gsap.fromTo('.nzb__head > *', { y: 30, opacity: 0 }, { ...up, stagger: 0.1, scrollTrigger: once('.nzb__head') })
      if (sectionRef.current.querySelector('.nzb__featured')) {
        gsap.fromTo('.nzb__featured', { y: 50, opacity: 0 }, { ...up, duration: 1.3, scrollTrigger: once('.nzb__featured') })
        gsap.fromTo('.nzb__featured-list li', { y: 24, opacity: 0 }, { ...up, stagger: 0.1, delay: 0.2, scrollTrigger: once('.nzb__featured') })
      }
      const cards = gsap.utils.toArray('.nzb__grid .nzb__card')
      if (cards.length) {
        gsap.set(cards, { y: 50, opacity: 0 })
        ScrollTrigger.batch(cards, { start: 'top 92%', once: true, onEnter: (batch) => gsap.to(batch, { ...up, stagger: 0.09 }) })
      }
    })
    return () => mm.revert()
  }, [status, posts.length])

  return (
    <>
      <main className="w-full bg-[#D5E8E2] pt-0 pb-16 md:pb-24 flex flex-col items-center">
        <div className="w-full flex flex-col items-center">
          <Navbar />
          <PageHero slot="blog.hero" title={t('title')} crumb={t('crumb')} />

          <section ref={sectionRef} className={`${SECTION_WIDTH} mt-[50px] md:mt-[100px]`}>
            <div className="nzb__head">
              <p className="nzb__eyebrow">{t('eyebrow')}</p>
              <h2 className="nzb__title">{t('heading')}</h2>
            </div>

            <OffersStatus status={status} empty={posts.length === 0} />

            {featured.length > 0 && <FeaturedJournal posts={featured} />}

            {grid.length > 0 && (
              <div className="nzb__grid">
                {grid.map((post) => <PostCard key={post.slug} post={post} />)}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Blog
