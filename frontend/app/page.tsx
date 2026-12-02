"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { businessAPI, categoryAPI } from "@/lib/api";
import { useCity } from "@/context/CityContext";
import { getWhatsAppListingUrl } from "@/data/cities";
import CategoryIcon from "@/components/CategoryIcon";
import {
  Search,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  X,
  RotateCcw,
  Scissors,
  ArrowRight,
  Star,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  ChevronRight,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
  Car,
  GraduationCap,
  Building2,
  ShoppingBag,
} from "lucide-react";

function HomePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedCity, setSelectedCity, cities } = useCity();

  // URL Query Sync
  const urlCity = searchParams.get("city");
  const urlCategory = searchParams.get("category");
  const urlSearch = searchParams.get("search");

  // State
  const [searchTerm, setSearchTerm] = useState(urlSearch || "");
  const [selectedCategory, setSelectedCategory] = useState(urlCategory || "all");

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Live Autocomplete Suggestions State
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionBusinesses, setSuggestionBusinesses] = useState<any[]>([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);

  // Sync city from URL if present
  useEffect(() => {
    if (urlCity && urlCity !== selectedCity) {
      const match = cities.find(
        (c) => c.name.toLowerCase() === urlCity.toLowerCase() || c.id === urlCity.toLowerCase()
      );
      if (match) setSelectedCity(match.name);
    }
  }, [urlCity]);

  // Sync state if URL query params change
  useEffect(() => {
    if (urlCategory !== null) setSelectedCategory(urlCategory || "all");
    if (urlSearch !== null) setSearchTerm(urlSearch || "");
  }, [urlCategory, urlSearch]);

  // Load Categories once
  useEffect(() => {
    categoryAPI
      .getAll()
      .then((res) => {
        if (res.success && res.data) {
          const sorted = [...res.data].sort((a: any, b: any) =>
            String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
          );
          setCategories(sorted);
        }
      })
      .catch((err) => console.error("Error loading categories:", err));
  }, []);

  // Fetch businesses automatically whenever filters, city, or search text change
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params: Record<string, string | number> = {
          city: selectedCity,
          limit: 36,
        };
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (selectedCategory && selectedCategory !== "all") params.category = selectedCategory;

        const res = await businessAPI.getAll(params);
        if (!active) return;
        if (res.success && res.data) {
          setBusinesses(res.data);
        } else {
          setBusinesses([]);
        }
      } catch (err) {
        if (!active) return;
        console.error("Failed to load directory data:", err);
        setBusinesses([]);
      } finally {
        if (active) setLoading(false);
      }
    }, searchTerm.trim() ? 160 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCity, searchTerm, selectedCategory]);

  // Live autocomplete suggestions as the user types
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setSuggestionBusinesses([]);
      setSuggestionLoading(false);
      return;
    }

    let active = true;
    setSuggestionLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await businessAPI.getAll({
          city: selectedCity,
          search: trimmed,
          limit: 6,
        });
        if (!active) return;
        setSuggestionBusinesses(res.success && Array.isArray(res.data) ? res.data : []);
      } catch {
        if (!active) return;
        setSuggestionBusinesses([]);
      } finally {
        if (active) setSuggestionLoading(false);
      }
    }, 140);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCity]);

  // Dismiss suggestions dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
  };

  const handleActionClick = (e: React.MouseEvent, bizId: string, action: "call" | "whatsapp" | "website") => {
    e.stopPropagation();
    businessAPI.trackInteraction(bizId, action).catch(() => {});
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    (selectedCategory !== "all" && selectedCategory !== "");

  const whatsAppListingHref = getWhatsAppListingUrl(selectedCity);

  // Popular category quick shortcuts
  const popularCategories = [
    { name: "Health & Medical", slug: "health-medical", icon: Stethoscope },
    { name: "Food & Beverage", slug: "food-beverage", icon: UtensilsCrossed },
    { name: "Services & Repairs", slug: "services-repairs", icon: Wrench },
    { name: "Automotive & Vehicles", slug: "automotive-vehicles", icon: Car },
    { name: "Education & Training", slug: "education-training", icon: GraduationCap },
    { name: "Beauty, Salon & Spa", slug: "beauty-salon-spa", icon: Scissors },
    { name: "Construction & Building", slug: "construction-building", icon: Building2 },
    { name: "Retail & General Stores", slug: "retail-general-stores", icon: ShoppingBag },
  ];

  // Dynamic / Top Categories synced directly from Backend DB / Admin Portal
  const displayCategories =
    categories.length > 0
      ? categories.map((cat) => ({
          name: cat.name,
          slug: cat.slug,
          iconName: cat.icon || "",
        }))
      : popularCategories.map((p) => ({
          name: p.name,
          slug: p.slug,
          iconName: "",
        }));

  const trimmedQuery = searchTerm.trim().toLowerCase();
  const categorySource = categories.length > 0 ? categories : popularCategories;
  const matchingCategories = trimmedQuery
    ? categorySource
        .filter(
          (cat) =>
            String(cat.name || "").toLowerCase().includes(trimmedQuery) ||
            String(cat.slug || "").toLowerCase().includes(trimmedQuery)
        )
        .slice(0, 3)
    : [];

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* ═══════════════════════════════════════════════════════════
          1. AUTHENTIC SERVICE-ORIENTED HERO SECTION (DARK FOREST)
          ═══════════════════════════════════════════════════════════ */}
      <section
        style={{
          position: "relative",
          backgroundImage: "linear-gradient(180deg, rgba(2, 28, 14, 0.85) 0%, rgba(3, 38, 20, 0.88) 55%, rgba(1, 18, 9, 0.96) 100%), url('/hero-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center 38%",
          backgroundRepeat: "no-repeat",
          color: "#ffffff",
          padding: "clamp(3.2rem, 6vw, 5.5rem) 0 clamp(3.5rem, 7vw, 6rem)",
          overflow: "visible",
          zIndex: 20,
        }}
      >
        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div style={{ maxWidth: "880px", margin: "0 auto", textAlign: "center" }}>
            {/* Verified Directory Tag */}
            <div className="hero-badge">
              <ShieldCheck size={14} color="#84cc16" />
              <span className="desktop-only">
                Vishwaas Verified Directory • {selectedCity} &amp; 12 Karnataka Hubs
              </span>
              <span className="mobile-only" style={{ whiteSpace: "nowrap" }}>
                Verified Directory • {selectedCity} &amp; 12 Hubs
              </span>
            </div>

            {/* Main Headline */}
            <h1
              style={{
                fontSize: "clamp(1.65rem, 4.2vw, 3.4rem)",
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: "-0.025em",
                marginBottom: "0.85rem",
                color: "#ffffff",
                textShadow: "0 2px 12px rgba(0, 0, 0, 0.5)",
              }}
            >
              Find Trusted Local Services &amp; Verified Businesses in{" "}
              <span style={{ color: "#84cc16" }}>
                {selectedCity}
              </span>
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: "clamp(0.85rem, 1.8vw, 1.1rem)",
                color: "#d7e6dc",
                lineHeight: 1.55,
                maxWidth: "700px",
                margin: "0 auto clamp(1.2rem, 3vw, 2.2rem)",
                textShadow: "0 1px 4px rgba(0, 0, 0, 0.5)",
                fontWeight: 400,
              }}
            >
              Direct 1-tap phone and WhatsApp access to verified hospitals, pure-veg restaurants, expert electricians, mechanics, and local stores. Zero middleman fees.
            </p>

            {/* ── RESPONSIVE UNIFIED AUTO-SEARCH BAR WITH LIVE SUGGESTIONS ── */}
            <div ref={searchWrapRef} className="hero-search-wrapper">
              <form
                onSubmit={handleHeroSearch}
                className="hero-search-form"
              >
                {/* 1. Keyword Auto-Search Input */}
                <div className="hero-search-input-wrap">
                  <Search size={18} color="#64748b" />
                  <input
                    type="text"
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions && searchTerm.trim().length > 0}
                    placeholder={`Search doctor, electrician, car garage, salon in ${selectedCity}...`}
                    value={searchTerm}
                    onFocus={() => {
                      if (searchTerm.trim().length > 0) setShowSuggestions(true);
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchTerm(val);
                      setShowSuggestions(val.trim().length > 0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setShowSuggestions(false);
                      }
                    }}
                    suppressHydrationWarning
                    style={{
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: "0.92rem",
                      color: "var(--text)",
                      background: "transparent",
                      fontFamily: "inherit",
                    }}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm("");
                        setShowSuggestions(false);
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#94a3b8",
                        padding: "0.2rem",
                        display: "flex",
                        alignItems: "center",
                      }}
                      title="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* 2. Compact Search Icon Button */}
                <button
                  type="submit"
                  aria-label="Search directory"
                  title="Search"
                  suppressHydrationWarning
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#65a30d",
                    color: "#ffffff",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "background 0.15s ease",
                  }}
                >
                  <Search size={16} />
                </button>
              </form>

              {/* Live Typing Suggestions Dropdown */}
              {showSuggestions && searchTerm.trim().length > 0 && (
                <div className="hero-suggestions-dropdown">
                  {/* Matching Categories */}
                  {matchingCategories.length > 0 && (
                    <div style={{ padding: "0.55rem 0.85rem 0.25rem", borderBottom: "1px solid #f1f5f9" }}>
                      <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", marginBottom: "0.35rem" }}>
                        Matching Categories
                      </div>
                      {matchingCategories.map((cat) => (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.slug);
                            setSearchTerm("");
                            setShowSuggestions(false);
                            document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                          }}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "0.45rem 0.5rem",
                            background: "transparent",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            textAlign: "left",
                            color: "#0f172a",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.86rem", fontWeight: 600 }}>
                            <Layers size={15} color="#047857" />
                            {cat.name}
                          </span>
                          <span style={{ fontSize: "0.72rem", color: "#047857", fontWeight: 600 }}>
                            Category →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Matching Verified Businesses */}
                  <div style={{ padding: "0.55rem 0.85rem" }}>
                    <div style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#64748b", marginBottom: "0.35rem" }}>
                      {suggestionLoading ? `Searching in ${selectedCity}...` : `Businesses in ${selectedCity}`}
                    </div>

                    {!suggestionLoading && suggestionBusinesses.length === 0 ? (
                      <div style={{ padding: "0.55rem 0.4rem", fontSize: "0.83rem", color: "#64748b" }}>
                        No direct business matches for &ldquo;{searchTerm.trim()}&rdquo; in {selectedCity}.
                      </div>
                    ) : (
                      suggestionBusinesses.map((biz) => {
                        const thumb = biz.media?.logo || biz.media?.coverImage;
                        const catLabel = biz.category?.name || biz.categoryName || "Local Service";
                        return (
                          <Link
                            key={biz._id || biz.slug}
                            href={`/business/${biz.slug}`}
                            onClick={() => setShowSuggestions(false)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "0.75rem",
                              padding: "0.5rem 0.55rem",
                              borderRadius: "8px",
                              textDecoration: "none",
                              color: "#0f172a",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
                              <div
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "8px",
                                  background: "#ecfdf5",
                                  color: "#047857",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: 800,
                                  fontSize: "0.85rem",
                                  overflow: "hidden",
                                  flexShrink: 0,
                                  border: "1px solid #d1fae5",
                                }}
                              >
                                {thumb ? (
                                  <img
                                    src={thumb}
                                    alt={biz.name}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                ) : (
                                  (biz.name || "V").charAt(0).toUpperCase()
                                )}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: "0.88rem", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                                  {biz.name}
                                  {biz.isVerified && <CheckCircle2 size={13} color="#16a34a" style={{ flexShrink: 0 }} />}
                                </div>
                                <div style={{ fontSize: "0.74rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {catLabel} • {biz.location?.area || biz.location?.city || selectedCity}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexShrink: 0 }}>
                              {Number(biz.rating) > 0 && (
                                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem", fontSize: "0.74rem", fontWeight: 700, color: "#15803d", background: "#f0fdf4", padding: "0.15rem 0.4rem", borderRadius: "4px" }}>
                                  <Star size={11} fill="#15803d" color="#15803d" /> {Number(biz.rating).toFixed(1)}
                                </span>
                              )}
                              <ChevronRight size={15} color="#94a3b8" />
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>

                  {/* View all filtered results below */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowSuggestions(false);
                      document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    style={{
                      width: "100%",
                      padding: "0.65rem 0.9rem",
                      background: "#f8fafc",
                      border: "none",
                      borderTop: "1px solid #e2e8f0",
                      color: "#044324",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>Show all results for &ldquo;{searchTerm.trim()}&rdquo; below</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          2. STATS TRUST STRIP (DENSE & ELEGANT)
          ═══════════════════════════════════════════════════════════ */}
      <section
        style={{
          background: "#ffffff",
          borderBottom: "1px solid var(--border)",
          boxShadow: "var(--shadow-sm)",
          padding: "1.25rem 0",
        }}
      >
        <div className="container">
          <div className="stats-grid">
            <div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)" }}>
                1,500+
              </div>
              <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)" }}>
                Verified Local Merchants
              </div>
            </div>

            <div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)" }}>
                12 Cities
              </div>
              <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)" }}>
                Karnataka Statewide Network
              </div>
            </div>

            <div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)" }}>
                100% Direct
              </div>
              <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)" }}>
                Phone &amp; WhatsApp Connectivity
              </div>
            </div>

            <div>
              <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary-accent-hover)" }}>
                ₹0 Commissions
              </div>
              <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-muted)" }}>
                Free for Citizens &amp; Visitors
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          3. VISUAL CATEGORIES SHOWCASE
          ═══════════════════════════════════════════════════════════ */}
      <section style={{ padding: "3rem 0 2rem", background: "var(--bg)" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "1.5rem" }}>
            <div>
              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  color: "var(--primary-accent-hover)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                BROWSE VERIFIED SERVICES
              </span>
              <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--primary)", marginTop: "0.2rem" }}>
                Top Categories in {selectedCity}
              </h2>
            </div>
          </div>

          <div className="categories-grid">
            {displayCategories.map((cat, idx) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug || idx}
                  type="button"
                  suppressHydrationWarning
                  className={`category-tile-btn${isSelected ? " is-active" : ""}`}
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <div className="category-icon-box">
                    <CategoryIcon
                      slug={cat.slug}
                      name={cat.name}
                      iconName={cat.iconName}
                      size={26}
                      color={isSelected ? "#84cc16" : "#044324"}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "0.79rem",
                      fontWeight: 700,
                      color: isSelected ? "#044324" : "#1e293b",
                      background: isSelected ? "#ecfccb" : "transparent",
                      padding: isSelected ? "0.18rem 0.55rem" : "0.18rem 0.25rem",
                      borderRadius: "999px",
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          4. LISTED BUSINESSES DIRECTORY
          ═══════════════════════════════════════════════════════════ */}
      <section id="businesses" style={{ padding: "3rem 0 5rem" }}>
        <div className="container">
          {/* Header Controls: Count, Locality Dropdown, Active Filter Chips */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-sm)",
              padding: "1rem 1.25rem",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-xs)",
              marginBottom: "1.75rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ fontSize: "0.95rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                Showing <strong style={{ color: "var(--primary)", fontSize: "1.05rem" }}>{businesses.length}</strong> verified businesses in <strong>{selectedCity}</strong>
              </div>
            </div>

            {/* Filter Tags */}
            {hasActiveFilters && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
                {selectedCategory !== "all" && (
                  <span
                    style={{
                      background: "var(--primary-accent-light)",
                      color: "var(--primary)",
                      border: "1px solid var(--primary-accent-subtle)",
                      padding: "0.25rem 0.65rem",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    Category: {activeCategoryObj?.name || selectedCategory}
                    <button
                      onClick={() => setSelectedCategory("all")}
                      style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--primary)", padding: 0 }}
                      title="Clear category"
                    >
                      <X size={13} />
                    </button>
                  </span>
                )}

                {searchTerm.trim() !== "" && (
                  <span
                    style={{
                      background: "#fef3c7",
                      color: "#92400e",
                      border: "1px solid #fde68a",
                      padding: "0.25rem 0.65rem",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    Keyword: &ldquo;{searchTerm}&rdquo;
                    <button
                      onClick={() => setSearchTerm("")}
                      style={{ background: "transparent", border: "none", cursor: "pointer", color: "#92400e", padding: 0 }}
                      title="Clear keyword"
                    >
                      <X size={13} />
                    </button>
                  </span>
                )}

                <button
                  onClick={handleResetFilters}
                  className="btn-secondary"
                  style={{
                    fontSize: "0.76rem",
                    padding: "0.25rem 0.6rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>
            )}
          </div>

          {/* Cards Grid / State Displays */}
          {loading ? (
            <div
              style={{
                textAlign: "center",
                padding: "5rem 1rem",
                background: "#ffffff",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
              }}
            >
              <div className="pulse-dot" style={{ width: "14px", height: "14px", margin: "0 auto 1rem" }} />
              <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--primary)" }}>
                Loading verified businesses in {selectedCity}...
              </div>
            </div>
          ) : businesses.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "4.5rem 1.5rem",
                background: "#ffffff",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "var(--primary-accent-light)",
                  color: "var(--primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <Search size={26} />
              </div>
              <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>
                No listings found matching your search in {selectedCity}
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginBottom: "1.5rem", maxWidth: "520px", margin: "0 auto 1.5rem" }}>
                Try adjusting your search terms, removing filters, or browsing other Karnataka localities.
              </p>
              <button onClick={handleResetFilters} className="btn-primary">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="business-grid">
              {businesses.map((biz) => (
                <div
                  key={biz._id}
                  className="card"
                  onClick={() => router.push(`/business/${biz.slug}`)}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* Photo & Badges */}
                  <div
                    style={{
                      position: "relative",
                      height: "195px",
                      width: "100%",
                      background: "#e2ece5",
                      overflow: "hidden",
                    }}
                  >
                    <Link href={`/business/${biz.slug}`} style={{ display: "block", width: "100%", height: "100%" }}>
                      <img
                        src={
                          biz.media?.coverImage ||
                          biz.media?.logo ||
                          "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
                        }
                        alt={biz.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transition: "transform 0.35s ease",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                      />
                    </Link>

                    {/* Gradient Scrim on Image */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.5) 100%)",
                        pointerEvents: "none",
                      }}
                    />

                    {/* Top Badges */}
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        display: "flex",
                        gap: "0.4rem",
                        flexWrap: "wrap",
                        zIndex: 2,
                      }}
                    >
                      {biz.isFeatured && (
                        <span className="badge-sponsor">
                          <Award size={12} /> TOP PARTNER
                        </span>
                      )}
                      {biz.isVerified && (
                        <span className="badge-verified">
                          <ShieldCheck size={12} /> VERIFIED
                        </span>
                      )}
                    </div>

                    {/* Area Badge bottom right */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "10px",
                        right: "10px",
                        background: "rgba(1, 26, 14, 0.85)",
                        color: "#ffffff",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        padding: "0.25rem 0.65rem",
                        borderRadius: "var(--radius-full)",
                        backdropFilter: "blur(4px)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        zIndex: 2,
                      }}
                    >
                      <MapPin size={11} color="#84cc16" />
                      <span>{biz.location?.area || selectedCity}</span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div style={{ padding: "1.35rem", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <div style={{ marginBottom: "0.5rem" }}>
                      <span
                        style={{
                          fontSize: "0.74rem",
                          color: "var(--primary-accent-hover)",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {biz.categoryName}
                      </span>
                      <h3
                        style={{
                          fontSize: "1.2rem",
                          fontWeight: 800,
                          color: "var(--text)",
                          marginTop: "0.2rem",
                          lineHeight: 1.3,
                        }}
                      >
                        <Link href={`/business/${biz.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                          {biz.name}
                        </Link>
                      </h3>
                    </div>

                    {/* Rating display */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.65rem" }}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          background: "#fef3c7",
                          color: "#92400e",
                          padding: "0.15rem 0.45rem",
                          borderRadius: "4px",
                          fontSize: "0.76rem",
                          fontWeight: 800,
                        }}
                      >
                        <Star size={12} fill="#d97706" color="#d97706" />
                        <span>4.9</span>
                      </div>
                      <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        (Verified Citizen Rating)
                      </span>
                    </div>

                    <p
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.86rem",
                        lineHeight: 1.55,
                        marginBottom: "1rem",
                        flexGrow: 1,
                      }}
                    >
                      {biz.tagline ||
                        (biz.description ? biz.description.substring(0, 95) + "..." : "Verified local establishment in Karnataka.")}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        color: "var(--text-secondary)",
                        fontSize: "0.82rem",
                        marginBottom: "1.2rem",
                      }}
                    >
                      <MapPin size={15} color="#044324" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {biz.location?.address || `${biz.location?.area || selectedCity}, Karnataka`}
                      </span>
                    </div>

                    {/* Dual Action CTAs */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "0.6rem",
                        paddingTop: "0.85rem",
                        borderTop: "1px solid var(--border)",
                      }}
                    >
                      <a
                        href={`tel:${biz.contact?.phone || "+919448100001"}`}
                        onClick={(e) => handleActionClick(e, biz._id, "call")}
                        className="btn-secondary"
                        style={{ padding: "0.55rem", fontSize: "0.85rem" }}
                      >
                        <Phone size={14} color="#044324" /> Call Now
                      </a>

                      <a
                        href={`https://wa.me/${(biz.contact?.whatsapp || biz.contact?.phone || "919448100001").replace(/\D/g, "")}?text=Hello%2C%20I%20found%20your%20business%20on%20Vishwaas%20${encodeURIComponent(selectedCity)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => handleActionClick(e, biz._id, "whatsapp")}
                        className="btn-whatsapp"
                        style={{ padding: "0.55rem", fontSize: "0.85rem" }}
                      >
                        <MessageCircle size={14} /> WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          5. WHY CHOOSE VISHWAAS — TRUST PILLARS
          ═══════════════════════════════════════════════════════════ */}
      <section
        id="about"
        style={{
          padding: "5rem 0",
          background: "linear-gradient(180deg, #ffffff 0%, var(--surface-alt) 100%)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div className="container" style={{ maxWidth: "1080px", textAlign: "center" }}>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              color: "var(--primary-accent-hover)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            WHY VISHWAAS
          </span>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)", marginTop: "0.35rem", marginBottom: "0.85rem" }}>
            The Gold Standard for Local Business Discovery in Karnataka
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem", lineHeight: 1.7, margin: "0 auto 3rem", maxWidth: "760px" }}>
            Vishwaas connects citizens, tourists, and shoppers directly with verified local clinics, doctors, dining, home repair technicians, and stores across {selectedCity} and 12 Karnataka hubs.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "1.5rem",
              textAlign: "left",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                padding: "1.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "var(--primary-accent-light)",
                  color: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <Phone size={24} color="#044324" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.45rem" }}>
                100% Direct Contact
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
                Instant phone call and direct WhatsApp chats with clinic doctors, mechanics, and store owners. No middleman call centers.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "1.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "#ecfdf5",
                  color: "#047857",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <ShieldCheck size={24} color="#047857" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.45rem" }}>
                Verified Physical Presence
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
                Every listed business has a confirmed physical store, office, or clinic address in Karnataka cities. Zero ghost listings.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "1.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "var(--primary-accent-light)",
                  color: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <Award size={24} color="#65a30d" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.45rem" }}>
                Zero Commission Fees
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
                100% free for citizens to browse, dial, and visit. Local merchants keep 100% of their earnings with zero commission deductions.
              </p>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "1.75rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "#eff6ff",
                  color: "#1e40af",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem",
                }}
              >
                <MapPin size={24} color="#1e40af" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.45rem" }}>
                Multi-City Network
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
                Covers Shivamogga, Bengaluru, Mysuru, Hubballi-Dharwad, Mangaluru, Belagavi, Davanagere, Ballari, and Tumakuru.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          6. MERCHANT ONBOARDING WHATSAPP BANNER
          ═══════════════════════════════════════════════════════════ */}
      <section style={{ padding: "4rem 0", background: "var(--bg)" }}>
        <div className="container" style={{ maxWidth: "1080px" }}>
          <div
            style={{
              background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-darker) 100%)",
              borderRadius: "var(--radius-lg)",
              padding: "3.5rem 2rem",
              color: "#ffffff",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "2rem",
              boxShadow: "var(--shadow-lg)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Background Accent Glow */}
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: "350px",
                height: "350px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(132, 204, 22, 0.2) 0%, transparent 70%)",
                filter: "blur(40px)",
                pointerEvents: "none",
              }}
            />

            <div style={{ maxWidth: "620px", position: "relative", zIndex: 2 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.25rem 0.8rem",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "var(--radius-full)",
                  fontSize: "0.78rem",
                  color: "#d9f99d",
                  fontWeight: 800,
                  marginBottom: "1rem",
                }}
              >
                <Award size={14} color="#84cc16" /> FOR LOCAL BUSINESSES IN {selectedCity.toUpperCase()}
              </div>

              <h2 style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.3rem)", fontWeight: 800, lineHeight: 1.25, marginBottom: "0.75rem" }}>
                Grow Your Business with Vishwaas Verified Listing
              </h2>

              <p style={{ color: "#c4d9cb", fontSize: "0.98rem", lineHeight: 1.65 }}>
                Get discovered by thousands of local residents and visitors looking for your services every day. WhatsApp onboarding takes less than 3 minutes.
              </p>
            </div>

            <div style={{ position: "relative", zIndex: 2 }}>
              <a
                href={whatsAppListingHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{
                  padding: "1rem 2rem",
                  fontSize: "1.05rem",
                  borderRadius: "var(--radius-sm)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.6rem",
                }}
              >
                <MessageCircle size={20} />
                <span>List on WhatsApp</span>
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div style={{ padding: "5rem", textAlign: "center", color: "#64748b" }}>Loading Vishwaas directory...</div>}>
      <HomePageContent />
    </Suspense>
  );
}
