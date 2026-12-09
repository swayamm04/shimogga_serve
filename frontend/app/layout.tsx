import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/context/AuthContext";
import { CityProvider } from "@/context/CityContext";
import { getRequestSiteOrigin } from "@/lib/siteMetadata";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await getRequestSiteOrigin();
  const faviconOgUrl = `${siteUrl}/icon.png`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Vishwaas — Verified Local Services & Business Directory | Karnataka",
      template: "%s | Vishwaas",
    },
    description:
      "Discover local businesses and essential services across Karnataka with Vishwaas. Explore businesses by city and category, including shops, restaurants, healthcare providers, professionals, and local service providers. Contact businesses directly by phone or WhatsApp.",
    applicationName: "Vishwaas",
    keywords: [
      "Vishwaas",
      "Vishwaas directory",
      "Vishwaas local services",
      "local services across Karnataka",
      "Karnataka business directory",
      "businesses by city in Karnataka",
      "local shops and service providers Karnataka",
      "hospitals and healthcare services Karnataka",
      "doctors and clinics Karnataka",
      "restaurants across Karnataka",
      "home repair services Karnataka",
      "electricians and plumbers Karnataka",
      "local business contact directory Karnataka",
    ],
    authors: [{ name: "Vishwaas Local Services Network" }],
    creator: "Vishwaas",
    publisher: "Vishwaas",
    category: "Business Directory",
    alternates: {
      canonical: "/",
    },
    formatDetection: {
      telephone: true,
      address: true,
      email: true,
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: "/favicon.ico",
    },
    openGraph: {
      title: "Vishwaas — Verified Local Services & Business Directory",
      description:
        "Discover local businesses, healthcare providers, restaurants, professionals, and service providers across Karnataka. Find businesses by city and category and contact them directly.",
      url: siteUrl,
      type: "website",
      locale: "en_IN",
      siteName: "Vishwaas",
      images: [
        {
          url: faviconOgUrl,
          secureUrl: faviconOgUrl,
          width: 512,
          height: 512,
          type: "image/png",
          alt: "Vishwaas — Verified Local Services & Business Directory",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Vishwaas — Verified Local Services & Business Directory",
      description:
        "Explore local businesses and services across Karnataka. Find businesses by city and category and contact them directly by phone or WhatsApp.",
      images: [faviconOgUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteUrl = await getRequestSiteOrigin();
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Vishwaas",
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        description:
          "A directory to discover local businesses and essential services across cities in Karnataka.",
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91 7259231760",
          contactType: "customer support",
          areaServed: "IN-KA",
          availableLanguage: ["English", "Kannada"],
        },
      },
      {
        "@type": "WebSite",
        name: "Vishwaas",
        url: siteUrl,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/?search={search_term_string}#businesses`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <CityProvider>
            <Navbar />
            {children}
            <Footer />
          </CityProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
