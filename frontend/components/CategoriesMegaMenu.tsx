"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MEGA_CATEGORIES, MegaCategory } from "@/data/categoriesMegaMenu";
import { categoryAPI } from "@/lib/api";
import {
  Hotel,
  HeartPulse,
  Stethoscope,
  Utensils,
  Car,
  Wrench,
  GraduationCap,
  Building2,
  Shirt,
  Smartphone,
  Camera,
  Armchair,
  Landmark,
  Printer,
  Briefcase,
  ShoppingBag,
  Laptop,
  Zap,
  ShieldCheck,
  Truck,
  Scissors,
  Home,
  Layers,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
} from "lucide-react";

interface CategoriesMegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity: string;
}

function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case "Hotel":
      return Hotel;
    case "HeartPulse":
      return HeartPulse;
    case "Stethoscope":
      return Stethoscope;
    case "Utensils":
      return Utensils;
    case "Car":
      return Car;
    case "Wrench":
      return Wrench;
    case "GraduationCap":
      return GraduationCap;
    case "Building2":
      return Building2;
    case "Shirt":
      return Shirt;
    case "Smartphone":
      return Smartphone;
    case "Camera":
      return Camera;
    case "Scissors":
      return Scissors;
    case "Sparkles":
      return Scissors;
    case "Zap":
      return Zap;
    case "ShieldCheck":
      return ShieldCheck;
    case "Truck":
      return Truck;
    case "Home":
      return Home;
    case "Armchair":
      return Armchair;
    case "Landmark":
      return Landmark;
    case "Printer":
      return Printer;
    case "Briefcase":
      return Briefcase;
    case "ShoppingBag":
      return ShoppingBag;
    case "Laptop":
      return Laptop;
    default:
      return Layers;
  }
}

