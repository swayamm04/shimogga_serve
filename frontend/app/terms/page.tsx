import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing the use of the Vishwaas verified local business directory.",
};

const sections = [
  {
    title: "Acceptance of Terms",
    content: "By accessing or utilizing the Vishwaas directory website, mobile interfaces, or merchant services, you agree to comply with and be bound by these Terms of Service. If you do not accept these terms, please do not use the directory.",
  },
  {
    title: "Nature of Directory Services",
    content: "Vishwaas is an independent local search and business information directory. We facilitate direct contact between residents and independent merchants, clinics, healthcare centers, restaurants, and repair technicians. Vishwaas is not an employer, partner, or agent of the listed service providers.",
  },
  {
    title: "Merchant Listing Responsibilities",
    content: "Merchants registering listings guarantee that all submitted contact numbers, addresses, license details, and claims are accurate, truthful, and represent an authentic physical establishment in Karnataka. Fraudulent representations or impersonation will lead to immediate listing termination without refund.",
  },
  {
    title: "Direct Customer-Merchant Transactions",
    content: "All agreements, quotes, guarantees, and payments for goods or services arranged through listings found on Vishwaas are solely between the consumer and the service provider. Vishwaas does not intermediate payments, charge transaction commissions, or act as an escrow agent.",
  },
  {
    title: "Directory Content and Accuracy Guidelines",
    content: "All listed information is provided for informational and contact purposes. Users and merchants are responsible for ensuring that all posted contact numbers, addresses, and business descriptions remain current and accurate.",
  },
  {
    title: "Governing Law and Dispute Resolution",
    content: "These terms are governed by the laws of India. Any legal dispute or proceeding arising out of the use of this directory shall be submitted to the exclusive jurisdiction of the courts located in Shivamogga, Karnataka, India.",
  },
];

export default function TermsPage() {
  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", paddingBottom: "5rem" }}>
      <section style={{ background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-darker) 100%)", color: "#ffffff", padding: "3.5rem 0", borderBottom: "1px solid rgba(132, 204, 22, 0.2)" }}>
        <div className="container" style={{ maxWidth: "860px", textAlign: "center" }}>
          <span style={{ fontSize: "0.8rem", color: "#84cc16", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            USER AGREEMENT
          </span>
          <h1 style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.2rem)", fontWeight: 800, marginTop: "0.4rem", color: "#ffffff" }}>
            Terms of Service
          </h1>
          <p style={{ color: "#d7e6dc", fontSize: "0.95rem", marginTop: "0.5rem" }}>
            Last revised: October 2026 • Governing Vishwaas Directory
          </p>
        </div>
      </section>

      <section style={{ padding: "3.5rem 0" }}>
        <div className="container" style={{ maxWidth: "860px" }}>
          <div style={{ background: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "2.5rem" }}>
            {sections.map((sec, idx) => (
              <div key={idx} style={{ marginBottom: idx === sections.length - 1 ? 0 : "2rem" }}>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#0f172a", marginBottom: "0.5rem" }}>
                  {idx + 1}. {sec.title}
                </h2>
                <p style={{ color: "#475569", fontSize: "0.9rem", lineHeight: 1.65 }}>
                  {sec.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
