import type { Metadata } from "next"
import Script from "next/script"
import { MANGA_TYPES } from "@/lib/api"
import GenreDetailClient from "./genre-client"

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_URL || "https://komiku.pro"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  const typeInfo = MANGA_TYPES.find(t => t.slug === slug)
  const isType = !!typeInfo

  const label = typeInfo
    ? `${typeInfo.label} ${typeInfo.emoji}`
    : slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ")

  const title = isType
    ? `Baca ${label} Bahasa Indonesia Gratis | KOMIKU`
    : `Komik Genre ${label} | KOMIKU`

  const description = isType
    ? `Kumpulan ${typeInfo!.label} bahasa Indonesia terlengkap. ${typeInfo!.description}. Baca gratis di KOMIKU dengan update terbaru setiap hari.`
    : `Daftar komik genre ${label} bahasa Indonesia lengkap. Baca gratis di KOMIKU dengan pembaruan chapter setiap hari.`

  const url = `${APP_DOMAIN}/genre/${slug}`

  return {
    title,
    description: description.slice(0, 155),
    alternates: { canonical: url },
    openGraph: {
      title,
      description: description.slice(0, 155),
      url,
      siteName: "KOMIKU",
      type: "website",
      locale: "id_ID",
      images: [{ url: `${APP_DOMAIN}/logo.jpg`, width: 512, height: 512, alt: "KOMIKU" }],
    },
    twitter: {
      card: "summary",
      title,
      description: description.slice(0, 155),
    },
  }
}

export default async function GenreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const typeInfo = MANGA_TYPES.find(t => t.slug === slug)
  const isType = !!typeInfo

  const label = typeInfo
    ? `${typeInfo.label} ${typeInfo.emoji}`
    : slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ")

  const url = `${APP_DOMAIN}/genre/${slug}`

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: APP_DOMAIN },
      { "@type": "ListItem", position: 2, name: "Genre", item: `${APP_DOMAIN}/genre` },
      { "@type": "ListItem", position: 3, name: label, item: url },
    ],
  }

  return (
    <>
      <Script
        id="jsonld-breadcrumb-genre"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <GenreDetailClient params={params} />
    </>
  )
}
