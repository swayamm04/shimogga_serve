"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { businessAPI } from "@/lib/api";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  Phone,
  MapPin,
  Globe,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Share2,
  ExternalLink,
  Check,
  Award,
  Copy,
  Download,
  QrCode,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface BusinessDetailClientProps {
  business: any;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    let last = lines[maxLines - 1];
    while (last.length > 3 && ctx.measureText(`${last}...`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last}...`;
  }
  return lines;
}

const QR_ACCENT_PALETTE = [
  "#044324", // Vishwaas Forest
  "#065f46", // Deep Pine
  "#0f4c5c", // Deep Teal
  "#1e3a5f", // Deep Indigo Navy
  "#3f4f1c", // Deep Olive
  "#582f0e", // Warm Espresso
  "#3b2f63", // Royal Plum
  "#134e4a", // Dark Cypress
];

function getBusinessQrAccent(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return QR_ACCENT_PALETTE[hash % QR_ACCENT_PALETTE.length];
}

function getBusinessInitials(name: string): string {
  const words = (name || "VS").trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (words[0] || "VS").slice(0, 2).toUpperCase();
}

function loadCorsImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src || typeof Image === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

async function buildStyledQrCanvas(
  url: string,
  size: number,
  accentColor: string,
  logoImg: HTMLImageElement | null,
  businessName: string
): Promise<HTMLCanvasElement> {
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: {
      dark: accentColor,
      light: "#ffffff",
    },
  });

  const ctx = qrCanvas.getContext("2d");
  if (!ctx) return qrCanvas;

  // Draw crisp centered business image / monogram badge (22% of QR size so High EC scans cleanly)
  const badgeSize = Math.round(size * 0.22);
  const badgeX = Math.round((size - badgeSize) / 2);
  const badgeY = Math.round((size - badgeSize) / 2);
  const pad = Math.max(4, Math.round(size * 0.018));

  // White halo behind badge
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(badgeX - pad, badgeY - pad, badgeSize + pad * 2, badgeSize + pad * 2, Math.round(badgeSize * 0.28));
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, Math.round(badgeSize * 0.22));
  ctx.clip();

  if (logoImg && logoImg.naturalWidth > 0) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(badgeX, badgeY, badgeSize, badgeSize);
    ctx.drawImage(logoImg, badgeX, badgeY, badgeSize, badgeSize);
  } else {
    ctx.fillStyle = accentColor;
    ctx.fillRect(badgeX, badgeY, badgeSize, badgeSize);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(badgeSize * 0.44)}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(getBusinessInitials(businessName), size / 2, size / 2 + 1);
  }
  ctx.restore();

  // Thin crisp frame around center image
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.5, size * 0.006);
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, Math.round(badgeSize * 0.22));
  ctx.stroke();

  return qrCanvas;
}

async function generateBusinessQrCard(
  url: string,
  businessName: string,
  locationLabel: string,
  logoUrl?: string,
  uniqueSeed?: string
): Promise<{ inlineDataUrl: string; dataUrl: string; blob: Blob | null }> {
  const accentColor = getBusinessQrAccent(uniqueSeed || businessName || url);
  const logoImg = await loadCorsImage(logoUrl);

  // 1. Standalone compact image-QR data URL for inline profile display
  const inlineCanvas = await buildStyledQrCanvas(url, 260, accentColor, logoImg, businessName);
  const inlineDataUrl = inlineCanvas.toDataURL("image/png");

  // 2. Full branded downloadable & shareable card PNG
  const width = 560;
  const height = 700;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { inlineDataUrl, dataUrl: "", blob: null };

  // White card background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Header strip using business's unique accent color
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, width, 128);

  ctx.textAlign = "center";
  ctx.fillStyle = "#a7f3d0";
  ctx.font = "700 14px system-ui, -apple-system, sans-serif";
  ctx.fillText("VISHWAAS VERIFIED BUSINESS", width / 2, 34);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px system-ui, -apple-system, sans-serif";
  const nameLines = wrapCanvasText(ctx, businessName || "Business Listing", width - 64, 2);
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, 68 + idx * 28);
  });

  if (locationLabel) {
    ctx.fillStyle = "#d1fae5";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.fillText(locationLabel, width / 2, nameLines.length > 1 ? 116 : 102);
  }

  // Unique Image QR code onto card canvas
  const qrSize = 360;
  const qrCanvas = await buildStyledQrCanvas(url, qrSize, accentColor, logoImg, businessName);

  // Subtle frame around QR
  const qrX = (width - qrSize) / 2;
  const qrY = 162;
  ctx.fillStyle = "#f8faf8";
  ctx.strokeStyle = "#d1e3d8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 18);
  ctx.fill();
  ctx.stroke();

  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  // Footer caption & unique particular business URL
  ctx.fillStyle = accentColor;
  ctx.font = "700 17px system-ui, -apple-system, sans-serif";
  ctx.fillText("Scan QR code to open this business", width / 2, 578);

  ctx.fillStyle = "#ecfdf5";
  ctx.strokeStyle = "#a7f3d0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(36, 602, width - 72, 52, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = "600 14px system-ui, -apple-system, sans-serif";
  const urlLines = wrapCanvasText(ctx, url, width - 104, 1);
  ctx.fillText(urlLines[0] || url, width / 2, 633);

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png")
  );
  return { inlineDataUrl, dataUrl, blob };
}

export default function BusinessDetailClient({ business }: BusinessDetailClientProps) {
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [inlineQrUrl, setInlineQrUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrBlob, setQrBlob] = useState<Blob | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedQr, setCopiedQr] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const [galleryLightboxIdx, setGalleryLightboxIdx] = useState<number | null>(null);

  const locationLabel = `${business.location?.area || "Shivamogga"}, ${business.location?.city || "Karnataka"}`;
  const businessImageForQr = business.media?.logo || business.media?.coverImage || "";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const canonicalUrl = business?.slug
      ? `${window.location.origin}/business/${business.slug}`
      : window.location.href;
    setShareUrl(canonicalUrl);

    let cancelled = false;
    generateBusinessQrCard(
      canonicalUrl,
      business?.name || "Business",
      locationLabel,
      businessImageForQr,
      business?._id || business?.slug
    )
      .then(({ inlineDataUrl, dataUrl, blob }) => {
        if (!cancelled) {
          setInlineQrUrl(inlineDataUrl);
          setQrDataUrl(dataUrl);
          setQrBlob(blob);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [business?._id, business?.slug, business?.name, locationLabel, businessImageForQr]);

  useEffect(() => {
    if (!showShareModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowShareModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showShareModal]);

  useEffect(() => {
    if (galleryLightboxIdx === null) return;
    const galleryLen = Array.isArray(business.media?.gallery) ? business.media.gallery.length : 0;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGalleryLightboxIdx(null);
      if (galleryLen > 1 && e.key === "ArrowLeft") {
        setGalleryLightboxIdx((prev) => (prev === null ? 0 : (prev - 1 + galleryLen) % galleryLen));
      }
      if (galleryLen > 1 && e.key === "ArrowRight") {
        setGalleryLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % galleryLen));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryLightboxIdx, business.media?.gallery]);

  const handleTrackAction = (action: "call" | "whatsapp" | "website" | "directions") => {
    if (!business?._id) return;
    businessAPI.trackInteraction(business._id, action).catch(() => {});
  };

  const getShareText = () =>
    `Check out ${business.name} in ${locationLabel} on Vishwaas:\n${shareUrl}`;

  const handleCopyLink = async () => {
    if (!shareUrl || typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopyQrImage = async () => {
    if (!qrBlob || typeof navigator === "undefined" || !navigator.clipboard || typeof ClipboardItem === "undefined") {
      handleDownloadQr();
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": qrBlob })]);
      setCopiedQr(true);
      setShareFeedback("QR image copied! Paste it into any chat along with the link.");
      setTimeout(() => {
        setCopiedQr(false);
        setShareFeedback("");
      }, 3000);
    } catch {
      handleDownloadQr();
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${business?.slug || "business"}-vishwaas-qr.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleNativeShareWithQr = async () => {
    const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "");
    const shareText = `Check out ${business.name} in ${locationLabel} on Vishwaas:\n${url}`;
    const qrFile = qrBlob
      ? new File([qrBlob], `${business?.slug || "business"}-qr.png`, { type: "image/png" })
      : null;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        if (qrFile && navigator.canShare && navigator.canShare({ files: [qrFile] })) {
          await navigator.share({
            title: business.name,
            text: shareText,
            url,
            files: [qrFile],
          });
          return;
        }
        await navigator.share({
          title: business.name,
          text: shareText,
          url,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }

    // Desktop browser fallback: copy link & download QR image
    await handleCopyLink();
    handleDownloadQr();
    setShareFeedback("Link copied & QR code downloaded!");
    setTimeout(() => setShareFeedback(""), 3000);
  };

  const handleShare = () => {
    setShareFeedback("");
    setShowShareModal(true);
  };

  const cleanPhone = (business.contact?.whatsapp || business.contact?.phone || "919448100001").replace(/\D/g, "");

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh", paddingBottom: "5rem" }}>
      {/* ── Breadcrumb Bar ── */}
      <nav aria-label="Breadcrumb" style={{ background: "#ffffff", borderBottom: "1px solid var(--border)", padding: "0.85rem 0" }}>
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
            <Link href="/" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/?city=${encodeURIComponent(business.location?.city || "Shivamogga")}&category=${business.categorySlug || "all"}#businesses`}
              style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "none" }}
            >
              {business.categoryName || "Directory"}
            </Link>
            <span>/</span>
            <span style={{ color: "var(--text)", fontWeight: 700 }}>{business.name}</span>
          </div>
        </div>
      </nav>

      {/* ── Header Banner & Profile Card ── */}
      <div className="container" style={{ marginTop: "1.5rem" }}>
        {/* Cover Photo */}
        <div
          style={{
            height: "280px",
            width: "100%",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            position: "relative",
            background: "var(--primary-darker)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <img
            src={business.media?.coverImage || "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"}
            alt={`${business.name} storefront in ${business.location?.area || "Shivamogga"}`}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        {/* Profile Card Summary */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-md)",
            padding: "clamp(1.2rem, 3vw, 1.75rem)",
            marginTop: "-50px",
            position: "relative",
            zIndex: 10,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1.25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flex: "1 1 260px", minWidth: 0 }}>
            <div
              style={{
                width: "88px",
                height: "88px",
                borderRadius: "14px",
                overflow: "hidden",
                border: "3px solid #ffffff",
                boxShadow: "0 4px 12px rgba(4,67,36,0.15)",
                flexShrink: 0,
                background: "var(--surface-alt)",
              }}
            >
              <img
                src={business.media?.logo || "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80"}
                alt={`${business.name} logo`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--primary-accent-hover)",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  {business.categoryName}
                </span>
                {business.isVerified && (
                  <span className="badge-verified">
                    <ShieldCheck size={13} /> VERIFIED LOCAL MERCHANT
                  </span>
                )}
              </div>

              {/* Primary SEO Heading */}
              <h1 style={{ fontSize: "clamp(1.35rem, 3.5vw, 2rem)", fontWeight: 800, color: "var(--primary)", marginTop: "0.25rem", lineHeight: 1.25, wordBreak: "break-word" }}>
                {business.name}
              </h1>

              <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", marginTop: "0.4rem", fontSize: "0.85rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <MapPin size={15} color="#044324" />
                  <span style={{ fontWeight: 600 }}>
                    {business.location?.area || "Shivamogga"}, {business.location?.city || "Karnataka"}
                  </span>
                </div>
                {business.location?.pincode && (
                  <>
                    <span>•</span>
                    <span>PIN: {business.location.pincode}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons & Inline Unique Image QR */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center", justifyContent: "flex-end", flex: "1 1 420px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", maxWidth: "360px" }}>
              <a
                href={`tel:${business.contact?.phone || "+919448100001"}`}
                onClick={() => handleTrackAction("call")}
                className="btn-forest"
                style={{ padding: "0.65rem 1.25rem", fontSize: "0.9rem" }}
              >
                <Phone size={16} /> Call Now
              </a>

              <a
                href={`https://wa.me/${cleanPhone}?text=Hello%20${encodeURIComponent(business.name)}%2C%20I%20found%20your%20business%20listing%20on%20Vishwaas`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleTrackAction("whatsapp")}
                className="btn-whatsapp"
                style={{ padding: "0.65rem 1.25rem", fontSize: "0.9rem" }}
              >
                <WhatsAppIcon size={16} /> WhatsApp
              </a>

              {business.location?.googleMapUrl && (
                <a
                  href={business.location.googleMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleTrackAction("directions")}
                  className="btn-secondary"
                  style={{ padding: "0.65rem 1rem", fontSize: "0.85rem" }}
                >
                  <MapPin size={15} color="#044324" /> Directions
                </a>
              )}

              {business.contact?.website && (
                <a
                  href={business.contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleTrackAction("website")}
                  className="btn-secondary"
                  style={{ padding: "0.65rem 1rem", fontSize: "0.85rem" }}
                >
                  <Globe size={15} /> Website
                </a>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="btn-secondary"
                style={{ padding: "0.65rem 0.85rem", fontSize: "0.85rem" }}
                title="Share link & QR code"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>

              {business.contact?.facebook?.trim() && (
                <a
                  href={business.contact.facebook.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  style={{ padding: "0.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", color: "#000000" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#000000" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
              )}

              {business.contact?.instagram?.trim() && (
                <a
                  href={business.contact.instagram.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  style={{ padding: "0.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", color: "#000000" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              )}

              {business.contact?.youtube?.trim() && (
                <a
                  href={business.contact.youtube.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  title="YouTube"
                  style={{ padding: "0.25rem", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", color: "#000000" }}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="#000000" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
            </div>

            {/* Inline Business QR & Direct Download */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.7rem",
                padding: "0.55rem 0.7rem",
                background: "#f8faf8",
                border: "1px solid #c3d7cb",
                borderRadius: "12px",
                marginLeft: "auto",
              }}
            >
              <button
                type="button"
                onClick={handleShare}
                title={`Click to view or share QR for ${business.name}`}
                style={{
                  width: "76px",
                  height: "76px",
                  padding: "3px",
                  background: "#ffffff",
                  border: "1px solid #d1e3d8",
                  borderRadius: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                {inlineQrUrl ? (
                  <img
                    src={inlineQrUrl}
                    alt={`Unique QR code for ${business.name}`}
                    style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                  />
                ) : (
                  <QrCode size={30} color="#044324" />
                )}
              </button>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", minWidth: "108px" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#044324", lineHeight: 1.2 }}>
                  Business QR
                </div>
                <div style={{ fontSize: "0.65rem", color: "#64748b", lineHeight: 1.25 }}>
                  Scan to open link
                </div>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  disabled={!qrDataUrl}
                  className="btn-secondary"
                  style={{
                    padding: "0.32rem 0.6rem",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    justifyContent: "center",
                    opacity: qrDataUrl ? 1 : 0.6,
                  }}
                >
                  <Download size={12} />
                  <span>Download QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Layout: Details & Sidebar (Responsive Grid) ── */}
        <div
          className="business-detail-grid"
          style={{
            marginTop: "1.75rem",
          }}
        >
          {/* Left Column: Details */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* About Box */}
            <section style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.75rem" }}>
                About {business.name}
              </h2>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: "0.94rem" }}>
                {business.description ||
                  business.tagline ||
                  `${business.name} is a verified business provider located in ${business.location?.area || "Shivamogga"}, Karnataka. Providing verified local services with direct phone and WhatsApp connectivity.`}
              </p>

              {/* Services Offered & Amenities Side by Side */}
              {((business.services && business.services.length > 0) ||
                (business.amenities && business.amenities.length > 0)) && (
                <div
                  style={{
                    marginTop: "1.35rem",
                    paddingTop: "1.15rem",
                    borderTop: "1px solid #f1f5f9",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: "1.25rem",
                    alignItems: "start",
                  }}
                >
                  {business.services && business.services.length > 0 && (
                    <div>
                      <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.65rem" }}>
                        Services Offered
                      </h3>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                        {business.services.map((service: string, index: number) => (
                          <span
                            key={index}
                            style={{
                              background: "var(--primary-accent-light)",
                              border: "1px solid var(--primary-accent-subtle)",
                              color: "var(--primary)",
                              padding: "0.36rem 0.78rem",
                              borderRadius: "var(--radius-full)",
                              fontSize: "0.8rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.32rem",
                            }}
                          >
                            <CheckCircle2 size={13} color="#047857" /> {service}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {business.amenities && business.amenities.length > 0 && (
                    <div>
                      <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.65rem" }}>
                        Amenities &amp; Facilities
                      </h3>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                        {business.amenities.map((item: string, index: number) => (
                          <span
                            key={index}
                            style={{
                              background: "#ecfdf5",
                              color: "#047857",
                              border: "1px solid #a7f3d0",
                              padding: "0.34rem 0.72rem",
                              borderRadius: "var(--radius-full)",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Photo Gallery */}
            {business.media?.gallery && business.media.gallery.length > 0 && (
              <section style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.5rem 1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", gap: "0.75rem" }}>
                  <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                    Photos &amp; Facilities
                  </h2>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#047857", background: "#ecfdf5", border: "1px solid #a7f3d0", padding: "0.2rem 0.6rem", borderRadius: "999px" }}>
                    {business.media.gallery.length} {business.media.gallery.length === 1 ? "Photo" : "Photos"}
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "0.9rem" }}>
                  {business.media.gallery.map((imgUrl: string, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGalleryLightboxIdx(idx)}
                      aria-label={`View photo ${idx + 1} of ${business.media.gallery.length}`}
                      style={{
                        padding: 0,
                        border: "1px solid #e2ece5",
                        borderRadius: "10px",
                        overflow: "hidden",
                        background: "var(--surface-alt)",
                        height: "170px",
                        cursor: "zoom-in",
                        position: "relative",
                        display: "block",
                        width: "100%",
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`${business.name} premises photo ${idx + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

          </div>

          {/* Working Hours & Address Side by Side */}
          <aside
            style={{
              gridColumn: "1 / -1",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.25rem",
              alignItems: "stretch",
            }}
          >
            {/* Working Hours Card */}
            <div style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.85rem" }}>
                <Clock size={16} color="#044324" />
                <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--primary)" }}>Working Hours</h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.82rem" }}>
                {business.workingHours && business.workingHours.length > 0 ? (
                  business.workingHours.map((wh: any, i: number) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "var(--text-secondary)",
                        paddingBottom: "0.3rem",
                        borderBottom: "1px solid var(--surface-alt)",
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{wh.day}</span>
                      <span style={{ color: wh.isClosed ? "#dc2626" : "#047857", fontWeight: 700 }}>
                        {wh.isClosed ? "Closed" : `${wh.openTime} - ${wh.closeTime}`}
                      </span>
                    </div>
                  ))
                ) : (
                  <div style={{ color: "#047857", fontWeight: 700 }}>Open All Days: 09:00 AM – 08:30 PM</div>
                )}
              </div>
            </div>

            {/* Address & Google Maps */}
            <div style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.75rem" }}>
                <MapPin size={16} color="#044324" />
                <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--primary)" }}>Address &amp; Directions</h3>
              </div>
              <address style={{ fontStyle: "normal", color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.55, marginBottom: "1rem" }}>
                {business.location?.address}, {business.location?.area || "Shivamogga"}, {business.location?.city || "Shivamogga"}, Karnataka — {business.location?.pincode || "577201"}
              </address>
              {business.location?.googleMapUrl && (
                <a
                  href={business.location.googleMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleTrackAction("directions")}
                  className="btn-secondary"
                  style={{ width: "100%", textAlign: "center", fontSize: "0.82rem" }}
                >
                  Open in Google Maps <ExternalLink size={13} />
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* ── Share Business & QR Modal ── */}
      {showShareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Share ${business.name}`}
          onClick={() => setShowShareModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.58)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "430px",
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #d1e3d8",
              boxShadow: "0 20px 50px rgba(4, 67, 36, 0.25)",
              overflow: "hidden",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                padding: "1rem 1.25rem",
                background: "#044324",
                color: "#ffffff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                <QrCode size={18} color="#a7f3d0" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Share {business.name}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#d1fae5" }}>
                    QR Code &amp; Direct Business Link
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label="Close share dialog"
                style={{
                  background: "rgba(255,255,255,0.14)",
                  border: "none",
                  borderRadius: "8px",
                  color: "#ffffff",
                  width: "32px",
                  height: "32px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              {/* QR Card Preview */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  background: "#f8faf8",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "0.85rem",
                }}
              >
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${business.name}`}
                    style={{
                      width: "215px",
                      height: "auto",
                      borderRadius: "10px",
                      boxShadow: "0 4px 14px rgba(4, 67, 36, 0.12)",
                    }}
                  />
                ) : (
                  <div style={{ padding: "2.5rem 1rem", fontSize: "0.82rem", color: "#64748b" }}>
                    Generating QR code...
                  </div>
                )}
              </div>

              {/* Particular Business Link */}
              <div>
                <label style={{ display: "block", fontSize: "0.74rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                  Business Link
                </label>
                <div style={{ display: "flex", gap: "0.45rem" }}>
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: "0.52rem 0.7rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      fontSize: "0.78rem",
                      color: "#0f172a",
                      background: "#f8fafc",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="btn-secondary"
                    style={{ padding: "0.52rem 0.85rem", fontSize: "0.78rem", flexShrink: 0 }}
                  >
                    {copiedLink ? <Check size={14} color="#059669" /> : <Copy size={14} />}
                    <span>{copiedLink ? "Copied" : "Copy Link"}</span>
                  </button>
                </div>
              </div>

              {shareFeedback && (
                <div
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "#047857",
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    borderRadius: "8px",
                    padding: "0.5rem 0.75rem",
                    textAlign: "center",
                  }}
                >
                  {shareFeedback}
                </div>
              )}

              {/* Primary Share Action: Share QR + Link */}
              <button
                type="button"
                onClick={handleNativeShareWithQr}
                className="btn-forest"
                style={{ width: "100%", justifyContent: "center", padding: "0.72rem 1rem", fontSize: "0.9rem" }}
              >
                <Share2 size={16} />
                <span>Share QR &amp; Business Link</span>
              </button>

              {/* Secondary Quick Actions */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(getShareText())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                  style={{ justifyContent: "center", padding: "0.55rem 0.5rem", fontSize: "0.78rem" }}
                >
                  <WhatsAppIcon size={15} />
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyQrImage}
                  className="btn-secondary"
                  style={{ justifyContent: "center", padding: "0.55rem 0.5rem", fontSize: "0.78rem" }}
                >
                  {copiedQr ? <Check size={14} color="#059669" /> : <Copy size={14} />}
                  <span>{copiedQr ? "QR Copied" : "Copy QR"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="btn-secondary"
                  style={{ justifyContent: "center", padding: "0.55rem 0.5rem", fontSize: "0.78rem" }}
                >
                  <Download size={14} />
                  <span>Save QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Gallery Lightbox Modal ── */}
      {galleryLightboxIdx !== null && Array.isArray(business.media?.gallery) && business.media.gallery[galleryLightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery viewer"
          className="gallery-lightbox-backdrop"
          onClick={() => setGalleryLightboxIdx(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(15, 23, 42, 0.55)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.25rem",
            gap: "0.85rem",
          }}
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "960px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#ffffff",
            }}
          >
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#d1fae5" }}>
              Photo {galleryLightboxIdx + 1} of {business.media.gallery.length}
            </span>
            <button
              type="button"
              onClick={() => setGalleryLightboxIdx(null)}
              aria-label="Close photo viewer"
              style={{
                background: "rgba(255,255,255,0.14)",
                border: "none",
                borderRadius: "8px",
                color: "#ffffff",
                width: "36px",
                height: "36px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Main Image + Prev/Next */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "960px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {business.media.gallery.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setGalleryLightboxIdx((prev) =>
                    prev === null ? 0 : (prev - 1 + business.media.gallery.length) % business.media.gallery.length
                  )
                }
                style={{
                  position: "absolute",
                  left: "8px",
                  zIndex: 2,
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  border: "none",
                  background: "rgba(4, 67, 36, 0.85)",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <img
              key={galleryLightboxIdx}
              className="gallery-lightbox-image"
              src={business.media.gallery[galleryLightboxIdx]}
              alt={`${business.name} photo ${galleryLightboxIdx + 1}`}
              style={{
                maxWidth: "100%",
                maxHeight: "74vh",
                borderRadius: "10px",
                objectFit: "contain",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
              }}
            />

            {business.media.gallery.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setGalleryLightboxIdx((prev) =>
                    prev === null ? 0 : (prev + 1) % business.media.gallery.length
                  )
                }
                style={{
                  position: "absolute",
                  right: "8px",
                  zIndex: 2,
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  border: "none",
                  background: "rgba(4, 67, 36, 0.85)",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          {/* Thumbnail Strip */}
          {business.media.gallery.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center" }}
            >
              {business.media.gallery.map((thumbUrl: string, thumbIdx: number) => (
                <button
                  key={thumbIdx}
                  type="button"
                  onClick={() => setGalleryLightboxIdx(thumbIdx)}
                  style={{
                    width: "56px",
                    height: "42px",
                    padding: 0,
                    borderRadius: "6px",
                    overflow: "hidden",
                    border: thumbIdx === galleryLightboxIdx ? "2px solid #84cc16" : "2px solid transparent",
                    opacity: thumbIdx === galleryLightboxIdx ? 1 : 0.65,
                    cursor: "pointer",
                  }}
                >
                  <img src={thumbUrl} alt={`Thumbnail ${thumbIdx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
