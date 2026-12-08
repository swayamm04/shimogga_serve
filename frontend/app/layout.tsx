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
      "Vishwaas is Karnataka's trusted verified local business and essential services directory covering Shivamogga, Bengaluru, Mysuru, and 12 cities. Direct 1-tap phone & WhatsApp access to verified hospitals, restaurants, home repairs, clinics, and local merchants with zero middleman fees.",
    applicationName: "Vishwaas",
    keywords: [
      "Vishwaas",
      "Vishwaas directory",
      "Vishwaas local services",
      "Shivamogga services",
      "Shimoga business directory",
      "Karnataka local services",
      "verified local businesses Karnataka",
      "hospitals in Shivamogga",
      "doctors in Shivamogga",
      "restaurants in Shivamogga",
      "home repairs Shivamogga",
      "electrician plumber Shivamogga",
      "emergency helpline Shivamogga",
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
        "Connect directly with verified local doctors, restaurants, electricians, garages, and merchants across Shivamogga and 12 Karnataka cities with zero commission fees.",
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
        "Direct phone & WhatsApp access to verified local services across Shivamogga & 12 Karnataka cities.",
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
          "Verified local business and essential services directory across Shivamogga and Karnataka cities.",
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
