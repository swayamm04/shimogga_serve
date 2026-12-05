"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Mail, MapPin, ShieldCheck } from "lucide-react";
import { useCity } from "@/context/CityContext";

export default function Footer() {
  const pathname = usePathname();
  const { selectedCity, cities } = useCity();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer
      style={{
        background: "var(--primary-darker)",
        color: "#a3c2af",
        paddingTop: "1.25rem",
        paddingBottom: "1rem",
        borderTop: "1px solid rgba(101, 163, 13, 0.2)",
      }}
    >
      <div className="container">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem 2rem",
            marginBottom: "0.95rem",
          }}
        >
          {/* Brand & Mission Info */}
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.95rem", flex: "1 1 360px", minWidth: 0 }}>
            <Link href="/" style={{ display: "inline-block", background: "#ffffff", padding: "0.3rem 0.7rem", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.2)", flexShrink: 0 }}>
              <img
                src="/logo.png"
                alt="Vishwaas"
                style={{ height: "36px", width: "auto", objectFit: "contain", display: "block" }}
              />
            </Link>
            <p style={{ fontSize: "0.8rem", lineHeight: "1.45", color: "#87a895", margin: 0, maxWidth: "460px" }}>
              Karnataka&apos;s verified local business and essential services directory across cities and local hubs. Direct telephone and WhatsApp connectivity with verified physical store locations.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem 1.25rem", fontSize: "0.78rem" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#cbe0d3" }}>
              <MapPin size={14} color="#84cc16" /> Kuvempu Road, Shivamogga
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#cbe0d3" }}>
              <Phone size={14} color="#84cc16" /> Helpline &amp; WhatsApp
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#cbe0d3" }}>
              <Mail size={14} color="#84cc16" /> contact@shimogaservice.com
            </span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            paddingTop: "0.85rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
            fontSize: "0.76rem",
            color: "#749682",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <ShieldCheck size={15} color="#84cc16" />
            <span>&copy; {new Date().getFullYear()} Vishwaas Verified Directory. Karnataka Local Business Network.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
