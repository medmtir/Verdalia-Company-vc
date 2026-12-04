import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Montserrat, Playfair_Display } from 'next/font/google';
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { I18nProvider } from "@/lib/i18n/context";
import { SiteSettingsProvider } from "@/lib/context/site-settings-context";
import { db } from "@/lib/db/db";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { ScrollProgress } from "@/components/animations/ScrollProgress";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#203A1A",
};

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});
import {
  DEFAULT_LOCALE,
  isValidLocale,
  LOCALE_METAS,
  LOCALES,
} from "@/lib/i18n/config";
import {
  SEO_BY_LOCALE,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  buildExporterJsonLd,
  buildFAQJsonLd,
} from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("verdalia_locale")?.value;
  const locale =
    cookieLocale && isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const seo = SEO_BY_LOCALE[locale];
  const rawSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdaliacompany.com";
  const siteUrl = rawSiteUrl.includes("localhost")
    ? "https://www.verdaliacompany.com"
    : rawSiteUrl;

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = siteUrl;
  }
  languages["x-default"] = siteUrl;

  let siteSettings;
  try {
    siteSettings = db.siteSettings.get();
  } catch {
    siteSettings = undefined;
  }

  const googleVerif =
    (siteSettings as any)?.google_verification ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "66PUGqHK7apir88cIT_gWIuqC78wKbIE0JSixESS8WU";
  const bingVerif = (siteSettings as any)?.bing_verification || process.env.NEXT_PUBLIC_BING_VERIFICATION;

  return {
    title: {
      default: seo.meta_title,
      template: "%s | Verdalia Company VC",
    },
    description: seo.meta_description,
    keywords: seo.keywords,
    authors: [{ name: "Verdalia Company VC" }],
    creator: "Verdalia Company VC",
    publisher: "Verdalia Company VC",
    category: "Olive Oil Export",
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: siteUrl,
      languages,
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Verdalia Admin",
    },
    icons: {
      icon: "/images/verdalia-logo.png",
      apple: "/images/verdalia-logo.png",
    },
    verification: {
      google: googleVerif || undefined,
      other: bingVerif ? { "msvalidate.01": bingVerif } : {},
    },
    openGraph: {
      title: seo.meta_title,
      description: seo.meta_description,
      type: "website",
      locale: seo.og_locale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => SEO_BY_LOCALE[l].og_locale
      ),
      siteName: "Verdalia Company VC",
      url: siteUrl,
      images: [
        {
          url: "/images/verdalia-logo.png",
          width: 1024,
          height: 1024,
          alt: "Verdalia — Huile d'olive Tunisie / Tunisian olive oil exporter",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.meta_title,
      description: seo.meta_description,
      images: ["/images/verdalia-logo.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      "geo.region": "TN",
      "geo.placename": "Tunisia",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("verdalia_locale")?.value;
  const locale =
    cookieLocale && isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const meta = LOCALE_METAS[locale];
  const rawSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdaliacompany.com";
  const siteUrl = rawSiteUrl.includes("localhost")
    ? "https://www.verdaliacompany.com"
    : rawSiteUrl;

  // Fetch site settings server-side — available instantly on first render
  let siteSettings;
  try {
    siteSettings = db.siteSettings.get();
  } catch {
    siteSettings = undefined;
  }

  const jsonLd = [
    buildOrganizationJsonLd(siteUrl),
    buildWebSiteJsonLd(siteUrl),
    buildExporterJsonLd(siteUrl),
    buildFAQJsonLd(siteUrl, locale),
  ];

  return (
    <html lang={locale} dir={meta.dir}>
      <head>
        {/* Google tag (gtag.js) */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-NCNE6ESGZP"
        />
        <script
          id="google-tag"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-NCNE6ESGZP');
              gtag('config', 'G-79FEXC1EXK');
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Verdalia Admin" />
        <link rel="apple-touch-icon" href="/images/verdalia-logo.png" />
        <meta name="theme-color" content="#203A1A" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        {((siteSettings as any)?.google_verification || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION) && (
          <meta
            name="google-site-verification"
            content={(siteSettings as any)?.google_verification || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}
          />
        )}
        {LOCALES.map((loc) => (
          <link
            key={loc}
            rel="alternate"
            hrefLang={loc}
            href={siteUrl}
          />
        ))}
        <link rel="alternate" hrefLang="x-default" href={siteUrl} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${montserrat.variable} ${playfairDisplay.variable} font-sans bg-verdalia-offwhite text-verdalia-dark antialiased min-h-screen flex flex-col`}>
        <ScrollProgress />
        <SmoothScroll />
        <I18nProvider initialLocale={locale}>
          <SiteSettingsProvider initialData={siteSettings}>{children}</SiteSettingsProvider>
        </I18nProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
