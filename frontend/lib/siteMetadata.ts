import { headers } from "next/headers";

const DEFAULT_PUBLIC_ORIGIN = "https://shimogga-frontend.onrender.com";

export async function getRequestSiteOrigin(): Promise<string> {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");

  try {
    const hdrs = await headers();
    const rawHost = (hdrs.get("x-forwarded-host") || hdrs.get("host") || "").split(",")[0].trim();
    const rawProto = (hdrs.get("x-forwarded-proto") || "").split(",")[0].trim();

    if (rawHost) {
      const isLocal = rawHost.includes("localhost") || rawHost.includes("127.0.0.1");
      if (!isLocal) {
        const proto = rawProto === "http" || rawProto === "https" ? rawProto : "https";
        return `${proto}://${rawHost}`;
      }
      if (!configured) {
        const proto = rawProto || "http";
        return `${proto}://${rawHost}`;
      }
    }
  } catch {
    // Fallback during build/static pre-rendering
  }

  return configured || DEFAULT_PUBLIC_ORIGIN;
}

export function getServerApiBaseUrl(): string {
  const serverBackend = (process.env.BACKEND_URL || "").trim().replace(/\/+$/, "");
  if (serverBackend) {
    return serverBackend.endsWith("/api") ? serverBackend : `${serverBackend}/api`;
  }

  const publicApi = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (publicApi && /^https?:\/\//i.test(publicApi)) {
    return publicApi.endsWith("/api") ? publicApi : `${publicApi}/api`;
  }

  return "http://localhost:5000/api";
}

export function resolveShareImageUrl(rawUrl: string | undefined | null, siteOrigin: string): string {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    return `${siteOrigin}/icon.png`;
  }

  if (trimmed.startsWith("/")) {
    return `${siteOrigin}${trimmed}`;
  }

  // Upgrade Cloudinary links to HTTPS and apply WhatsApp-friendly square JPEG sizing (< 300KB)
  if (trimmed.includes("res.cloudinary.com") && trimmed.includes("/image/upload/")) {
    const httpsUrl = trimmed.replace(/^http:\/\//i, "https://");
    const [prefix, rest] = httpsUrl.split("/image/upload/");
    if (rest && !rest.startsWith("f_")) {
      return `${prefix}/image/upload/f_jpg,q_auto,w_512,h_512,c_pad,b_white/${rest}`;
    }
    return httpsUrl;
  }

  return trimmed.replace(/^http:\/\/([^/]*unsplash\.com)/i, "https://$1");
}