export default function CategoriesMegaMenu({
  isOpen,
  onClose,
  selectedCity,
}: CategoriesMegaMenuProps) {
  const router = useRouter();
  const [megaCategories, setMegaCategories] = useState<MegaCategory[]>(MEGA_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState<MegaCategory>(MEGA_CATEGORIES[0]);
  const menuRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Sync live DB categories directly into Mega Menu (so every DB & admin-added category appears)
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    categoryAPI
      .getAll()
      .then((res) => {
        if (!active || !res?.success || !Array.isArray(res.data) || res.data.length === 0) return;
        const dbCats: any[] = res.data;
        const mapped: MegaCategory[] = dbCats.map((dbCat) => {
          const fallback = MEGA_CATEGORIES.find(
            (m) => m.slug === dbCat.slug || m.name.toLowerCase() === String(dbCat.name || "").toLowerCase()
          );
          const baseSubs: string[] = fallback?.subcategories || [];
          const dbSubs: string[] = Array.isArray(dbCat.subcategories) ? dbCat.subcategories : [];
          const mergedSubs =
            dbSubs.length > 0
              ? dbSubs
              : baseSubs;

          return {
            id: dbCat.slug || dbCat._id,
            name: dbCat.name,
            shortName: fallback?.shortName || String(dbCat.name || "").split("&")[0].trim(),
            slug: dbCat.slug,
            icon: dbCat.icon || fallback?.icon || "Layers",
            image:
              dbCat.image ||
              fallback?.image ||
              "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
            description:
              dbCat.description ||
              fallback?.description ||
              `Explore verified ${dbCat.name} services across ${selectedCity}.`,
            subcategories: mergedSubs,
          };
        });

        setMegaCategories(mapped);
        setActiveCategory((prev) => mapped.find((c) => c.slug === prev.slug || c.id === prev.id) || mapped[0]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, selectedCity]);

  const checkScroll = () => {
    const el = tabsContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(checkScroll, 120);
      window.addEventListener("resize", checkScroll);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("resize", checkScroll);
      };
    }
  }, [isOpen]);

  // Translate vertical mouse wheel over tabs to horizontal scroll
  useEffect(() => {
    const el = tabsContainerRef.current;
    if (!el || !isOpen) return;

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
        checkScroll();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isOpen]);

  const handleScroll = (direction: "left" | "right") => {
    const el = tabsContainerRef.current;
    if (!el) return;
    const amount = 320;
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
    setTimeout(checkScroll, 350);
  };

  const handleCategorySelect = (cat: MegaCategory, targetEl: HTMLElement) => {
    setActiveCategory(cat);
    targetEl.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Close on click outside (ignoring clicks on the trigger button)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target?.closest?.(".categories-trigger")) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubcategoryClick = (sub: string) => {
    onClose();
    const targetUrl = `/?city=${encodeURIComponent(selectedCity)}&category=${activeCategory.slug}&search=${encodeURIComponent(
      sub
    )}#businesses`;
    router.push(targetUrl);
    setTimeout(() => {
      document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleExploreAllClick = () => {
    onClose();
    const targetUrl = `/?city=${encodeURIComponent(selectedCity)}&category=${activeCategory.slug}#businesses`;
    router.push(targetUrl);
    setTimeout(() => {
      document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{
        position: "fixed",
        top: "4.25rem",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 995,
        background: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(3px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        paddingTop: "0.5rem",
        animation: "fadeIn 0.15s ease-out",
      }}
    >
      <div
        ref={menuRef}
        style={{
          width: "min(1160px, 96vw)",
          background: "#ffffff",
          borderRadius: "14px",
          boxShadow:
            "0 25px 60px -15px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.15)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          maxHeight: "calc(90vh - 4.5rem)",
          animation: "slideDown 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* ── TOP HORIZONTAL CATEGORY TABS BAR WITH PROFESSIONAL ICONS & SCROLL CONTROLS ── */}
        <div
          style={{
            position: "relative",
            background: "var(--primary-darker)",
            display: "flex",
            alignItems: "center",
            borderBottom: "1px solid rgba(132, 204, 22, 0.15)",
          }}
        >
          {/* Scroll Left Button */}
          {canScrollLeft && (
            <button
              onClick={() => handleScroll("left")}
              aria-label="Scroll categories left"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: "44px",
                zIndex: 10,
                background:
                  "linear-gradient(90deg, #011a0e 60%, rgba(1, 26, 14, 0) 100%)",
                border: "none",
                color: "#84cc16",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                paddingLeft: "0.5rem",
                cursor: "pointer",
                transition: "opacity 0.2s ease",
              }}
            >
              <ChevronLeft size={22} />
            </button>
          )}

          {/* Horizontally scrollable tabs list */}
          <div
            ref={tabsContainerRef}
            onScroll={checkScroll}
            style={{
              display: "flex",
              alignItems: "center",
              overflowX: "auto",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              padding: "0.5rem 1.25rem 0",
              gap: "0.35rem",
              scrollBehavior: "smooth",
              flex: 1,
            }}
          >
            {megaCategories.map((cat) => {
              const isActive = activeCategory.id === cat.id;
              const CatIcon = getCategoryIcon(cat.icon);
              return (
                <button
                  key={cat.id}
                  onClick={(e) => handleCategorySelect(cat, e.currentTarget)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0.5rem 0.85rem 0.65rem",
                    background: isActive ? "rgba(255, 255, 255, 0.12)" : "transparent",
                    border: "none",
                    borderBottom: isActive ? "3px solid #84cc16" : "3px solid transparent",
                    borderRadius: "6px 6px 0 0",
                    color: isActive ? "#ffffff" : "#a3c2af",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    transition: "all 0.15s ease",
                    fontSize: "0.78rem",
                    fontWeight: isActive ? 700 : 500,
                    gap: "0.35rem",
                  }}
                  title={cat.name}
                >
                  <div
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "6px",
                      background: isActive ? "#84cc16" : "rgba(255, 255, 255, 0.08)",
                      color: isActive ? "#011a0e" : "#cbd5e1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <CatIcon size={16} />
                  </div>
                  <span>{cat.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Scroll Right Button */}
          {canScrollRight && (
            <button
              onClick={() => handleScroll("right")}
              aria-label="Scroll categories right"
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: "44px",
                zIndex: 10,
                background:
                  "linear-gradient(270deg, #011a0e 60%, rgba(1, 26, 14, 0) 100%)",
                border: "none",
                color: "#84cc16",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: "0.5rem",
                cursor: "pointer",
                transition: "opacity 0.2s ease",
              }}
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>

        {/* ── BODY: LEFT SIDEBAR & RIGHT SUBCATEGORIES ── */}
        <div className="megamenu-body">
          {/* Left Hero Sidebar with Professional Photography Background */}
          <div className="megamenu-sidebar">
            {/* Background Category Image */}
            <img
              src={activeCategory.image}
              alt={activeCategory.name}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transition: "opacity 0.3s ease",
              }}
            />

            {/* Dark Gradient Overlay for Contrast */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(4, 67, 36, 0.5) 0%, rgba(2, 44, 23, 0.9) 65%, rgba(1, 26, 14, 0.98) 100%)",
              }}
            />

            {/* Content on top */}
            <div style={{ position: "relative", zIndex: 2 }}>

              <h3
                style={{
                  fontSize: "1.45rem",
                  fontWeight: 800,
                  color: "#ffffff",
                  lineHeight: 1.25,
                  marginBottom: "0.45rem",
                }}
              >
                {activeCategory.name}
              </h3>

              <p
                style={{
                  fontSize: "0.82rem",
                  color: "#cbd5e1",
                  lineHeight: 1.5,
                  marginBottom: "1.2rem",
                }}
              >
                {activeCategory.description}
              </p>

              <button
                onClick={handleExploreAllClick}
                className="btn-primary"
                style={{
                  padding: "0.6rem 1rem",
                  fontSize: "0.85rem",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  width: "100%",
                  justifyContent: "center",
                }}
              >
                <span>Explore all in {selectedCity}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Right Subcategories Grid */}
          <div className="megamenu-content">
            {/* Header: Title + Close Button */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: "1rem",
                borderBottom: "1px solid #f1f5f9",
                marginBottom: "1.25rem",
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  SUB CATEGORIES
                </span>
                <h4 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginTop: "0.15rem" }}>
                  {activeCategory.name} in {selectedCity}
                </h4>
              </div>

              <button
                onClick={onClose}
                aria-label="Close categories menu"
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  border: "none",
                  background: "#f1f5f9",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#e2e8f0";
                  e.currentTarget.style.color = "#0f172a";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#f1f5f9";
                  e.currentTarget.style.color = "#64748b";
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Subcategory Pills/Buttons Grid */}
            {activeCategory.subcategories.length === 0 ? (
              <div
                style={{
                  padding: "1.5rem",
                  borderRadius: "8px",
                  border: "1px dashed #cbd5e1",
                  background: "#f8fafc",
                  color: "#475569",
                  fontSize: "0.88rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <span>Browse all verified listings under {activeCategory.name} in {selectedCity}.</span>
                <button
                  type="button"
                  onClick={handleExploreAllClick}
                  className="btn-primary"
                  style={{ padding: "0.5rem 1rem", fontSize: "0.82rem" }}
                >
                  View {activeCategory.shortName} Listings →
                </button>
              </div>
            ) : (
              <div className="megamenu-subcategories">
                {activeCategory.subcategories.map((sub, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSubcategoryClick(sub)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.7rem 1rem",
                    borderRadius: "6px",
                    border: "1px solid var(--border)",
                    background: "#ffffff",
                    color: "var(--text)",
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    gap: "0.5rem",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--primary-accent)";
                    e.currentTarget.style.background = "var(--primary-accent-light)";
                    e.currentTarget.style.color = "var(--primary)";
                    e.currentTarget.style.transform = "translateX(2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border)";
                    e.currentTarget.style.background = "#ffffff";
                    e.currentTarget.style.color = "var(--text)";
                    e.currentTarget.style.transform = "translateX(0)";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0 }}>
                    <ChevronRight size={14} color="#65a30d" style={{ flexShrink: 0 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {sub}
                    </span>
                  </div>
                </button>
              ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
