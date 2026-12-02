"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Mail, MapPin, ShieldCheck, Heart } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { useCity } from "@/context/CityContext";
import { getWhatsAppListingUrl } from "@/data/cities";

export default function Footer() {
  const pathname = usePathname();
  const { selectedCity, setSelectedCity, cities } = useCity();
  const whatsAppListingHref = getWhatsAppListingUrl(selectedCity);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer
      style={{
        background: "var(--primary-darker)",
        color: "#a3c2af",
        paddingTop: "4rem",
        paddingBottom: "2.5rem",
        borderTop: "1px solid rgba(101, 163, 13, 0.2)",
      }}
    >
      <div className="container">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "2.5rem",
            marginBottom: "3.5rem",
          }}
        >
          {/* Brand & Mission Info */}
          <div>
            <div style={{ marginBottom: "1.1rem" }}>
              <Link href="/" style={{ display: "inline-block", background: "#ffffff", padding: "0.35rem 0.85rem", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}>
                <img
                  src="/logo.png"
                  alt="Vishwaas"
                  style={{ height: "46px", width: "auto", objectFit: "contain", display: "block" }}
                />
              </Link>
            </div>
            <p style={{ fontSize: "0.85rem", lineHeight: "1.65", color: "#87a895", marginBottom: "1.25rem" }}>
              Karnataka&apos;s verified local business and essential services directory covering{" "}
              {cities.length > 1
                ? `${selectedCity} and ${cities.length} configured Karnataka city hubs`
                : `${selectedCity} and local Karnataka hubs`}
              . Direct telephone and WhatsApp connectivity with verified physical store locations.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", fontSize: "0.82rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#cbe0d3" }}>
                <MapPin size={15} color="#84cc16" /> Kuvempu Road, Shivamogga &amp; Karnataka Hubs
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#cbe0d3" }}>
                <Phone size={15} color="#84cc16" /> Direct Directory Helpline &amp; WhatsApp
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#cbe0d3" }}>
                <Mail size={15} color="#84cc16" /> contact@shimogaservice.com
              </span>
            </div>
          </div>

          {/* Top Directories */}
          <div>
            <h4
              style={{
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 800,
                marginBottom: "1rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              TOP DIRECTORIES
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", fontSize: "0.85rem" }}>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=healthcare-hospitals#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Healthcare &amp; Hospitals
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=restaurants-cafes#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Restaurants &amp; Dining
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=home-services-repairs#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Home Repairs &amp; Electricians
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=automobile-garages#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Automobile &amp; Garages
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=education-coaching#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Education &amp; Coaching
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=beauty-salon-spa#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Salons &amp; Wellness Spas
              </Link>
              <Link
                href={`/?city=${encodeURIComponent(selectedCity)}&category=real-estate-builders#businesses`}
                style={{ color: "#a3c2af", textDecoration: "none", transition: "color 0.15s ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Real Estate &amp; Contractors
              </Link>
            </div>
          </div>

          {/* Business Merchants & Onboarding */}
          <div>
            <h4
              style={{
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 800,
                marginBottom: "1rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              FOR BUSINESS OWNERS
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", fontSize: "0.85rem" }}>
              <a
                href={whatsAppListingHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "#84cc16",
                  fontWeight: 700,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  background: "rgba(101, 163, 13, 0.12)",
                  padding: "0.35rem 0.65rem",
                  borderRadius: "6px",
                  border: "1px solid rgba(132, 204, 22, 0.25)",
                }}
              >
                <WhatsAppIcon size={15} color="#84cc16" /> List Business (WhatsApp)
              </a>
              <Link
                href="/auth/login"
                style={{ color: "#a3c2af", textDecoration: "none" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Merchant Account Login
              </Link>
              <Link
                href="/dashboard"
                style={{ color: "#a3c2af", textDecoration: "none" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Visitor &amp; Leads Tracker
              </Link>
              <Link
                href="/partners"
                style={{ color: "#a3c2af", textDecoration: "none" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Merchant Partnership Program
              </Link>
              <Link
                href="/admin"
                style={{ color: "#a3c2af", textDecoration: "none" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#84cc16")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a3c2af")}
              >
                Directory Admin Portal
              </Link>
            </div>
          </div>

          {/* Multi-City Coverage Index */}
          <div>
            <h4
              style={{
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 800,
                marginBottom: "1rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              KARNATAKA CITY HUBS
            </h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {cities.length === 0 ? (
                <span style={{ fontSize: "0.78rem", color: "#87a895" }}>
                  No cities added yet.
                </span>
              ) : (
                cities.map((c) => {
                  const isActive = selectedCity === c.name;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCity(c.name)}
                      suppressHydrationWarning
                      style={{
                        fontSize: "0.76rem",
                        padding: "0.3rem 0.6rem",
                        background: isActive ? "var(--primary-accent)" : "rgba(255, 255, 255, 0.06)",
                        borderRadius: "6px",
                        color: isActive ? "#ffffff" : "#cbe0d3",
                        border: isActive ? "1px solid var(--primary-accent-bright)" : "1px solid rgba(255, 255, 255, 0.1)",
                        cursor: "pointer",
                        fontWeight: isActive ? 800 : 500,
                        transition: "all 0.15s ease",
                      }}
                      title={`View directory for ${c.name}`}
                    >
                      {c.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            paddingTop: "1.75rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            fontSize: "0.8rem",
            color: "#749682",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <ShieldCheck size={16} color="#84cc16" />
            <span>&copy; {new Date().getFullYear()} Vishwaas Verified Directory. Karnataka Local Business Network.</span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem" }}>
            <Link href="/#about" style={{ color: "#749682", textDecoration: "none" }}>
              About Vishwaas
            </Link>
            <Link href="/safety" style={{ color: "#749682", textDecoration: "none" }}>
              Safety &amp; Trust
            </Link>
            <Link href="/partners" style={{ color: "#749682", textDecoration: "none" }}>
              Partners
            </Link>
            <Link href="/careers" style={{ color: "#749682", textDecoration: "none" }}>
              Careers
            </Link>
            <Link href="/privacy" style={{ color: "#749682", textDecoration: "none" }}>
              Privacy Policy
            </Link>
            <Link href="/terms" style={{ color: "#749682", textDecoration: "none" }}>
              Terms of Use
            </Link>
            <Link href="/data-deletion" style={{ color: "#749682", textDecoration: "none" }}>
              Data Deletion
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
