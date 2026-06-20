import type { Metadata } from "next"
import Script from "next/script"
import GenreIndexClient from "./genre-index-client"

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_URL || "https://komiku.pro"
const URL = `${APP_DOMAIN}/genre`

export const metadata: Metadata = {
  title: "Jelajahi Genre & Tipe Komik | KOMIKU",
  description: "Temukan komik berdasarkan genre favorit kamu — action, romance, fantasy, dan lainnya. Atau filter berdasarkan tipe: Manga, Manhwa, Manhua. Baca gratis di KOMIKU.",
  alternates: { canonical: URL },
  openGraph: {
    title: "Jelajahi Genre & Tipe Komik | KOMIKU",
    description: "Temukan komik berdasarkan genre favorit kamu. Baca manga, manhwa, manhua gratis di KOMIKU.",
    url: URL,
    siteName: "KOMIKU",
    type: "website",
    locale: "id_ID",
    images: [{ url: `${APP_DOMAIN}/logo.jpg`, width: 512, height: 512, alt: "KOMIKU" }],
  },
  twitter: {
    card: "summary",
    title: "Jelajahi Genre & Tipe Komik | KOMIKU",
    description: "Temukan komik berdasarkan genre favorit kamu. Baca gratis di KOMIKU.",
  },
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Beranda", item: APP_DOMAIN },
    { "@type": "ListItem", position: 2, name: "Genre", item: URL },
  ],
}

export default function GenrePage() {
  return (
    <>
      <Script
        id="jsonld-breadcrumb-genre-index"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <GenreIndexClient />
    </>
  )
}
