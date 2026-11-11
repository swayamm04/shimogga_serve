"use client";

import { Service } from "@/data/services";
import CategoryIcon from "./CategoryIcon";

interface ServiceCardProps {
  service: Service;
  accentColor?: string;
  delay?: number;
}

export default function ServiceCard({ service, accentColor = "#044324", delay = 0 }: ServiceCardProps) {
  return (
    <div
      className="card"
      style={{
        padding: "1.35rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        {/* Badges */}
        {(service.popular || service.isNew) && (
          <div style={{ display: "flex", gap: "0.35rem", marginBottom: "0.6rem" }}>
            {service.popular && <span className="badge-sponsor">Popular</span>}
            {service.isNew && <span className="badge-verified">New</span>}
          </div>
        )}

        {/* Icon */}
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            background: "var(--primary-accent-light)",
            color: "var(--primary)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "0.75rem",
            border: "1px solid var(--primary-accent-subtle)",
          }}
        >
          <CategoryIcon name={service.name} iconName={service.iconName} size={20} color="#044324" />
        </div>

        {/* Name */}
        <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text)", marginBottom: "0.3rem" }}>
          {service.name}
        </h3>

        {/* Description */}
        <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", lineHeight: 1.55, marginBottom: "1.1rem" }}>
          {service.description}
        </p>
      </div>

      {/* Footer row */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: "0.75rem",
            borderBottom: "1px solid var(--border)",
            marginBottom: "0.85rem",
            fontSize: "0.85rem",
          }}
        >
          <div>
            <div style={{ fontWeight: 800, color: "var(--primary)", fontSize: "1rem" }}>{service.price}</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>starting estimate</div>
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", fontWeight: 600 }}>
            {service.duration}
          </div>
        </div>

        {/* Action button */}
        <button
          className="btn-primary"
          style={{ width: "100%", padding: "0.6rem", fontSize: "0.88rem" }}
        >
          Direct Contact
        </button>
      </div>
    </div>
  );
}
