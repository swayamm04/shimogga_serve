"use client";

import { useState } from "react";
import Link from "next/link";
import { leadAPI, businessAPI } from "@/lib/api";
import {
  Phone,
  MessageCircle,
  MapPin,
  Globe,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Send,
  ExternalLink,
  Check,
  Award,
} from "lucide-react";

interface BusinessDetailClientProps {
  business: any;
}

export default function BusinessDetailClient({ business }: BusinessDetailClientProps) {
  // Lead inquiry form state
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryService, setInquiryService] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySending, setInquirySending] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleTrackAction = (action: "call" | "whatsapp" | "website" | "directions") => {
    if (!business?._id) return;
    businessAPI.trackInteraction(business._id, action).catch(() => {});
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: business.name,
          text: `Contact ${business.name} in ${business.location?.area || "Shivamogga"}, Karnataka.`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business?._id || !inquiryName || !inquiryPhone || !inquiryMessage) return;

    setInquirySending(true);
    try {
      const res = await leadAPI.submit({
        businessId: business._id,
        customerName: inquiryName,
        customerPhone: inquiryPhone,
        customerEmail: inquiryEmail,
        serviceNeeded: inquiryService,
        message: inquiryMessage,
      });
      if (res.success) {
        setInquirySuccess(true);
        setInquiryName("");
        setInquiryPhone("");
        setInquiryEmail("");
        setInquiryService("");
        setInquiryMessage("");
      }
    } catch (err: any) {
      alert(err.message || "Failed to send inquiry");
    } finally {
      setInquirySending(false);
    }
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
          {business.isFeatured && (
            <div
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                background: "var(--primary-accent)",
                color: "#ffffff",
                fontWeight: 800,
                fontSize: "0.75rem",
                padding: "0.35rem 0.85rem",
                borderRadius: "var(--radius-full)",
                letterSpacing: "0.04em",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <Award size={13} /> TOP PARTNER
            </div>
          )}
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

          {/* Action Buttons */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center", width: "100%", maxWidth: "460px" }}>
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
              <MessageCircle size={16} /> WhatsApp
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
              onClick={handleShare}
              className="btn-secondary"
              style={{ padding: "0.65rem 0.85rem", fontSize: "0.85rem" }}
              title="Share listing"
            >
              {copiedLink ? <Check size={15} color="#059669" /> : <Share2 size={15} />}
              <span>{copiedLink ? "Copied!" : "Share"}</span>
            </button>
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

              {/* Services Offered */}
              {business.services && business.services.length > 0 && (
                <div style={{ marginTop: "1.75rem" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.75rem" }}>
                    Services Offered
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {business.services.map((service: string, index: number) => (
                      <span
                        key={index}
                        style={{
                          background: "var(--primary-accent-light)",
                          border: "1px solid var(--primary-accent-subtle)",
                          color: "var(--primary)",
                          padding: "0.4rem 0.85rem",
                          borderRadius: "var(--radius-full)",
                          fontSize: "0.83rem",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <CheckCircle2 size={13} color="#047857" /> {service}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Amenities */}
              {business.amenities && business.amenities.length > 0 && (
                <div style={{ marginTop: "1.5rem" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.75rem" }}>
                    Amenities &amp; Facilities
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {business.amenities.map((item: string, index: number) => (
                      <span
                        key={index}
                        style={{
                          background: "#ecfdf5",
                          color: "#047857",
                          border: "1px solid #a7f3d0",
                          padding: "0.35rem 0.75rem",
                          borderRadius: "var(--radius-full)",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                        }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Photo Gallery */}
            {business.media?.gallery && business.media.gallery.length > 0 && (
              <section style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary)", marginBottom: "1rem" }}>
                  Photos &amp; Facilities
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.85rem" }}>
                  {business.media.gallery.map((imgUrl: string, idx: number) => (
                    <div key={idx} style={{ height: "140px", borderRadius: "8px", overflow: "hidden", background: "var(--surface-alt)" }}>
                      <img
                        src={imgUrl}
                        alt={`${business.name} premises photo ${idx + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Direct Verification Guarantee Notice */}
            <section
              style={{
                background: "#ffffff",
                borderRadius: "var(--radius-md)",
                padding: "1.5rem",
                border: "1px solid var(--border)",
                display: "flex",
                gap: "1rem",
                alignItems: "flex-start",
                boxShadow: "var(--shadow-xs)",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  background: "var(--primary-accent-light)",
                  color: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  border: "1px solid var(--primary-accent-subtle)",
                }}
              >
                <ShieldCheck size={22} color="#044324" />
              </div>
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.25rem" }}>
                  Vishwaas Verified Listing Guarantee
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.55, margin: 0 }}>
                  This business is verified with physical presence in {business.location?.area || "Shivamogga"}, Karnataka. Call or WhatsApp the merchant directly for rates, appointments, and inquiries with zero platform fees.
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Sidebar */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Direct Inquiry Form */}
            <div style={{ background: "#ffffff", borderRadius: "var(--radius-md)", padding: "1.75rem", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.25rem" }}>
                Send Direct Message
              </h3>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "1.15rem" }}>
                Reach {business.name} directly for pricing, quotes, or service appointments.
              </p>

              {inquirySuccess ? (
                <div
                  style={{
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    padding: "1rem",
                    borderRadius: "var(--radius-sm)",
                    color: "#065f46",
                    fontSize: "0.85rem",
                    lineHeight: 1.55,
                  }}
                >
                  <b>Inquiry Submitted Successfully!</b> The merchant has received your request and will contact you directly at {inquiryPhone || "your phone number"}.
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div>
                    <label className="form-label">Your Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Suresh Gowda"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 94481 ..."
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Service or Requirement</label>
                    <input
                      type="text"
                      placeholder="e.g. Consultation, Rate Inquiry"
                      value={inquiryService}
                      onChange={(e) => setInquiryService(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Message / Question *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Mention your requirements, preferred timing, or questions..."
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      className="form-textarea"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={inquirySending}
                    className="btn-primary"
                    style={{ width: "100%", marginTop: "0.4rem" }}
                  >
                    <Send size={15} /> {inquirySending ? "Sending..." : "Submit Inquiry"}
                  </button>
                </form>
              )}
            </div>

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
    </div>
  );
}
