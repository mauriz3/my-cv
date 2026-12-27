import { BOOKS_SHORT_LINK_ROUTES } from './booksShortLink'
import { SITE_ORIGIN, absoluteUrl } from './socialMeta'

/** Public URLs listed in the sitemap: locale homes and the books short links. */
export const SITEMAP_PATHS = ['/en/', '/es/', ...BOOKS_SHORT_LINK_ROUTES] as const

const BOOK_SHORT_LINK_PATHS = new Set<string>(BOOKS_SHORT_LINK_ROUTES)
const TRAILING_SLASH = /\/$/

/**
 * Directory routes are served with a trailing slash (`/en` → `/en/`).
 * Books short links stay without one: `/en/books/` redirects to `/en/books`.
 */
export function withTrailingSlashForPublicUrl(href: string): string {
  const url = new URL(href)
  if (BOOK_SHORT_LINK_PATHS.has(url.pathname.replace(TRAILING_SLASH, ''))) {
    url.pathname = url.pathname.replace(TRAILING_SLASH, '')
    return url.href
  }
  if (!url.pathname.endsWith('/')) url.pathname = `${url.pathname}/`
  return url.href
}

interface HeadLinkAttrs {
  href?: unknown
}
interface HeadMetaAttrs {
  property?: unknown
  content?: unknown
}

/** Rewrites canonical, hreflang and `og:url` so they match the live trailing-slash URLs. */
export function withPublicSeoUrls<Link extends HeadLinkAttrs, Meta extends HeadMetaAttrs>(head: {
  link?: Link[]
  meta?: Meta[]
}): { link: Link[]; meta: Meta[] } {
  return {
    link: (head.link ?? []).map((link) =>
      typeof link.href === 'string' ? { ...link, href: withTrailingSlashForPublicUrl(link.href) } : link
    ),
    meta: (head.meta ?? []).map((meta) =>
      meta.property === 'og:url' && typeof meta.content === 'string'
        ? { ...meta, content: withTrailingSlashForPublicUrl(meta.content) }
        : meta
    )
  }
}

export function robotsTxt(origin: string = SITE_ORIGIN): string {
  return `User-agent: *\nAllow: /\nSitemap: ${absoluteUrl('/sitemap.xml', origin)}\n`
}

export function sitemapXml(origin: string = SITE_ORIGIN): string {
  const urls = SITEMAP_PATHS.map((path) => `  <url><loc>${absoluteUrl(path, origin)}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
