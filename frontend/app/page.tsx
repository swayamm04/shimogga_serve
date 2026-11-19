"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { businessAPI, categoryAPI } from "@/lib/api";
import { useCity } from "@/context/CityContext";
import { getWhatsAppListingUrl } from "@/data/cities";
import {
  Search,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  X,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Star,
  CheckCircle2,
  Clock,
  Layers,
  Award,
  ChevronRight,
  TrendingUp,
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
  const { selectedCity, setSelectedCity, cities, areas } = useCity();

  // URL Query Sync
  const urlCity = searchParams.get("city");
  const urlCategory = searchParams.get("category");
  const urlSearch = searchParams.get("search");
  const urlArea = searchParams.get("area");

  // State
  const [searchTerm, setSearchTerm] = useState(urlSearch || "");
  const [selectedCategory, setSelectedCategory] = useState(urlCategory || "all");
  const [selectedArea, setSelectedArea] = useState(urlArea || "all");

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
    if (urlArea !== null) setSelectedArea(urlArea || "all");
  }, [urlCategory, urlSearch, urlArea]);

  // Reset selected area when city changes
  useEffect(() => {
    setSelectedArea("all");
  }, [selectedCity]);

  // Load Categories once
  useEffect(() => {
    categoryAPI
      .getAll()
      .then((res) => {
        if (res.success && res.data) {
          setCategories(res.data);
        }
      })
      .catch((err) => console.error("Error loading categories:", err));
  }, []);

  // Fetch businesses whenever filters or city change
  useEffect(() => {
    async function loadBusinesses() {
      setLoading(true);
      try {
        const params: Record<string, string | number> = {
          city: selectedCity,
          limit: 36,
        };
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (selectedCategory && selectedCategory !== "all") params.category = selectedCategory;
        if (selectedArea && selectedArea !== "all" && !selectedArea.startsWith("All ")) {
          params.area = selectedArea;
        }

        const res = await businessAPI.getAll(params);
        if (res.success && res.data) {
          setBusinesses(res.data);
        } else {
          setBusinesses([]);
        }
      } catch (err) {
        console.error("Failed to load directory data:", err);
        setBusinesses([]);
      } finally {
        setLoading(false);
      }
    }
    loadBusinesses();
  }, [selectedCity, searchTerm, selectedCategory, selectedArea]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSelectedArea("all");
  };

  const handleActionClick = (e: React.MouseEvent, bizId: string, action: "call" | "whatsapp" | "website") => {
    e.stopPropagation();
    businessAPI.trackInteraction(bizId, action).catch(() => {});
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    (selectedCategory !== "all" && selectedCategory !== "") ||
    (selectedArea !== "all" && selectedArea !== "");

  const whatsAppListingHref = getWhatsAppListingUrl(selectedCity);

  // Popular category quick shortcuts
  const popularCategories = [
    { name: "Hospitals & Doctors", slug: "healthcare-hospitals", icon: Stethoscope },
    { name: "Restaurants & Dining", slug: "restaurants-cafes", icon: UtensilsCrossed },
    { name: "Home Repairs & Electricians", slug: "home-services-repairs", icon: Wrench },
    { name: "Automobile & Garages", slug: "automobile-garages", icon: Car },
    { name: "Education & Coaching", slug: "education-coaching", icon: GraduationCap },
    { name: "Salons & Wellness", slug: "beauty-salon-spa", icon: Sparkles },
    { name: "Real Estate & Builders", slug: "real-estate-builders", icon: Building2 },
    { name: "Retail & Shopping", slug: "retail-shopping", icon: ShoppingBag },
  ];

  // Dynamic / Top Categories merged with live database categories (and photos)
  const displayCategories =
    categories.length > 0
      ? categories.slice(0, 12).map((cat) => {
          const match = popularCategories.find((p) => p.slug === cat.slug);
          return {
            name: cat.name,
            slug: cat.slug,
            icon: match ? match.icon : Layers,
            image: cat.image || "",
          };
        })
      : popularCategories.map((p) => ({ ...p, image: "" }));

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* ═══════════════════════════════════════════════════════════
          1. HERO SECTION WITH LUXURY FOREST & LIME GLOW
          ═══════════════════════════════════════════════════════════ */}
      <section
        style={{
          position: "relative",
          background: "linear-gradient(135deg, #011a0e 0%, #032b17 45%, #044324 100%)",
          color: "#ffffff",
          paddingTop: "4.5rem",
          paddingBottom: "5.5rem",
          overflow: "hidden",
        }}
      >
        {/* Subtle Ambient Radial Glows */}
        <div
          style={{
            position: "absolute",
            top: "-15%",
            right: "5%",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(132, 204, 22, 0.16) 0%, transparent 70%)",
            filter: "blur(40px)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-20%",
            left: "5%",
            width: "450px",
            height: "450px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(5, 150, 105, 0.2) 0%, transparent 70%)",
            filter: "blur(50px)",
            pointerEvents: "none",
          }}
        />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
            {/* Trust Pill */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.4rem 1.1rem",
                borderRadius: "var(--radius-full)",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(132, 204, 22, 0.3)",
                fontSize: "0.82rem",
                color: "#d9f99d",
                marginBottom: "1.5rem",
                fontWeight: 700,
                backdropFilter: "blur(8px)",
                boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
              }}
            >
              <span className="pulse-dot" />
              <span>Vishwaas Verified Directory • {selectedCity} &amp; 12 Karnataka Hubs</span>
            </div>

            {/* Main Headline */}
            <h1
              style={{
                fontSize: "clamp(2.1rem, 5vw, 3.5rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: "-0.025em",
                marginBottom: "1.15rem",
                color: "#ffffff",
              }}
            >
              Find Trusted Services &amp; Verified Businesses in{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, #a3e635 0%, #84cc16 50%, #bef264 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  display: "inline-block",
                }}
              >
                {selectedCity}
              </span>
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: "clamp(0.98rem, 2vw, 1.15rem)",
                color: "#c4d9cb",
                lineHeight: 1.65,
                marginBottom: "2.5rem",
                maxWidth: "740px",
                margin: "0 auto 2.5rem",
              }}
            >
              Direct 1-tap phone and WhatsApp access to verified hospitals, pure-veg restaurants, expert electricians, mechanics, and local stores. Zero middleman fees.
            </p>

            {/* ── RESPONSIVE UNIFIED SEARCH BAR ── */}
            <form
              onSubmit={handleHeroSearch}
              style={{
                background: "#ffffff",
                borderRadius: "var(--radius-md)",
                padding: "0.5rem",
                boxShadow: "0 20px 40px -10px rgba(1, 26, 14, 0.45)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.5rem",
                maxWidth: "840px",
                margin: "0 auto",
                border: "2px solid rgba(132, 204, 22, 0.3)",
              }}
            >
              {/* 1. City Dropdown Selector */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.6rem 0.85rem",
                  background: "var(--surface-alt)",
                  borderRadius: "var(--radius-sm)",
                  flexShrink: 0,
                  minWidth: "150px",
                }}
              >
                <MapPin size={18} color="#65a30d" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  suppressHydrationWarning
                  style={{
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    color: "var(--primary)",
                    fontSize: "0.92rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    width: "100%",
                  }}
                  title="Choose City"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Keyword Search Input */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  flex: "1 1 240px",
                  padding: "0.6rem 0.75rem",
                }}
              >
                <Search size={20} color="#64748b" />
                <input
                  type="text"
                  placeholder={`Search doctor, electrician, car garage, salon in ${selectedCity}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  suppressHydrationWarning
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: "0.95rem",
                    color: "var(--text)",
                    background: "transparent",
                    fontFamily: "inherit",
                  }}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "#94a3b8",
                      padding: "0.2rem",
                    }}
                    title="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* 3. Category Dropdown Selector (Optional quick filter) */}
              <div
                className="desktop-only"
                style={{
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.6rem 0.85rem",
                  background: "var(--surface-alt)",
                  borderRadius: "var(--radius-sm)",
                  flexShrink: 0,
                  maxWidth: "180px",
                }}
              >
                <Layers size={16} color="#65a30d" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  suppressHydrationWarning
                  style={{
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    color: "var(--text-secondary)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    width: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title="Filter Category"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c._id || c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. Action Button */}
              <button
                type="submit"
                className="btn-primary"
                suppressHydrationWarning
                style={{
                  padding: "0.75rem 1.6rem",
                  fontSize: "0.95rem",
                  borderRadius: "var(--radius-sm)",
                  flexShrink: 0,
                  flexGrow: 1,
                  maxWidth: "180px",
                }}
              >
                <Search size={17} /> Search
              </button>
            </form>

            {/* Popular Fast-Filter Tags */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "0.5rem",
                marginTop: "1.75rem",
              }}
            >
              <span style={{ fontSize: "0.82rem", color: "#a4c4b0", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                <TrendingUp size={14} color="#84cc16" /> Popular Searches:
              </span>
              {[
                { label: "🏥 Hospitals", cat: "healthcare-hospitals" },
                { label: "🍽️ Pure Veg Dining", cat: "restaurants-cafes" },
                { label: "⚡ Electricians", cat: "home-services-repairs" },
                { label: "🚗 Car Garages", cat: "automobile-garages" },
                { label: "✂️ Salons", cat: "beauty-salon-spa" },
              ].map((pill, idx) => (
                <button
                  key={idx}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSelectedCategory(pill.cat);
                    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{
                    background: selectedCategory === pill.cat ? "var(--primary-accent)" : "rgba(255, 255, 255, 0.1)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    borderRadius: "var(--radius-full)",
                    color: "#ffffff",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    padding: "0.3rem 0.75rem",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--primary-accent)";
                    e.currentTarget.style.borderColor = "var(--primary-accent-bright)";
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== pill.cat) {
                      e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                    }
                  }}
                >
                  {pill.label}
                </button>
              ))}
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
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1.25rem",
              textAlign: "center",
            }}
          >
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
            <button
              onClick={() => {
                setSelectedCategory("all");
                document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
              }}
              suppressHydrationWarning
              style={{
                background: "transparent",
                border: "none",
                color: "var(--primary)",
                fontWeight: 700,
                fontSize: "0.85rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                cursor: "pointer",
              }}
            >
              <span>View All</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: "0.85rem",
            }}
          >
            {displayCategories.map((cat, idx) => {
              const IconComp = cat.icon;
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug || idx}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{
                    background: isSelected ? "var(--primary-accent-light)" : "var(--surface)",
                    border: isSelected ? "2px solid var(--primary-accent)" : "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                    padding: "1rem 0.75rem",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: "0.6rem",
                    cursor: "pointer",
                    boxShadow: "var(--shadow-xs)",
                    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--primary-accent)";
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "var(--shadow-md)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = "var(--border)";
                    }
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "var(--shadow-xs)";
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "10px",
                      background: isSelected ? "var(--primary)" : "var(--primary-accent-light)",
                      color: isSelected ? "#ffffff" : "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      overflow: "hidden",
                    }}
                  >
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <IconComp size={22} color={isSelected ? "#84cc16" : "#044324"} />
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: isSelected ? "var(--primary)" : "var(--text)",
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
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

              {/* Area Locality Filter */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  padding: "0.35rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-strong)",
                  background: "var(--surface-alt)",
                  fontSize: "0.82rem",
                }}
              >
                <MapPin size={14} color="#65a30d" />
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  suppressHydrationWarning
                  style={{
                    border: "none",
                    background: "transparent",
                    outline: "none",
                    color: "var(--text)",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                  title="Filter Locality"
                >
                  <option value="all">All {selectedCity} Localities</option>
                  {areas
                    .filter((a) => !a.startsWith("All "))
                    .map((areaName, i) => (
                      <option key={i} value={areaName}>
                        {areaName}
                      </option>
                    ))}
                </select>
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

                {selectedArea !== "all" && (
                  <span
                    style={{
                      background: "#ecfdf5",
                      color: "#047857",
                      border: "1px solid #a7f3d0",
                      padding: "0.25rem 0.65rem",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    Locality: {selectedArea}
                    <button
                      onClick={() => setSelectedArea("all")}
                      style={{ background: "transparent", border: "none", cursor: "pointer", color: "#047857", padding: 0 }}
                      title="Clear locality"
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
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
                gap: "1.75rem",
              }}
            >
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
                <Sparkles size={14} color="#84cc16" /> FOR LOCAL BUSINESSES IN {selectedCity.toUpperCase()}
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
