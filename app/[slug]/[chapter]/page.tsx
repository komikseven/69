import type { Metadata } from "next"
import Script from "next/script"
import { Reader } from "@/components/reader"

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_URL || "https://komiku.pro"

function formatChapterTitle(slug: string, chapterSlug: string): string {
  const seriesName = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
  const chapterNum = chapterSlug.replace(/^chapter-/i, "")
  return `${seriesName} Chapter ${chapterNum}`
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>
}): Promise<Metadata> {
  const { slug, chapter } = await params
  const chapterTitle = formatChapterTitle(slug, chapter)
  const title = `${chapterTitle} - Baca Online | KOMIKU`
  const description = `Baca ${chapterTitle} bahasa Indonesia lengkap dan gratis di KOMIKU.`
  const url = `${APP_DOMAIN}/${slug}/${chapter}`

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "KOMIKU",
      type: "article",
      locale: "id_ID",
      images: [{ url: `${APP_DOMAIN}/logo.jpg`, width: 512, height: 512, alt: "KOMIKU" }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [`${APP_DOMAIN}/logo.jpg`],
    },
  }
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string; chapter: string }>
}) {
  const { slug, chapter } = await params
  const chapterTitle = formatChapterTitle(slug, chapter)
  const url = `${APP_DOMAIN}/${slug}/${chapter}`
  const seriesUrl = `${APP_DOMAIN}/${slug}`

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: APP_DOMAIN },
      {
        "@type": "ListItem",
        position: 2,
        name: slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
        item: seriesUrl,
      },
      { "@type": "ListItem", position: 3, name: chapterTitle, item: url },
    ],
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: chapterTitle,
    url,
    inLanguage: "id-ID",
    isPartOf: { "@type": "WebSite", name: "KOMIKU", url: APP_DOMAIN },
    publisher: {
      "@type": "Organization",
      name: "KOMIKU",
      url: APP_DOMAIN,
      logo: { "@type": "ImageObject", url: `${APP_DOMAIN}/logo.jpg` },
    },
  }

  return (
    <div className="min-h-screen bg-background">
      <Script
        id="jsonld-breadcrumb-chapter"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Script
        id="jsonld-article-chapter"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Reader seriesSlug={slug} chapterSlug={chapter} />
    </div>
  )
}
