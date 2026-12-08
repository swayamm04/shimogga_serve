"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { localBrandAPI } from "@/lib/api";
import { useCity } from "@/context/CityContext";

export interface LocalBrandItem {
  _id: string;
  name: string;
  logo: string;
  linkUrl?: string;
}

export default function LocalBrandsMarquee() {
  const { selectedCity } = useCity();
  const [brands, setBrands] = useState<LocalBrandItem[]>([]);

  useEffect(() => {
    let active = true;
    localBrandAPI
      .getAll(selectedCity)
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setBrands(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedCity]);

  if (brands.length === 0) return null;

  const roundDurationSeconds = Math.max(14, Math.round(brands.length * 2.6 + 8));

  const renderCardContent = (brand: LocalBrandItem) => (
    <div className="local-brand-card-inner">
      <div className="local-brand-logo-wrap">
        <img src={brand.logo} alt={brand.name} className="local-brand-logo" />
      </div>
      <div className="local-brand-name">{brand.name}</div>
    </div>
  );

  return (
    <section
      aria-label="Local Brands"
      style={{
        marginTop: "0.25rem",
        overflow: "hidden",
        width: "100%",
      }}
    >
      <div className="local-brands-marquee-viewport">
        <div
          className="local-brands-marquee-track"
          style={{
            animationDuration: `${roundDurationSeconds}s`,
            animationDelay: "-3.5s",
          }}
        >
          {brands.map((brand, idx) => {
            const target = (brand.linkUrl || "").trim();
            const key = `${brand._id}-${idx}`;

            if (!target) {
              return (
                <div key={key} className="local-brand-card" style={{ cursor: "default" }}>
                  {renderCardContent(brand)}
                </div>
              );
            }

            if (target.startsWith("http://") || target.startsWith("https://")) {
              return (
                <a
                  key={key}
                  href={target}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="local-brand-card"
                  title={brand.name}
                >
                  {renderCardContent(brand)}
                </a>
              );
            }

            return (
              <Link key={key} href={target} className="local-brand-card" title={brand.name}>
                {renderCardContent(brand)}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
