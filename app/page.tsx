import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { HomeFeed } from "@/components/home-feed"
import { LatestChapters } from "@/components/latest-chapters"

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 py-6">

        {/* Keterangan situs */}
        <section className="rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
          <div className="flex items-start gap-3">
            {/* accent bar */}
            <div className="mt-1 hidden h-full w-1 flex-shrink-0 rounded-full bg-primary sm:block" aria-hidden />
            <div>
              <h1 className="mb-1.5 text-base font-bold tracking-tight text-foreground sm:text-lg">
                KOMIKU –{" "}
                <span className="font-normal text-muted-foreground">
                  Baca Komik Manga, Manhwa &amp; Manhua Bahasa Indonesia
                </span>
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong className="font-semibold text-foreground">Komiku Pro</strong>{" "}
                merupakan penerus situs baca komik online Komiku yang pertama kali dikenal
                melalui domain{" "}
                <span className="font-medium text-primary">komiku.com</span>{" "}
                sejak sekitar tahun 2018, menyediakan koleksi manga, manhwa, dan manhua
                lengkap yang dapat dibaca{" "}
                <span className="font-medium text-foreground">gratis</span>{" "}
                dengan pembaruan chapter setiap hari.
              </p>
            </div>
          </div>
        </section>

        <LatestChapters />
        <HomeFeed />
      </main>
      <SiteFooter />
    </div>
  )
}
