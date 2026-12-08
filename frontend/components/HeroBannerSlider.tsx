"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroBannerItem {
  _id?: string;
  title?: string;
  subtitle?: string;
  badgeText?: string;
  image: string;
  accentColor?: string;
  linkUrl?: string;
  order?: number;
  isActive?: boolean;
}

const DEFAULT_FALLBACK_BANNERS: HeroBannerItem[] = [
  {
    _id: "default-1",
    title: "Find Trusted Local Services",
    subtitle: "Direct 1-tap phone & WhatsApp access across Karnataka",
    badgeText: "Vishwaas Verified",
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
    accentColor: "#044324",
    linkUrl: "/services?category=health-medical",
  },
  {
    _id: "default-2",
    title: "B2B & Wholesale",
    subtitle: "Quick Quotes",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    accentColor: "#065f46",
    linkUrl: "/services?category=construction-building",
  },
  {
    _id: "default-3",
    title: "Repairs & Services",
    subtitle: "Get Nearest Vendor",
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80",
    accentColor: "#047857",
    linkUrl: "/services?category=services-repairs",
  },
  {
    _id: "default-4",
    title: "Real Estate",
    subtitle: "Finest Agents",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80",
    accentColor: "#14532d",
    linkUrl: "/services?category=construction-building",
  },
  {
    _id: "default-5",
    title: "Doctors",
    subtitle: "24x7 Care",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
    accentColor: "#15803d",
    linkUrl: "/services?category=health-medical",
  },
];

interface HeroBannerSliderProps {
  banners: HeroBannerItem[];
  loading?: boolean;
}

export default function HeroBannerSlider({ banners, loading = false }: HeroBannerSliderProps) {
  const router = useRouter();
  const items = banners.length > 0 ? banners : loading ? DEFAULT_FALLBACK_BANNERS : [];

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeIdx >= items.length && items.length > 0) {
      setActiveIdx(0);
      setDirection(1);
    }
  }, [items.length, activeIdx]);

  // Ping-pong automatic slide transition (left -> right -> left)
  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setTimeout(() => {
      if (direction === 1) {
        if (activeIdx >= items.length - 1) {
          setDirection(-1);
          setActiveIdx(Math.max(0, activeIdx - 1));
        } else {
          setActiveIdx(activeIdx + 1);
        }
      } else {
        if (activeIdx <= 0) {
          setDirection(1);
          setActiveIdx(Math.min(items.length - 1, activeIdx + 1));
        } else {
          setActiveIdx(activeIdx - 1);
        }
      }
    }, 4200);
    return () => clearTimeout(timer);
  }, [activeIdx, direction, items.length]);

  if (items.length === 0) {
    return null;
  }

  const navigateToBannerTarget = (linkUrl?: string) => {
    const target = (linkUrl || "").trim();
    if (!target) {
      document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (target.startsWith("http://") || target.startsWith("https://")) {
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(target);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIdx <= 0) {
      setDirection(1);
      setActiveIdx(Math.min(items.length - 1, 1));
    } else {
      setDirection(-1);
      setActiveIdx(activeIdx - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeIdx >= items.length - 1) {
      setDirection(-1);
      setActiveIdx(Math.max(0, items.length - 2));
    } else {
      setDirection(1);
      setActiveIdx(activeIdx + 1);
    }
  };

  const fixedBadgeText = "Vishwaas Verified";

  return (
    <div className="hero-banner-slider-wrap">
      <div className="hero-banner-stage">
        {items.map((banner, idx) => {
          const isActive = idx === activeIdx;
          const accent = banner.accentColor || "#044324";
          const isNoTint = accent === "none";
          const hasTitle = Boolean(banner.title?.trim());
          const hasSubtitle = Boolean(banner.subtitle?.trim());
          const hasText = hasTitle || hasSubtitle;

          return (
            <div
              key={banner._id || idx}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${items.length}${hasTitle ? `: ${banner.title}` : ""}`}
              className={`hero-banner-slide ${
                items.length === 1 ? "is-single" : isActive ? "is-active" : "is-inactive"
              }${idx > 0 && !isActive && idx - 1 !== activeIdx ? " has-overlap" : ""}`}
              onClick={
                isActive
                  ? banner.linkUrl?.trim()
                    ? () => navigateToBannerTarget(banner.linkUrl)
                    : undefined
                  : () => setActiveIdx(idx)
              }
              style={{
                zIndex: isActive ? 20 : idx + 1,
                position: "relative",
                overflow: "hidden",
                cursor: isActive ? (banner.linkUrl?.trim() ? "pointer" : "default") : "pointer",
                background: isNoTint ? "#0f172a" : accent,
                boxShadow: isActive
                  ? "0 12px 28px rgba(4, 67, 36, 0.16)"
                  : "-10px 0 18px rgba(0, 0, 0, 0.45), -3px 0 8px rgba(0, 0, 0, 0.28), inset 1.5px 0 0 rgba(255, 255, 255, 0.35)",
              }}
            >
              <img
                src={banner.image}
                alt={banner.title || `Hero banner ${idx + 1}`}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />

              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: isNoTint
                    ? hasText
                      ? isActive
                        ? "linear-gradient(95deg, rgba(15, 23, 42, 0.52) 0%, rgba(15, 23, 42, 0.18) 55%, transparent 100%)"
                        : "linear-gradient(180deg, rgba(15, 23, 42, 0.5) 0%, rgba(15, 23, 42, 0.16) 52%, transparent 100%)"
                      : "none"
                    : hasText
                    ? isActive
                      ? `linear-gradient(95deg, ${accent}eb 0%, ${accent}b8 44%, rgba(2, 44, 23, 0.16) 100%)`
                      : `linear-gradient(180deg, ${accent}f0 0%, ${accent}b8 48%, rgba(2, 44, 23, 0.28) 100%)`
                    : `linear-gradient(180deg, rgba(2, 44, 23, 0.04) 0%, ${accent}50 100%)`,
                }}
              />

              {isActive ? (
                <>
                  <div
                    className="hero-main-text-box"
                    style={!hasText ? { justifyContent: "flex-start" } : undefined}
                  >
                    <span className="hero-main-badge">{fixedBadgeText}</span>
                    {hasTitle && <h2 className="hero-main-title">{banner.title}</h2>}
                    {hasSubtitle && <p className="hero-main-subtitle">{banner.subtitle}</p>}
                  </div>

                  {mounted && items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous banner"
                        className="hero-slider-arrow left"
                        suppressHydrationWarning
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next banner"
                        className="hero-slider-arrow right"
                        suppressHydrationWarning
                      >
                        <ChevronRight size={15} />
                      </button>

                      <div className="hero-slider-dots" onClick={(e) => e.stopPropagation()}>
                        {items.map((dotBanner, dotIdx) => (
                          <button
                            key={dotBanner._id || dotIdx}
                            type="button"
                            aria-label={`Show banner ${dotIdx + 1}`}
                            onClick={() => setActiveIdx(dotIdx)}
                            suppressHydrationWarning
                            style={{
                              width: dotIdx === activeIdx ? "16px" : "6px",
                              height: "6px",
                              borderRadius: "999px",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              background: dotIdx === activeIdx ? "#a3e635" : "rgba(255, 255, 255, 0.55)",
                              transition: "all 0.25s ease",
                            }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                hasText && (
                  <div className="hero-overlap-text">
                    {hasTitle && <div className="hero-overlap-title">{banner.title}</div>}
                    {hasSubtitle && <div className="hero-overlap-subtitle">{banner.subtitle}</div>}
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
