import type { Metadata } from "next"
import Script from "next/script"
import { ComikDetail } from "@/components/komik-detail"

const WP_BASE = "https://komik7.my.id/wp-json/wp/v2"
const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_URL || "https://komiku.pro"

interface SeriesMeta {
  id: number
  name: string
  slug: string
  description?: string
  // WP category description sometimes contains an image URL in the first line
}

async function fetchSeriesMeta(slug: string): Promise<SeriesMeta | null> {
  try {
    const res = await fetch(
      `${WP_BASE}/categories?slug=${encodeURIComponent(slug)}&_fields=id,name,slug,description&per_page=1`,
      { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 3600 } }
    )
    if (!res.ok) return null
    const data = await res.json()
    if (!Array.isArray(data) || data.length === 0) return null
    return data[0] as SeriesMeta
  } catch {
    return null
  }
}

/** Coba ambil cover image dari description field WP category (URL di baris pertama) */
function extractCoverFromDescription(desc?: string): string | null {
  if (!desc) return null
  // Beberapa theme Madara menyimpan URL cover di baris pertama description
  const match = desc.match(/https?:\/\/[^\s<>"]+\.(?:jpg|jpeg|png|webp)/i)
  return match ? match[0] : null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const series = await fetchSeriesMeta(slug)

  const title = series
    ? `${series.name} - Baca Komik Online | KOMIKU`
    : "Baca Komik Online | KOMIKU"

  const plainDesc = series?.description
    ? series.description.replace(/<[^>]+>/g, "").trim()
    : ""

  const description = plainDesc.length > 10
    ? plainDesc.slice(0, 155) + (plainDesc.length > 155 ? "…" : "")
    : `Baca komik ${slug.replace(/-/g, " ")} bahasa Indonesia lengkap dan gratis di KOMIKU.`

  const url = `${APP_DOMAIN}/${slug}`

  const coverImage = extractCoverFromDescription(series?.description)
  const ogImage = coverImage
    ? [{ url: coverImage, width: 400, height: 600, alt: series?.name ?? slug }]
    : [{ url: `${APP_DOMAIN}/logo.jpg`, width: 512, height: 512, alt: "KOMIKU" }]

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "KOMIKU",
      type: "website",
      locale: "id_ID",
      images: ogImage,
    },
    twitter: {
      card: coverImage ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImage.map(i => i.url),
    },
  }
}

export default async function KomikPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const series = await fetchSeriesMeta(slug)

  const title = series
    ? `${series.name} - Baca Komik Online | KOMIKU`
    : "Baca Komik Online | KOMIKU"

  const url = `${APP_DOMAIN}/${slug}`

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: APP_DOMAIN },
      { "@type": "ListItem", position: 2, name: series?.name ?? slug, item: url },
    ],
  }

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    url,
    isPartOf: { "@type": "WebSite", name: "KOMIKU", url: APP_DOMAIN },
    inLanguage: "id-ID",
  }

  return (
    <div className="min-h-screen bg-background">
      <Script
        id="jsonld-breadcrumb-komik"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Script
        id="jsonld-webpage-komik"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <ComikDetail seriesSlug={slug} />
    </div>
  )
}
