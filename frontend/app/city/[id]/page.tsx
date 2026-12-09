import type { Metadata } from "next";
import Link from "next/link";
import { getServerApiBaseUrl } from "@/lib/siteMetadata";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://vishwaas.in"
).replace(/\/+$/, "");

const API = getServerApiBaseUrl().replace(/\/+$/, "");

export const dynamic = "force-dynamic";

async function getCityData(id: string) {
  try {
    const citiesRes = await fetch(`${API}/cities`, { cache: "no-store" });

    if (!citiesRes.ok) return null;

    const citiesJson = await citiesRes.json();
    const city = citiesJson.data?.find(
      (item: any) => item.id === id && item.isActive
    );

    if (!city) return null;

    const businessesRes = await fetch(
      `${API}/businesses?city=${encodeURIComponent(city.name)}&limit=100`,
      { cache: "no-store" }
    );

    let businesses: any[] = [];
    if (businessesRes.ok) {
      const businessJson = await businessesRes.json();
      if (businessJson.success && Array.isArray(businessJson.data)) {
        businesses = businessJson.data;
      }
    }

    return { city, businesses };
  } catch (error) {
    console.error("City SEO fetch error:", error);
    return null;
  }
}

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getCityData(id);

  if (!result) {
    return {
      title: "City Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { city, businesses } = result;
  const title = `Local Businesses and Services in ${city.name}, Karnataka | Vishwaas`;
  const description =
    `Discover local businesses and services in ${city.name}, ${city.district || "Karnataka"}. Explore shops, restaurants, healthcare providers and service professionals on Vishwaas.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/city/${city.id}`,
    },
    robots: {
      index: businesses.length > 0,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/city/${city.id}`,
      siteName: "Vishwaas",
      locale: "en_IN",
      type: "website",
    },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { id } = await params;
  const result = await getCityData(id);

  if (!result) {
    return (
      <main style={{ maxWidth: 1000, margin: "auto", padding: "50px 20px" }}>
        <h1>City not found</h1>
        <Link href="/">Back to Vishwaas</Link>
      </main>
    );
  }

  const { city, businesses } = result;

  return (
    <main style={{ maxWidth: 1100, margin: "auto", padding: "40px 20px" }}>
      <nav style={{ marginBottom: 24 }}>
        <Link href="/">Home</Link> / {city.name}
      </nav>

      <h1 style={{ fontSize: 32, fontWeight: 800 }}>
        Local Businesses and Services in {city.name}
      </h1>

      <p style={{ color: "#64748b", lineHeight: 1.7, marginTop: 12 }}>
        Explore local shops, restaurants, healthcare providers, professionals
        and essential services in {city.name}, {city.district || "Karnataka"}.
        Find business information and contact businesses directly through
        Vishwaas.
      </p>

      {city.popularAreas?.length > 0 && (
        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 21, fontWeight: 700 }}>Areas in {city.name}</h2>
          <p style={{ lineHeight: 1.8, color: "#64748b" }}>
            {city.popularAreas
              .filter((area: string) => !area.toLowerCase().startsWith("all "))
              .join(" · ")}
          </p>
        </section>
      )}

      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 23, fontWeight: 700 }}>
          Businesses in {city.name}
        </h2>

        {businesses.length === 0 ? (
          <p style={{ marginTop: 14, color: "#64748b" }}>
            Business listings for {city.name} are being added. Please check
            again soon.
          </p>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 16,
            marginTop: 20,
          }}>
            {businesses.map((business: any) => (
              <article key={business._id || business.slug} style={{
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 18,
              }}>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                  {business.name}
                </h3>
                <p style={{ color: "#64748b", marginTop: 6 }}>
                  {business.categoryName || "Local Business"}
                </p>
                <p style={{ color: "#64748b", marginTop: 4 }}>
                  {business.location?.area || city.name}
                </p>
                {business.slug && (
                  <Link
                    href={`/business/${business.slug}`}
                    style={{ display: "inline-block", marginTop: 12 }}
                  >
                    View business →
                  </Link>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <p style={{ marginTop: 36 }}>
        <Link href="/">Explore businesses across Karnataka</Link>
      </p>
    </main>
  );
}
