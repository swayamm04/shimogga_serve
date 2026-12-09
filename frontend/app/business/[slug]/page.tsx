import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import BusinessDetailClient from "@/components/BusinessDetailClient";
import { getRequestSiteOrigin, getServerApiBaseUrl, resolveShareImageUrl } from "@/lib/siteMetadata";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

const getBusiness = cache(async (slug: string) => {
  try {
    const apiBase = getServerApiBaseUrl();
    const res = await fetch(`${apiBase}/businesses/${encodeURIComponent(slug)}?track=0`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (error) {
    console.error("Error fetching business for SEO:", error);
    return null;
  }
});

function getSchemaType(categorySlug: string): string {
  switch (categorySlug) {
    case "restaurants-cafes":
      return "Restaurant";
    case "healthcare-hospitals":
      return "Hospital";
    case "automobile-garages":
      return "AutoRepair";
    case "beauty-salon-spa":
      return "DaySpa";
    case "home-services-repairs":
      return "HomeAndConstructionBusiness";
    case "education-coaching":
      return "EducationalOrganization";
    case "real-estate-builders":
      return "RealEstateAgent";
    default:
      return "LocalBusiness";
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const business = await getBusiness(slug);

  if (!business) {
    return {
      title: "Business Not Found",
      description: "The requested business profile could not be found in the Vishwaas verified local directory.",
      robots: { index: false, follow: false },
    };
  }

  const area = business.location?.area || "";
  const city = business.location?.city || "";
  const phone = business.contact?.phone || "";
  const category = business.categoryName || "Local Services";

  // Highly targeted title for Google Search ranking:
  // e.g. "Meenakshi Pure Veg Family Restaurant - Durgigudi, Shimoga | Contact & Address"
  const title = business.seo?.metaTitle || `${business.name} | ${category} in ${[area, city].filter(Boolean).join(", ") || "Karnataka"} | Vishwaas`;

  const description =
    business.seo?.metaDescription ||
    `Discover ${business.name}, a ${category}${[area, city].filter(Boolean).length ? ` in ${[area, city].filter(Boolean).join(", ")}` : " in Karnataka"}. Contact the business directly through Vishwaas.${phone ? ` Phone: ${phone}.` : ""}`;

  const siteOrigin = await getRequestSiteOrigin();
  const canonicalUrl = `${siteOrigin}/business/${business.slug}`;
  const rawLogo = business.media?.logo || business.media?.coverImage;
  const businessLogo = resolveShareImageUrl(rawLogo, siteOrigin);

  return {
    title,
    description,
    keywords: [
      business.name,
      `${business.name} ${area}`,
      `${business.name} ${city}`,
      `${business.name} phone number`,
      `${business.name} contact`,
      `${business.name} address`,
      `${category} in ${area}`,
      `${category} ${city}`,
      ...(business.tags || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    ...(business.media?.logo
      ? {
          icons: {
            icon: [{ url: businessLogo }],
            apple: [{ url: businessLogo }],
            shortcut: businessLogo,
          },
        }
      : {}),
    openGraph: {
      title: `${business.name} | Verified Local Listing — Vishwaas`,
      description,
      url: canonicalUrl,
      siteName: "Vishwaas",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: businessLogo,
          secureUrl: businessLogo,
          width: 512,
          height: 512,
          alt: `${business.name} logo`,
        },
      ],
    },
    twitter: {
      card: "summary",
      title: `${business.name} - ${area}, ${city}`,
      description,
      images: [businessLogo],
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

export default async function BusinessDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const business = await getBusiness(slug);

  if (!business) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem", background: "#f8fafc" }}>
        <h1 style={{ fontSize: "1.85rem", color: "#0f172a", marginBottom: "0.5rem", fontWeight: 800 }}>
          Business Listing Not Found
        </h1>
        <p style={{ color: "#64748b", marginBottom: "1.5rem", maxWidth: "480px" }}>
          The business you are searching for may have been updated, relocated, or temporarily unlisted.
        </p>
        <Link href="/" className="btn-primary" style={{ padding: "0.65rem 1.35rem" }}>
          Back to Directory Homepage
        </Link>
      </div>
    );
  }

  const siteOrigin = await getRequestSiteOrigin();
  const schemaType = getSchemaType(business.categorySlug);

  // Schema.org LocalBusiness JSON-LD for Google Rich Results & direct Knowledge Graph matching
  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: business.name,
    description: business.description || business.tagline,
    url: `${siteOrigin}/business/${business.slug}`,
    telephone: business.contact?.phone,
    email: business.contact?.email || undefined,
    image: [business.media?.coverImage, business.media?.logo].filter(Boolean),
    address: {
      "@type": "PostalAddress",
      streetAddress: business.location?.address,
      addressLocality: business.location?.area || business.location?.city || undefined,
      addressRegion: business.location?.state || "Karnataka",
      postalCode: business.location?.pincode || undefined,
      addressCountry: "IN",
    },
    priceRange: "₹₹",
  };

  if (business.location?.latitude && business.location?.longitude) {
    jsonLd.geo = {
      "@type": "GeoCoordinates",
      latitude: business.location.latitude,
      longitude: business.location.longitude,
    };
  }

  return (
    <>
      {/* Schema.org Structured Data for Googlebot */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BusinessDetailClient business={business} />
    </>
  );
}
