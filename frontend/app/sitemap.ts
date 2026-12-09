import { MetadataRoute } from "next";
import { getServerApiBaseUrl } from "../lib/siteMetadata";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://vishwaas.in"
).replace(/\/+$/, "");

const API = getServerApiBaseUrl().replace(/\/+$/, "");

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/careers`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/partners`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/safety`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/data-deletion`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = [];
  const businessRoutes: MetadataRoute.Sitemap = [];

  try {
    const [citiesRes, businessesRes] = await Promise.all([
      fetch(`${API}/cities`, { cache: "no-store" }),
      fetch(`${API}/businesses?limit=1000`, { cache: "no-store" }),
    ]);

    if (citiesRes.ok && businessesRes.ok) {
      const citiesJson = await citiesRes.json();
      const businessesJson = await businessesRes.json();

      const cities = citiesJson.data || [];
      const businesses = businessesJson.data || [];

      for (const city of cities) {
        if (!city.id || !city.isActive) continue;

        const hasBusinesses = businesses.some(
          (biz: any) =>
            biz.location?.city?.toLowerCase() === city.name.toLowerCase() ||
            (city.id === "shivamogga" &&
              /shimoga|shivamogga/i.test(biz.location?.city || ""))
        );

        if (hasBusinesses) {
          cityRoutes.push({
            url: `${SITE_URL}/city/${city.id}`,
            lastModified: city.updatedAt ? new Date(city.updatedAt) : now,
            changeFrequency: "weekly",
            priority: 0.8,
          });
        }
      }

      for (const biz of businesses) {
        if (biz.slug && biz.status === "approved") {
          businessRoutes.push({
            url: `${SITE_URL}/business/${biz.slug}`,
            lastModified: biz.updatedAt ? new Date(biz.updatedAt) : now,
            changeFrequency: "weekly",
            priority: biz.isFeatured ? 0.95 : 0.85,
          });
        }
      }
    }
  } catch (error) {
    console.error("Sitemap API error:", error);
  }

  return [...staticRoutes, ...cityRoutes, ...businessRoutes];
}
