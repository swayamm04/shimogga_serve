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
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import CategoriesMegaMenu from "@/components/CategoriesMegaMenu";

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

          <div
            className="desktop-only"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              fontSize: "0.75rem",
              color: "#a4c4b0",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <ShieldCheck size={13} color="#84cc16" /> Verified Directory
            </span>
            <a
              href={whatsAppListingHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#84cc16", textDecoration: "none", fontWeight: 700 }}
            >
              Support: WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* ── Main Sticky Header ── */}
      <header className={`navbar${scrolled ? " scrolled" : ""}`}>
        <div className="container navbar-inner">
          {/* Brand Logo with Karnataka City Tag */}
          <Link href="/" className="navbar-brand">
            <img
              src="/logo.png"
              alt="Vishwaas - Verified Local Services"
              className="navbar-brand-logo"
            />
            <div
              className="desktop-only"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.22rem 0.65rem",
                background: "var(--primary-accent-light)",
                border: "1px solid var(--primary-accent-subtle)",
                borderRadius: "var(--radius-full)",
                fontSize: "0.72rem",
                fontWeight: 800,
                color: "var(--primary)",
                letterSpacing: "0.02em",
              }}
            >
              <span className="pulse-dot" />
              <span>{selectedCity}</span>
            </div>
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
            {/* Quick City Dropdown Pill */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.35rem 0.75rem",
                borderRadius: "var(--radius-full)",
                border: "1.5px solid var(--border-strong)",
                background: "var(--surface)",
                fontSize: "0.82rem",
                color: "var(--text-secondary)",
                fontWeight: 700,
                boxShadow: "var(--shadow-xs)",
              }}
            >
              <MapPin size={14} color="#65a30d" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                suppressHydrationWarning
                style={{
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  color: "var(--primary)",
                  cursor: "pointer",
                }}
                title="Change City"
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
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
                    <MessageCircle size={15} /> + Add Business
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
                {/* Public Add Business Button in Vibrant Vishwaas Lime */}
                <a
                  href={whatsAppListingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{
                    padding: "0.5rem 0.95rem",
                    fontSize: "0.85rem",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                  title="Connect via WhatsApp to list your business"
                >
                  <MessageCircle size={15} />
                  <span className="desktop-only">+ Add Business</span>
                  <span className="mobile-only">List</span>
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

      {/* ── Mobile Navigation Drawer ── */}
      {mobileMenuOpen && (
        <div
          style={{
            position: "fixed",
            top: "4rem",
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(4, 67, 36, 0.4)",
            backdropFilter: "blur(6px)",
            zIndex: 99,
            display: "flex",
            flexDirection: "column",
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderBottom: "2px solid var(--primary-accent)",
              padding: "1.25rem 1.5rem 1.75rem",
              boxShadow: "var(--shadow-lg)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header Brand & Active City */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "0.75rem", borderBottom: "1px solid var(--border)" }}>
              <img
                src="/logo.png"
                alt="Vishwaas"
                style={{ height: "34px", width: "auto", objectFit: "contain" }}
              />
              <span
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  color: "var(--primary)",
                  background: "var(--primary-accent-light)",
                  padding: "0.2rem 0.6rem",
                  borderRadius: "var(--radius-full)",
                }}
              >
                {selectedCity}
              </span>
            </div>

            {/* City Selector */}
            <div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700, display: "block", marginBottom: "0.4rem" }}>
                Select Karnataka City:
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem" }}>
                {cities.slice(0, 8).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCity(c.name);
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      padding: "0.5rem 0.65rem",
                      borderRadius: "var(--radius-sm)",
                      border: selectedCity === c.name ? "1.5px solid var(--primary)" : "1px solid var(--border)",
                      background: selectedCity === c.name ? "var(--primary-accent-light)" : "var(--surface)",
                      color: selectedCity === c.name ? "var(--primary)" : "var(--text-secondary)",
                      fontSize: "0.82rem",
                      fontWeight: selectedCity === c.name ? 800 : 600,
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation links */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  textDecoration: "none",
                  color: "var(--text)",
                  fontWeight: 700,
                  padding: "0.6rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  background: pathname === "/" ? "var(--primary-accent-light)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <Home size={18} color="#044324" /> Home Directory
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
                  padding: "0.6rem 0.75rem",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  width: "100%",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <LayoutGrid size={18} color="#044324" /> Browse Categories
                </span>
                <ChevronDown size={16} color="#65a30d" />
              </button>

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textDecoration: "none",
                    color: "var(--primary)",
                    fontWeight: 700,
                    padding: "0.6rem 0.75rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--primary-accent-light)",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <ShieldCheck size={18} /> Admin Portal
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
                    padding: "0.6rem 0.75rem",
                    borderRadius: "var(--radius-sm)",
                    background: "#ecfdf5",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <LayoutDashboard size={18} /> Merchant Dashboard
                </Link>
              )}
            </div>

            {/* CTAs */}
            <div style={{ paddingTop: "0.75rem", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <a
                href={whatsAppListingHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-whatsapp"
                style={{ width: "100%", textAlign: "center", display: "flex", justifyContent: "center" }}
              >
                <MessageCircle size={16} /> List Business via WhatsApp
              </a>

              {user ? (
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-secondary"
                    style={{ flex: 1, textAlign: "center" }}
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="btn-secondary"
                    style={{ padding: "0.5rem 0.85rem" }}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary"
                  style={{ textAlign: "center" }}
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
