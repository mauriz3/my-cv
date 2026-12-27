import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../../i18n/locales/en.json'
import es from '../../i18n/locales/es.json'
import { robotsTxt, sitemapXml, SITEMAP_PATHS, withPublicSeoUrls, withTrailingSlashForPublicUrl } from '../../lib/seo'
import { SITE_ORIGIN } from '../../lib/socialMeta'

const HOME_DESCRIPTION_MIN = 150
const HOME_DESCRIPTION_MAX = 160
const HOME_KEYWORDS = {
  en: ['Full Stack', 'Vue/Nuxt', 'React/Next', 'TypeScript', 'Node', 'dashboards', 'Canarias'],
  es: ['Full Stack', 'Vue/Nuxt', 'React/Next', 'TypeScript', 'Node', 'dashboards', 'Canarias']
} as const

describe('public trailing slashes', () => {
  it('adds a trailing slash to locale homes and inner directory routes', () => {
    expect(withTrailingSlashForPublicUrl('https://www.mauriziorendon.com/en')).toBe('https://www.mauriziorendon.com/en/')
    expect(withTrailingSlashForPublicUrl('https://www.mauriziorendon.com/es')).toBe('https://www.mauriziorendon.com/es/')
    expect(withTrailingSlashForPublicUrl('https://www.mauriziorendon.com/en/skills')).toBe(
      'https://www.mauriziorendon.com/en/skills/'
    )
  })

  it('keeps books short links without a trailing slash', () => {
    expect(withTrailingSlashForPublicUrl('https://www.mauriziorendon.com/en/books')).toBe(
      'https://www.mauriziorendon.com/en/books'
    )
    expect(withTrailingSlashForPublicUrl('https://www.mauriziorendon.com/es/libros/')).toBe(
      'https://www.mauriziorendon.com/es/libros'
    )
  })

  it('rewrites canonical, hreflang and og:url together', () => {
    expect(
      withPublicSeoUrls({
        link: [
          { rel: 'canonical', href: 'https://www.mauriziorendon.com/en' },
          { rel: 'alternate', href: 'https://www.mauriziorendon.com/es', hreflang: 'es' }
        ],
        meta: [{ property: 'og:url', content: 'https://www.mauriziorendon.com/en' }]
      })
    ).toEqual({
      link: [
        { rel: 'canonical', href: 'https://www.mauriziorendon.com/en/' },
        { rel: 'alternate', href: 'https://www.mauriziorendon.com/es/', hreflang: 'es' }
      ],
      meta: [{ property: 'og:url', content: 'https://www.mauriziorendon.com/en/' }]
    })
  })
})

describe('robots.txt and sitemap.xml', () => {
  it('allows crawling and points at the absolute sitemap URL', () => {
    const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8')
    expect(robots).toBe(robotsTxt())
    expect(robots).toContain('Allow: /')
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
  })

  it('lists the locale homes and books short links as absolute URLs', () => {
    const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8')
    expect(sitemap).toBe(sitemapXml())
    expect(SITEMAP_PATHS).toEqual(['/en/', '/es/', '/en/books', '/es/libros'])
    for (const path of SITEMAP_PATHS) {
      expect(sitemap).toContain(`<loc>${SITE_ORIGIN}${path}</loc>`)
    }
  })
})

describe('home and books SEO copy', () => {
  it.each([
    ['en', en.seo],
    ['es', es.seo]
  ] as const)('%s home title and description carry the requested keywords', (locale, seo) => {
    for (const keyword of HOME_KEYWORDS[locale]) {
      expect(seo.homeTitle + seo.homeDescription).toContain(keyword)
    }
    expect(seo.homeDescription.length).toBeGreaterThanOrEqual(HOME_DESCRIPTION_MIN)
    expect(seo.homeDescription.length).toBeLessThanOrEqual(HOME_DESCRIPTION_MAX)
  })

  it.each([
    ['en', en.seo],
    ['es', es.seo]
  ] as const)('%s books pages have their own title and description', (_locale, seo) => {
    expect(seo.booksTitle.length).toBeGreaterThan(0)
    expect(seo.booksDescription.length).toBeGreaterThan(0)
    expect(seo.booksTitle).not.toBe(seo.homeTitle)
  })
})
