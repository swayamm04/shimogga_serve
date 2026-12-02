import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/context/AuthContext";
import { CityProvider } from "@/context/CityContext";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shimogga-frontend.onrender.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#044324",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
    url: SITE_URL,
    type: "website",
    locale: "en_IN",
    siteName: "Vishwaas",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vishwaas — Verified Local Services & Business Directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vishwaas — Verified Local Services & Business Directory",
    description:
      "Direct phone & WhatsApp access to verified local services across Shivamogga & 12 Karnataka cities.",
    images: ["/og-image.png"],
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Vishwaas",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        description:
          "Verified local business and essential services directory across Shivamogga and Karnataka cities.",
        contactPoint: {
          "@type": "ContactPoint",
          email: "contact@shimogaservice.com",
          contactType: "customer support",
          areaServed: "IN-KA",
          availableLanguage: ["English", "Kannada"],
        },
      },
      {
        "@type": "WebSite",
        name: "Vishwaas",
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/?search={search_term_string}#businesses`,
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
