import type { MetadataRoute } from 'next'
import { API_BASE } from '@/lib/api'

const SITE_URL = 'https://komiku.pro'

async function fetchAllSeriesSlugs(): Promise<string[]> {
  const slugs: string[] = []
  let page = 1

  while (true) {
    const res = await fetch(
      `${API_BASE}/categories?per_page=100&page=${page}&orderby=count&order=desc&hide_empty=true&exclude=1`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) break

    const data = await res.json()
    if (!data.length) break

    for (const cat of data) {
      if (cat.slug) slugs.push(cat.slug)
    }

    const totalPages = parseInt(res.headers.get('x-wp-totalpages') ?? '1', 10)
    if (page >= totalPages) break
    page++
  }

  return slugs
}

/** Ambil chapter terbaru dari 20 seri teratas — untuk sitemap chapter */
async function fetchRecentChapterUrls(): Promise<string[]> {
  const urls: string[] = []
  try {
    const res = await fetch(
      `${API_BASE}/posts?per_page=100&orderby=date&order=desc&_fields=slug,categories`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) return urls

    const posts = await res.json()

    // Ambil slug category dari masing-masing post
    const catIds = [...new Set<number>(posts.flatMap((p: { categories: number[] }) => p.categories))]
    if (!catIds.length) return urls

    // Fetch mapping category id → slug (batch max 100)
    const catRes = await fetch(
      `${API_BASE}/categories?include=${catIds.slice(0, 100).join(',')}&per_page=100&_fields=id,slug`,
      { next: { revalidate: 3600 } }
    )
    if (!catRes.ok) return urls
    const cats = await catRes.json()
    const catMap = new Map<number, string>(cats.map((c: { id: number; slug: string }) => [c.id, c.slug]))

    for (const post of posts) {
      const seriesSlug = catMap.get(post.categories?.[0])
      if (!seriesSlug) continue
      // post.slug format: "komik-naruto-chapter-1" — ambil chapter part
      const chapterMatch = (post.slug as string).match(/(chapter-[\d.]+)$/i)
      if (!chapterMatch) continue
      urls.push(`${SITE_URL}/${seriesSlug}/${chapterMatch[1]}`)
    }
  } catch {
    // Gagal fetch chapter — tetap lanjut dengan sitemap seri saja
  }
  return urls
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, chapterUrls] = await Promise.all([
    fetchAllSeriesSlugs(),
    fetchRecentChapterUrls(),
  ])

  const seriesEntries: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${SITE_URL}/${slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const chapterEntries: MetadataRoute.Sitemap = chapterUrls.map((url) => ({
    url,
    changeFrequency: 'yearly',
    priority: 0.5,
  }))

  return [
    {
      url: SITE_URL,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${SITE_URL}/genre`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    ...seriesEntries,
    ...chapterEntries,
  ]
}
