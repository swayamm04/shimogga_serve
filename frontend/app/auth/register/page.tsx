"use client";

import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { ADMIN_WHATSAPP_NUMBER } from "@/data/cities";

export default function RegisterUserPage() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem 1.5rem" }}>
      <div style={{ maxWidth: "460px", width: "100%" }}>
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            padding: "2.25rem",
            boxShadow: "var(--shadow-md)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "12px",
              background: "var(--primary-accent-light)",
              color: "var(--primary)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "1rem",
              border: "1px solid var(--primary-accent-subtle)",
            }}
          >
            <ShieldCheck size={26} />
          </div>

          <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.45rem" }}>
            Admin-Provisioned Access Only
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
            Public self-registration is closed. Portal credentials for Admins and Merchants are created and assigned directly by the Vishwaas Super Admin.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <Link href="/auth/login" className="btn-primary" style={{ padding: "0.75rem 1.25rem", width: "100%" }}>
              Sign In with Assigned Credentials <ArrowRight size={16} />
            </Link>
            <a
              href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=Hello%20Super%20Admin%2C%20I%20would%20like%20to%20list%20my%20business%20on%20Vishwaas%20and%20receive%20login%20credentials`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{ padding: "0.75rem 1.25rem", width: "100%" }}
            >
              <WhatsAppIcon size={16} color="#047857" /> Request Onboarding via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
