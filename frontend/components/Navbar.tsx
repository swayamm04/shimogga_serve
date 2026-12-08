"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCity } from "@/context/CityContext";
import { getWhatsAppListingUrl } from "@/data/cities";
import {
  ShieldCheck,
  User,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  MapPin,
  ChevronDown,
  ChevronUp,
  Home,
  LayoutGrid,
  Plus,
  ExternalLink,
} from "lucide-react";
import CategoriesMegaMenu from "@/components/CategoriesMegaMenu";
import CustomSelect from "@/components/CustomSelect";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { selectedCity, setSelectedCity, cities } = useCity();

  const toggleMegaMenu = () => {
    setMegaMenuOpen((prev) => !prev);
  };

  const quotes = [
    "Vishwaas — Karnataka's #1 Verified Local Directory & Services Platform.",
    "Connecting citizens with verified neighbourhood businesses with 100% direct contact.",
    "Zero middleman booking commissions — direct phone & WhatsApp connectivity.",
    "Verified clinic doctors, expert electricians, top dining, and home repairs across Karnataka.",
    "Empowering honest local merchants with transparent discovery in 12+ Karnataka cities.",
  ];

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handler);
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteVisible(false);
      setTimeout(() => {
        setQuoteIndex((prev) => (prev + 1) % quotes.length);
        setQuoteVisible(true);
      }, 500);
    }, 5500);

    return () => clearInterval(timer);
  }, [quotes.length]);

  const whatsAppListingHref = getWhatsAppListingUrl(selectedCity);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* ── Top Utility Bar: Animated Brand Quotes ── */}
      <div className="top-utility-bar">
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            minHeight: "1.75rem",
            padding: "0.2rem 1rem",
            fontSize: "0.78rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1, justifyContent: "center" }}>
            <span className="pulse-dot" />
            <span
              style={{
                color: "#e2ece5",
                fontWeight: 600,
                letterSpacing: "0.015em",
                transition: "opacity 0.4s ease, transform 0.4s ease",
                opacity: quoteVisible ? 1 : 0,
                transform: quoteVisible ? "translateY(0)" : "translateY(-3px)",
                textAlign: "center",
              }}
            >
              {quotes[quoteIndex]}
            </span>
          </div>
        </div>
      </div>

      {/* ── Main Sticky Header ── */}
      <header className={`navbar${scrolled ? " scrolled" : ""}`}>
        <div className="container navbar-inner">
          {/* Brand Logo */}
          <Link href="/" className="navbar-brand">
            <img
              src="/logo.png"
              alt="Vishwaas - Verified Local Services"
              className="navbar-brand-logo"
            />
          </Link>

          {/* Navigation Links */}
          <nav className="navbar-nav">
            <Link href="/" className={pathname === "/" ? "active" : ""}>
              <Home size={15} /> Home
            </Link>

            <div className="categories-trigger" style={{ display: "inline-flex" }}>
              <button
                type="button"
                onClick={toggleMegaMenu}
                suppressHydrationWarning
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.45rem 0.95rem",
                  borderRadius: "var(--radius-full)",
                  border: megaMenuOpen ? "1.5px solid var(--primary-accent)" : "1.5px solid var(--border-strong)",
                  background: megaMenuOpen ? "var(--primary-accent-light)" : "var(--surface)",
                  color: megaMenuOpen ? "var(--primary-accent-hover)" : "var(--text-secondary)",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                title="Browse categories"
              >
                <LayoutGrid size={15} color={megaMenuOpen ? "#65a30d" : "#556f61"} />
                <span>Categories</span>
                {megaMenuOpen ? <ChevronUp size={14} color="#65a30d" /> : <ChevronDown size={14} color="#556f61" />}
              </button>
            </div>

            {/* Role-specific portal links */}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                style={{
                  color: "var(--primary)",
                  background: "var(--primary-accent-light)",
                  padding: "0.4rem 0.85rem",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--primary-accent-subtle)",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                }}
              >
                <ShieldCheck size={14} /> Admin Portal
              </Link>
            )}

            {user?.role === "business" && (
              <Link
                href="/dashboard"
                style={{
                  color: "#047857",
                  background: "#ecfdf5",
                  padding: "0.4rem 0.85rem",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid #a7f3d0",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                }}
              >
                <LayoutDashboard size={14} /> Merchant Dashboard
              </Link>
            )}
          </nav>

          {/* Action CTAs */}
          <div className="navbar-actions">
            {/* Quick City Dropdown Pill (Visible on Desktop, Tablet & Mobile) */}
            <div className="header-city-pill">
              <CustomSelect
                variant="pill"
                leftIcon={<MapPin size={14} color="#65a30d" />}
                value={selectedCity}
                onChange={setSelectedCity}
                options={cities.map((c) => ({ value: c.name, label: c.name }))}
                title="Change City"
                menuAlign="right"
                menuMinWidth="185px"
              />
            </div>

            {user ? (
              <div className="desktop-only" style={{ alignItems: "center", gap: "0.5rem" }}>
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className="btn-primary desktop-only"
                    title="Add and provision business listing"
                  >
                    <Plus size={15} /> Add Business
                  </Link>
                ) : (
                  <a
                    href={whatsAppListingHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary desktop-only"
                    title="Connect via WhatsApp to request business listing"
                  >
                    <WhatsAppIcon size={15} /> + Add Business
                  </a>
                )}
                <Link
                  href="/profile"
                  className="btn-secondary"
                  style={{ padding: "0.5rem 0.85rem", fontSize: "0.85rem" }}
                >
                  <User size={15} />
                  <span>{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out"
                  style={{
                    background: "transparent",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0.5rem 0.65rem",
                    cursor: "pointer",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Link
                  href="/auth/login"
                  className="btn-secondary desktop-only"
                  style={{ padding: "0.5rem 0.95rem", fontSize: "0.85rem" }}
                >
                  Sign In
                </Link>
                {/* Public Add Business Button in Vibrant Vishwaas Lime (Desktop Only - Mobile shows City Selector) */}
                <a
                  href={whatsAppListingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary desktop-only"
                  style={{
                    padding: "0.5rem 0.95rem",
                    fontSize: "0.85rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                  title="Connect via WhatsApp to list your business"
                >
                  <WhatsAppIcon size={15} />
                  <span>+ Add Business</span>
                </a>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              className="mobile-nav-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation"
              suppressHydrationWarning
            >
              {mobileMenuOpen ? <X size={24} color="#044324" /> : <Menu size={24} color="#044324" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Vertical Half-Screen Navigation Drawer ── */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(4, 67, 36, 0.42)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "flex-end",
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            style={{
              width: "clamp(215px, 55vw, 290px)",
              height: "100%",
              background: "#ffffff",
              borderLeft: "2px solid var(--primary-accent)",
              padding: "1.1rem 1rem 1.4rem",
              boxShadow: "-12px 0 32px rgba(4, 67, 36, 0.18)",
              display: "flex",
              flexDirection: "column",
              gap: "0.95rem",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header Brand & Close Button */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: "0.75rem",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <img
                src="/logo.png"
                alt="Vishwaas"
                style={{ height: "34px", width: "auto", objectFit: "contain" }}
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                style={{
                  background: "#f1f6f2",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  width: "32px",
                  height: "32px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#044324",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation Links */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  textDecoration: "none",
                  color: "var(--text)",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  padding: "0.65rem 0.7rem",
                  borderRadius: "var(--radius-sm)",
                  background: pathname === "/" ? "var(--primary-accent-light)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.55rem",
                }}
              >
                <Home size={17} color="#044324" /> Home Directory
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setMegaMenuOpen(true);
                }}
                style={{
                  textDecoration: "none",
                  color: "var(--text)",
                  fontWeight: 700,
                  padding: "0.65rem 0.7rem",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                  width: "100%",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                  <LayoutGrid size={17} color="#044324" /> Categories
                </span>
                <ChevronDown size={15} color="#65a30d" />
              </button>

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textDecoration: "none",
                    color: "var(--primary)",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    padding: "0.65rem 0.7rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--primary-accent-light)",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.55rem",
                  }}
                >
                  <ShieldCheck size={17} /> Admin Portal
                </Link>
              )}

              {user?.role === "business" && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textDecoration: "none",
                    color: "#047857",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    padding: "0.65rem 0.7rem",
                    borderRadius: "var(--radius-sm)",
                    background: "#ecfdf5",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.55rem",
                  }}
                >
                  <LayoutDashboard size={17} /> Merchant Dashboard
                </Link>
              )}
            </div>

            {/* Menu Action CTAs */}
            <div
              style={{
                paddingTop: "0.75rem",
                borderTop: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
              }}
            >
              <a
                href={whatsAppListingHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-whatsapp"
                style={{
                  width: "100%",
                  textAlign: "center",
                  display: "flex",
                  justifyContent: "center",
                  fontSize: "0.82rem",
                  padding: "0.62rem 0.75rem",
                }}
              >
                <WhatsAppIcon size={15} /> List Business
              </a>

              {user ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-secondary"
                    style={{ textAlign: "center", fontSize: "0.84rem", padding: "0.55rem 0.75rem" }}
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="btn-secondary"
                    style={{ textAlign: "center", fontSize: "0.84rem", padding: "0.55rem 0.75rem" }}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary"
                  style={{ textAlign: "center", fontSize: "0.84rem", padding: "0.55rem 0.75rem" }}
                >
                  Merchant Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Categories Mega Menu ── */}
      <CategoriesMegaMenu
        isOpen={megaMenuOpen}
        onClose={() => setMegaMenuOpen(false)}
        selectedCity={selectedCity}
      />
    </>
  );
}
