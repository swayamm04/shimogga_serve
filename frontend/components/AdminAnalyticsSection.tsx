"use client";

import React, { useMemo, useRef, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import CustomSelect from "@/components/CustomSelect";
import {
  Calendar,
  Download,
  IndianRupee,
  Building2,
  CheckCircle2,
  MapPin,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import {
  getBusinessRegisteredDate,
  getEffectiveSubscriptionStatus,
  svgElementToPngDataUrl,
  toIsoDateInput,
} from "@/lib/adminAnalyticsUtils";

interface AdminAnalyticsSectionProps {
  businesses: any[];
  cities: { id?: string; name: string }[];
}

type PeriodKey =
  | "this_week"
  | "this_month"
  | "this_quarter"
  | "this_year"
  | "all_years"
  | "custom";

interface TimeBucket {
  key: string;
  label: string;
  revenue: number;
  count: number;
}

const CHART_COLORS = [
  "#044324",
  "#65a30d",
  "#059669",
  "#0ea5e9",
  "#d97706",
  "#84cc16",
  "#64748b",
  "#0f766e",
];

function buildSmoothLinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function formatCompactInr(val: number): string {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
  return `₹${Math.round(val)}`;
}

export default function AdminAnalyticsSection({
  businesses,
  cities,
}: AdminAnalyticsSectionProps) {
  const [cityFilter, setCityFilter] = useState("all");
  const [period, setPeriod] = useState<PeriodKey>("this_year");
  const [customFrom, setCustomFrom] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 2);
    return toIsoDateInput(d);
  });
  const [customTo, setCustomTo] = useState(() => toIsoDateInput(new Date()));
  const [hoveredLineIdx, setHoveredLineIdx] = useState<number | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const revenueSvgRef = useRef<SVGSVGElement | null>(null);
  const donutSvgRef = useRef<SVGSVGElement | null>(null);
  const subsBarSvgRef = useRef<SVGSVGElement | null>(null);

  const cityOptions = useMemo(() => {
    const unique = new Set<string>();
    cities.forEach((c) => {
      if (c.name) unique.add(c.name.trim());
    });
    businesses.forEach((b) => {
      const city = String(b?.location?.city || "").trim();
      if (city) unique.add(city);
    });
    return [
      { value: "all", label: "All Cities (Overall)" },
      ...Array.from(unique)
        .sort((a, b) => a.localeCompare(b))
        .map((c) => ({ value: c, label: c })),
    ];
  }, [cities, businesses]);

  // Compute time window bounds based on selected Period
  const dateRangeBounds = useMemo(() => {
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (period === "this_week") {
      const start = new Date(endOfToday);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    if (period === "this_month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { start, end };
    }
    if (period === "this_quarter") {
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      const start = new Date(now.getFullYear(), qStartMonth, 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), qStartMonth + 3, 0, 23, 59, 59, 999);
      return { start, end };
    }
    if (period === "this_year") {
      const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start, end };
    }
    if (period === "custom") {
      const start = customFrom ? new Date(`${customFrom}T00:00:00`) : new Date(now.getFullYear(), 0, 1);
      const end = customTo ? new Date(`${customTo}T23:59:59.999`) : endOfToday;
      return { start, end };
    }
    return { start: null, end: null };
  }, [period, customFrom, customTo]);

  // Businesses filtered by Date Range ONLY (for Top Cities leaderboard across cities)
  const periodBusinessesAllCities = useMemo(() => {
    return businesses.filter((b) => {
      const d = getBusinessRegisteredDate(b).getTime();
      if (dateRangeBounds.start && d < dateRangeBounds.start.getTime()) return false;
      if (dateRangeBounds.end && d > dateRangeBounds.end.getTime()) return false;
      return true;
    });
  }, [businesses, dateRangeBounds]);

  // Businesses filtered by BOTH Date Range AND City Filter (powers KPI cards, Line, Bar, Donut)
  const filteredBusinesses = useMemo(() => {
    if (cityFilter === "all") return periodBusinessesAllCities;
    const target = cityFilter.toLowerCase();
    return periodBusinessesAllCities.filter(
      (b) => String(b?.location?.city || "").trim().toLowerCase() === target
    );
  }, [periodBusinessesAllCities, cityFilter]);

  // Top KPI Metrics
  const kpis = useMemo(() => {
    const totalRevenue = filteredBusinesses.reduce(
      (sum, b) => sum + (Number(b?.subscription?.amount) || 0),
      0
    );
    const totalBusinesses = filteredBusinesses.length;
    const activeCount = filteredBusinesses.filter(
      (b) => getEffectiveSubscriptionStatus(b) === "active"
    ).length;
    const activePct = totalBusinesses > 0 ? Math.round((activeCount / totalBusinesses) * 100) : 0;
    const distinctCities = new Set(
      filteredBusinesses.map((b) => String(b?.location?.city || "").trim()).filter(Boolean)
    ).size;
    const distinctCategories = new Set(
      filteredBusinesses.map((b) => String(b?.categoryName || "").trim()).filter(Boolean)
    ).size;

    return {
      totalRevenue,
      totalBusinesses,
      activeCount,
      activePct,
      distinctCities,
      distinctCategories,
    };
  }, [filteredBusinesses]);

  // Time Series Buckets for Line Plot (Revenue) & Bar Chart (Subscriptions Count)
  const timeBuckets: TimeBucket[] = useMemo(() => {
    const now = new Date();
    const monthsShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    if (period === "this_week") {
      const buckets: TimeBucket[] = [];
      for (let offset = 6; offset >= 0; offset--) {
        const dt = new Date(now);
        dt.setDate(dt.getDate() - offset);
        const key = toIsoDateInput(dt);
        const label = dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
        buckets.push({ key, label, revenue: 0, count: 0 });
      }
      filteredBusinesses.forEach((b) => {
        const key = toIsoDateInput(getBusinessRegisteredDate(b));
        const match = buckets.find((x) => x.key === key);
        if (match) {
          match.count += 1;
          match.revenue += Number(b?.subscription?.amount) || 0;
        }
      });
      return buckets;
    }

    if (period === "this_month") {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const weekCount = Math.ceil(daysInMonth / 7);
      const buckets: TimeBucket[] = Array.from({ length: weekCount }, (_, i) => ({
        key: `w-${i + 1}`,
        label: `Week ${i + 1}`,
        revenue: 0,
        count: 0,
      }));
      filteredBusinesses.forEach((b) => {
        const dt = getBusinessRegisteredDate(b);
        const weekIdx = Math.min(weekCount - 1, Math.floor((dt.getDate() - 1) / 7));
        buckets[weekIdx].count += 1;
        buckets[weekIdx].revenue += Number(b?.subscription?.amount) || 0;
      });
      return buckets;
    }

    if (period === "this_quarter") {
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      const buckets: TimeBucket[] = [0, 1, 2].map((offset) => {
        const m = qStartMonth + offset;
        return { key: `m-${m}`, label: monthsShort[m], revenue: 0, count: 0 };
      });
      filteredBusinesses.forEach((b) => {
        const m = getBusinessRegisteredDate(b).getMonth();
        const match = buckets.find((x) => x.key === `m-${m}`);
        if (match) {
          match.count += 1;
          match.revenue += Number(b?.subscription?.amount) || 0;
        }
      });
      return buckets;
    }

    if (period === "all_years") {
      const yearMap = new Map<number, TimeBucket>();
      const curYear = now.getFullYear();
      yearMap.set(curYear, { key: String(curYear), label: String(curYear), revenue: 0, count: 0 });
      filteredBusinesses.forEach((b) => {
        const yr = getBusinessRegisteredDate(b).getFullYear();
        if (!yearMap.has(yr)) {
          yearMap.set(yr, { key: String(yr), label: String(yr), revenue: 0, count: 0 });
        }
        const entry = yearMap.get(yr)!;
        entry.count += 1;
        entry.revenue += Number(b?.subscription?.amount) || 0;
      });
      return Array.from(yearMap.values()).sort((a, b) => Number(a.key) - Number(b.key));
    }

    if (period === "custom" && dateRangeBounds.start && dateRangeBounds.end) {
      const diffDays = Math.max(
        1,
        Math.ceil((dateRangeBounds.end.getTime() - dateRangeBounds.start.getTime()) / (24 * 60 * 60 * 1000))
      );
      if (diffDays <= 21) {
        const map = new Map<string, TimeBucket>();
        const cursor = new Date(dateRangeBounds.start);
        while (cursor <= dateRangeBounds.end) {
          const k = toIsoDateInput(cursor);
          const lbl = `${cursor.getDate()} ${monthsShort[cursor.getMonth()]}`;
          map.set(k, { key: k, label: lbl, revenue: 0, count: 0 });
          cursor.setDate(cursor.getDate() + 1);
        }
        filteredBusinesses.forEach((b) => {
          const k = toIsoDateInput(getBusinessRegisteredDate(b));
          const entry = map.get(k);
          if (entry) {
            entry.count += 1;
            entry.revenue += Number(b?.subscription?.amount) || 0;
          }
        });
        return Array.from(map.values());
      }
      // Monthly buckets across custom date window
      const map = new Map<string, TimeBucket>();
      const cursor = new Date(dateRangeBounds.start.getFullYear(), dateRangeBounds.start.getMonth(), 1);
      const endYM = new Date(dateRangeBounds.end.getFullYear(), dateRangeBounds.end.getMonth(), 1);
      while (cursor <= endYM) {
        const k = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
        const lbl = `${monthsShort[cursor.getMonth()]} ${String(cursor.getFullYear()).slice(2)}`;
        map.set(k, { key: k, label: lbl, revenue: 0, count: 0 });
        cursor.setMonth(cursor.getMonth() + 1);
      }
      filteredBusinesses.forEach((b) => {
        const dt = getBusinessRegisteredDate(b);
        const k = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
        const entry = map.get(k);
        if (entry) {
          entry.count += 1;
          entry.revenue += Number(b?.subscription?.amount) || 0;
        }
      });
      return Array.from(map.values());
    }

    // Default: This Year (Jan - Dec of current year)
    const buckets: TimeBucket[] = monthsShort.map((lbl, idx) => ({
      key: `m-${idx}`,
      label: lbl,
      revenue: 0,
      count: 0,
    }));
    filteredBusinesses.forEach((b) => {
      const m = getBusinessRegisteredDate(b).getMonth();
      buckets[m].count += 1;
      buckets[m].revenue += Number(b?.subscription?.amount) || 0;
    });
    return buckets;
  }, [filteredBusinesses, period, dateRangeBounds]);

  // Category Distribution for Donut Chart
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { name: string; count: number; revenue: number }>();
    filteredBusinesses.forEach((b) => {
      const cat = String(b?.categoryName || "Other Services").trim();
      const prev = map.get(cat) || { name: cat, count: 0, revenue: 0 };
      prev.count += 1;
      prev.revenue += Number(b?.subscription?.amount) || 0;
      map.set(cat, prev);
    });
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
      .slice(0, 7);
  }, [filteredBusinesses]);

  // Top Cities Ranking (uses periodBusinessesAllCities so admin can always see & click top cities cleanly)
  const topCitiesRanking = useMemo(() => {
    const map = new Map<string, { city: string; count: number; revenue: number }>();
    periodBusinessesAllCities.forEach((b) => {
      const city = String(b?.location?.city || "Other").trim();
      const prev = map.get(city) || { city, count: 0, revenue: 0 };
      prev.count += 1;
      prev.revenue += Number(b?.subscription?.amount) || 0;
      map.set(city, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count || b.revenue - a.revenue);
  }, [periodBusinessesAllCities]);

  // Line Chart Coordinate Math
  const lineChartGeometry = useMemo(() => {
    const W = 600;
    const H = 220;
    const padL = 56;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxRev = Math.max(1000, ...timeBuckets.map((b) => b.revenue));
    const stepCount = Math.max(1, timeBuckets.length - 1);

    const points = timeBuckets.map((b, idx) => {
      const x = timeBuckets.length === 1 ? padL + plotW / 2 : padL + (idx / stepCount) * plotW;
      const y = padT + plotH - (b.revenue / maxRev) * plotH;
      return { ...b, x, y };
    });

    const linePath = buildSmoothLinePath(points);
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : "";

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      y: padT + plotH - ratio * plotH,
      label: formatCompactInr(maxRev * ratio),
    }));

    return { W, H, padL, padR, padT, padB, plotH, points, linePath, areaPath, yTicks };
  }, [timeBuckets]);

  // Subscriptions Bar Chart Coordinate Math
  const barChartGeometry = useMemo(() => {
    const W = 540;
    const H = 220;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxCount = Math.max(2, ...timeBuckets.map((b) => b.count));
    const slotW = plotW / Math.max(1, timeBuckets.length);
    const barW = Math.min(34, Math.max(10, slotW * 0.56));

    const bars = timeBuckets.map((b, idx) => {
      const h = (b.count / maxCount) * plotH;
      const x = padL + idx * slotW + (slotW - barW) / 2;
      const y = padT + plotH - h;
      return { ...b, x, y, w: barW, h };
    });

    const yTicks = [0, 0.5, 1].map((ratio) => ({
      y: padT + plotH - ratio * plotH,
      label: String(Math.round(maxCount * ratio)),
    }));

    return { W, H, padL, padR, padT, padB, plotH, bars, yTicks };
  }, [timeBuckets]);

  // Donut Ring Math
  const donutSegments = useMemo(() => {
    const total = categoryBreakdown.reduce((s, c) => s + c.count, 0) || 1;
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return categoryBreakdown.map((item, idx) => {
      const pct = item.count / total;
      const dash = pct * circumference;
      const seg = {
        ...item,
        pct: Math.round(pct * 100),
        color: CHART_COLORS[idx % CHART_COLORS.length],
        dasharray: `${dash} ${circumference - dash}`,
        dashoffset: -offset,
      };
      offset += dash;
      return seg;
    });
  }, [categoryBreakdown]);

  // Export Whole Analytics Page to Multi-Section PDF (KPIs + Rasterized SVG Charts + Tables)
  const handleExportWholePagePdf = async () => {
    setExportingPdf(true);
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();

      // Header Banner
      doc.setFillColor(4, 67, 36);
      doc.rect(0, 0, pageW, 64, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text("Vishwaas — Platform Analytics Report", 28, 28);
      doc.setFontSize(9.5);
      const cityLbl = cityFilter === "all" ? "City: All Cities (Overall)" : `City: ${cityFilter}`;
      const periodLblMap: Record<PeriodKey, string> = {
        this_week: "This Week",
        this_month: "This Month",
        this_quarter: "This Quarter",
        this_year: "This Year",
        all_years: "All Years",
        custom: `${customFrom} to ${customTo}`,
      };
      doc.text(`${cityLbl}   |   Period: ${periodLblMap[period]}   |   Generated: ${toIsoDateInput(new Date())}`, 28, 46);

      // KPI Summary Strip Table
      autoTable(doc, {
        startY: 78,
        head: [["Total Revenue", "Subscriptions / Businesses", "Active Listings", "Coverage"]],
        body: [[
          `INR ${kpis.totalRevenue.toLocaleString("en-IN")}`,
          String(kpis.totalBusinesses),
          `${kpis.activeCount} (${kpis.activePct}%)`,
          `${kpis.distinctCities} Cities • ${kpis.distinctCategories} Categories`,
        ]],
        headStyles: { fillColor: [4, 67, 36], fontSize: 9 },
        bodyStyles: { fontSize: 10, fontStyle: "bold" },
        margin: { left: 28, right: 28 },
      });

      const afterKpiY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 14 : 138;

      // Render SVG Charts into high-DPI PNG images
      const [lineImg, donutImg, barImg] = await Promise.all([
        svgElementToPngDataUrl(revenueSvgRef.current, 600, 220),
        svgElementToPngDataUrl(donutSvgRef.current, 160, 160),
        svgElementToPngDataUrl(subsBarSvgRef.current, 540, 220),
      ]);

      let cursorY = afterKpiY;
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text("Revenue Trend (INR) & Category Share", 28, cursorY);
      cursorY += 8;

      if (lineImg) {
        doc.addImage(lineImg, "PNG", 28, cursorY, 355, 130);
      }
      if (donutImg) {
        doc.addImage(donutImg, "PNG", 415, cursorY + 4, 120, 120);
      }
      cursorY += 144;

      doc.setFontSize(11);
      doc.text("Business Subscriptions Volume Trend", 28, cursorY);
      cursorY += 8;
      if (barImg) {
        doc.addImage(barImg, "PNG", 28, cursorY, pageW - 56, 136);
      }
      cursorY += 150;

      // Top Cities & Period Data Tables
      autoTable(doc, {
        startY: cursorY,
        head: [["Period", "Businesses Added", "Revenue (INR)"]],
        body: timeBuckets.map((t) => [
          t.label,
          String(t.count),
          `INR ${t.revenue.toLocaleString("en-IN")}`,
        ]),
        headStyles: { fillColor: [4, 67, 36], fontSize: 8.5 },
        bodyStyles: { fontSize: 8 },
        margin: { left: 28, right: 28 },
      });

      const afterPeriodsY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 16 : cursorY + 120;
      autoTable(doc, {
        startY: afterPeriodsY,
        head: [["Rank", "City", "Businesses Listed", "Revenue (INR)"]],
        body: topCitiesRanking.map((c, idx) => [
          `#${idx + 1}`,
          c.city,
          String(c.count),
          `INR ${c.revenue.toLocaleString("en-IN")}`,
        ]),
        headStyles: { fillColor: [101, 163, 13], fontSize: 8.5 },
        bodyStyles: { fontSize: 8 },
        margin: { left: 28, right: 28 },
      });

      doc.save(
        `vishwaas-analytics-${cityFilter === "all" ? "all-cities" : cityFilter.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.pdf`
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const periodOptions = [
    { value: "this_week", label: "This Week" },
    { value: "this_month", label: "This Month" },
    { value: "this_quarter", label: "This Quarter" },
    { value: "this_year", label: "This Year" },
    { value: "all_years", label: "Yearly (All Time)" },
    { value: "custom", label: "Custom Range" },
  ];

  const maxCityCount = Math.max(1, ...topCitiesRanking.map((c) => c.count));
  const chartAnimKey = `${cityFilter}-${period}-${customFrom}-${customTo}-${filteredBusinesses.length}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
      {/* Top Toolbar: Title + City Filter + Time Period Filter + Whole-Page Export PDF */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "0.9rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.25rem" }}>
            Analytics
          </h2>
          <p style={{ fontSize: "0.84rem", color: "#64748b", margin: 0 }}>
            Track revenue trends, business subscriptions, and city-wise performance.
          </p>
        </div>

        <div className="admin-analytics-controls">
          <div style={{ minWidth: "175px" }}>
            <CustomSelect
              value={cityFilter}
              onChange={setCityFilter}
              options={cityOptions}
              leftIcon={<MapPin size={14} color="#65a30d" />}
            />
          </div>

          <div style={{ minWidth: "158px" }}>
            <CustomSelect
              value={period}
              onChange={(val) => setPeriod(val as PeriodKey)}
              options={periodOptions}
              leftIcon={<Calendar size={14} color="#044324" />}
            />
          </div>

          {period === "custom" && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                style={{
                  padding: "0.46rem 0.55rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: "7px",
                  fontSize: "0.78rem",
                  background: "#ffffff",
                }}
              />
              <span style={{ color: "#64748b", fontWeight: 700 }}>-</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                style={{
                  padding: "0.46rem 0.55rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: "7px",
                  fontSize: "0.78rem",
                  background: "#ffffff",
                }}
              />
            </div>
          )}

          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleExportWholePagePdf}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: "0.52rem 1rem",
              borderRadius: "8px",
              background: "#044324",
              color: "#ffffff",
              border: "none",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: exportingPdf ? "not-allowed" : "pointer",
              opacity: exportingPdf ? 0.75 : 1,
              boxShadow: "0 2px 6px rgba(4, 67, 36, 0.22)",
            }}
          >
            <Download size={14} />
            {exportingPdf ? "Exporting PDF..." : "Export PDF"}
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="admin-reports-kpi-grid">
        <div className="admin-analytics-kpi">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.55rem" }}>
            <div className="admin-analytics-icon" style={{ background: "#ecfdf5", color: "#044324" }}>
              <IndianRupee size={16} />
            </div>
            <span className="admin-analytics-pill">
              <TrendingUp size={11} /> {cityFilter === "all" ? "Overall" : cityFilter}
            </span>
          </div>
          <div style={{ fontSize: "1.38rem", fontWeight: 800, color: "#0f172a" }}>
            &#8377;{kpis.totalRevenue.toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>Total Revenue</div>
        </div>

        <div className="admin-analytics-kpi">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.55rem" }}>
            <div className="admin-analytics-icon" style={{ background: "#f7fee7", color: "#4d7c0f" }}>
              <Building2 size={16} />
            </div>
            <span className="admin-analytics-pill">Subscribed</span>
          </div>
          <div style={{ fontSize: "1.38rem", fontWeight: 800, color: "#0f172a" }}>
            {kpis.totalBusinesses}
          </div>
          <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>Business Subscriptions</div>
        </div>

        <div className="admin-analytics-kpi">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.55rem" }}>
            <div className="admin-analytics-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
              <CheckCircle2 size={16} />
            </div>
            <span className="admin-analytics-pill">{kpis.activePct}% Active</span>
          </div>
          <div style={{ fontSize: "1.38rem", fontWeight: 800, color: "#0f172a" }}>
            {kpis.activeCount}
          </div>
          <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>Active Listings</div>
        </div>

        <div className="admin-analytics-kpi">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.55rem" }}>
            <div className="admin-analytics-icon" style={{ background: "#f0fdf4", color: "#047857" }}>
              <MapPin size={16} />
            </div>
            <span className="admin-analytics-pill">{kpis.distinctCategories} Categories</span>
          </div>
          <div style={{ fontSize: "1.38rem", fontWeight: 800, color: "#0f172a" }}>
            {kpis.distinctCities}
          </div>
          <div style={{ fontSize: "0.76rem", color: "#64748b", fontWeight: 600 }}>Cities Represented</div>
        </div>
      </div>

      {/* Row 1: Revenue Trend Line Plot + Category Donut Breakdown */}
      <div className="admin-analytics-row1" key={`row1-${chartAnimKey}`}>
        {/* Line Plot for Revenue */}
        <div className="admin-analytics-card analytics-card-anim">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem", gap: "0.5rem", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Revenue Trend
              </h3>
              <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                Subscription revenue over time {cityFilter !== "all" ? `• ${cityFilter}` : "• All Cities"}
              </p>
            </div>
            {hoveredLineIdx !== null && lineChartGeometry.points[hoveredLineIdx] && (
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#044324",
                  background: "#ecfdf5",
                  border: "1px solid #a7f3d0",
                  borderRadius: "6px",
                  padding: "0.24rem 0.55rem",
                }}
              >
                {lineChartGeometry.points[hoveredLineIdx].label}: &#8377;
                {lineChartGeometry.points[hoveredLineIdx].revenue.toLocaleString("en-IN")} (
                {lineChartGeometry.points[hoveredLineIdx].count} biz)
              </div>
            )}
          </div>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg
              ref={revenueSvgRef}
              viewBox={`0 0 ${lineChartGeometry.W} ${lineChartGeometry.H}`}
              style={{ width: "100%", minWidth: "360px", height: "auto", display: "block" }}
            >
              <defs>
                <linearGradient id="vishwaasRevArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {lineChartGeometry.yTicks.map((t, i) => (
                <g key={i}>
                  <line
                    x1={lineChartGeometry.padL}
                    x2={lineChartGeometry.W - lineChartGeometry.padR}
                    y1={t.y}
                    y2={t.y}
                    stroke="#e2ece5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={lineChartGeometry.padL - 8}
                    y={t.y + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                    fontFamily="sans-serif"
                  >
                    {t.label}
                  </text>
                </g>
              ))}

              {lineChartGeometry.areaPath && (
                <path className="analytics-area-fade" d={lineChartGeometry.areaPath} fill="url(#vishwaasRevArea)" />
              )}
              {lineChartGeometry.linePath && (
                <path
                  className="analytics-line-path"
                  pathLength={100}
                  d={lineChartGeometry.linePath}
                  fill="none"
                  stroke="#044324"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              )}

              {lineChartGeometry.points.map((pt, idx) => {
                const isHov = hoveredLineIdx === idx;
                return (
                  <g
                    key={pt.key}
                    onMouseEnter={() => setHoveredLineIdx(idx)}
                    onMouseLeave={() => setHoveredLineIdx(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      className="analytics-dot-pop"
                      cx={pt.x}
                      cy={pt.y}
                      r={isHov ? 5.5 : 3.4}
                      fill={isHov ? "#65a30d" : "#044324"}
                      stroke="#ffffff"
                      strokeWidth="1.8"
                      style={{ animationDelay: `${0.18 + idx * 0.05}s` }}
                    />
                    <text
                      x={pt.x}
                      y={lineChartGeometry.H - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#64748b"
                      fontFamily="sans-serif"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Category Breakdown Donut */}
        <div className="admin-analytics-card analytics-card-anim" style={{ animationDelay: "0.08s" }}>
          <div style={{ marginBottom: "0.75rem" }}>
            <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              Businesses by Category
            </h3>
            <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0.15rem 0 0" }}>
              Category distribution {cityFilter !== "all" ? `in ${cityFilter}` : "across directory"}
            </p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div style={{ padding: "2.2rem 1rem", textAlign: "center", fontSize: "0.82rem", color: "#64748b" }}>
              No category data for selected filters.
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
              <svg ref={donutSvgRef} className="analytics-donut-spin" viewBox="0 0 160 160" width="150" height="150" style={{ flexShrink: 0 }}>
                <circle cx="80" cy="80" r="56" fill="none" stroke="#f1f5f9" strokeWidth="20" />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.name}
                    cx="80"
                    cy="80"
                    r="56"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="20"
                    strokeDasharray={seg.dasharray}
                    strokeDashoffset={seg.dashoffset}
                    transform="rotate(-90 80 80)"
                  />
                ))}
                <text x="80" y="76" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a" fontFamily="sans-serif">
                  {kpis.totalBusinesses}
                </text>
                <text x="80" y="94" textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="sans-serif">
                  Businesses
                </text>
              </svg>

              <div style={{ flex: "1 1 160px", display: "flex", flexDirection: "column", gap: "0.42rem", minWidth: "150px" }}>
                {donutSegments.map((seg) => (
                  <div key={seg.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.76rem", gap: "0.45rem" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#334155", fontWeight: 600, minWidth: 0 }}>
                      <span style={{ width: "9px", height: "9px", borderRadius: "50%", background: seg.color, flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seg.name}</span>
                    </span>
                    <span style={{ fontWeight: 800, color: "#0f172a", flexShrink: 0 }}>
                      {seg.count} ({seg.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Business Subscriptions Bar Chart + Top Cities Ranking */}
      <div className="admin-analytics-row2" key={`row2-${chartAnimKey}`}>
        {/* Bar Plot for Businesses Subscription */}
        <div className="admin-analytics-card analytics-card-anim" style={{ animationDelay: "0.14s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem", gap: "0.5rem", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Business Subscriptions Trend
              </h3>
              <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                New &amp; subscribed listings volume {cityFilter !== "all" ? `• ${cityFilter}` : "• All Cities"}
              </p>
            </div>
            {hoveredBarIdx !== null && barChartGeometry.bars[hoveredBarIdx] && (
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#4d7c0f",
                  background: "#f7fee7",
                  border: "1px solid #bef264",
                  borderRadius: "6px",
                  padding: "0.24rem 0.55rem",
                }}
              >
                {barChartGeometry.bars[hoveredBarIdx].label}: {barChartGeometry.bars[hoveredBarIdx].count} subscribed
              </div>
            )}
          </div>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg
              ref={subsBarSvgRef}
              viewBox={`0 0 ${barChartGeometry.W} ${barChartGeometry.H}`}
              style={{ width: "100%", minWidth: "340px", height: "auto", display: "block" }}
            >
              {barChartGeometry.yTicks.map((t, i) => (
                <g key={i}>
                  <line
                    x1={barChartGeometry.padL}
                    x2={barChartGeometry.W - barChartGeometry.padR}
                    y1={t.y}
                    y2={t.y}
                    stroke="#e2ece5"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={barChartGeometry.padL - 7}
                    y={t.y + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                    fontFamily="sans-serif"
                  >
                    {t.label}
                  </text>
                </g>
              ))}

              {barChartGeometry.bars.map((bar, idx) => {
                const isHov = hoveredBarIdx === idx;
                return (
                  <g
                    key={bar.key}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      className="analytics-bar-rise"
                      x={bar.x}
                      y={bar.y}
                      width={bar.w}
                      height={Math.max(bar.count > 0 ? 4 : 0, bar.h)}
                      rx="5"
                      fill={isHov ? "#65a30d" : "#044324"}
                      style={{ animationDelay: `${0.06 + idx * 0.045}s` }}
                    />
                    <text
                      x={bar.x + bar.w / 2}
                      y={barChartGeometry.H - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#64748b"
                      fontFamily="sans-serif"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Top Cities for Businesses */}
        <div className="admin-analytics-card analytics-card-anim" style={{ animationDelay: "0.2s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", gap: "0.5rem", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ fontSize: "1.02rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                Top Cities for Businesses
              </h3>
              <p style={{ fontSize: "0.76rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                Click any city to filter charts above
              </p>
            </div>
            {cityFilter !== "all" && (
              <button
                type="button"
                onClick={() => setCityFilter("all")}
                style={{
                  padding: "0.3rem 0.65rem",
                  borderRadius: "6px",
                  background: "#f1f6f2",
                  border: "1px solid #c3d7cb",
                  color: "#044324",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Show All Cities
              </button>
            )}
          </div>

          {topCitiesRanking.length === 0 ? (
            <div style={{ padding: "2rem 1rem", textAlign: "center", fontSize: "0.82rem", color: "#64748b" }}>
              No cities recorded in selected period.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", maxHeight: "260px", overflowY: "auto" }}>
              {topCitiesRanking.map((item, idx) => {
                const selected = cityFilter.toLowerCase() === item.city.toLowerCase();
                const barWidthPct = Math.max(8, Math.round((item.count / maxCityCount) * 100));
                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => setCityFilter(selected ? "all" : item.city)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "0.6rem 0.7rem",
                      borderRadius: "8px",
                      border: selected ? "1.5px solid #044324" : "1px solid #f1f5f9",
                      background: selected ? "#f0fdf4" : "#ffffff",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.35rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                        <span
                          style={{
                            width: "24px",
                            height: "24px",
                            borderRadius: "50%",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.74rem",
                            fontWeight: 800,
                            background: idx === 0 ? "#044324" : "#f1f5f9",
                            color: idx === 0 ? "#ffffff" : "#475569",
                            flexShrink: 0,
                          }}
                        >
                          {idx + 1}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "0.86rem", fontWeight: 700, color: selected ? "#044324" : "#0f172a" }}>
                            {item.city}
                          </div>
                          <div style={{ fontSize: "0.73rem", color: "#64748b" }}>
                            {item.count} {item.count === 1 ? "business" : "businesses"} | &#8377;{item.revenue.toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.22rem",
                          padding: "0.2rem 0.55rem",
                          borderRadius: "6px",
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          border: "1px solid #dbeafe",
                          background: selected ? "#044324" : "#f8fafc",
                          color: selected ? "#ffffff" : "#044324",
                          flexShrink: 0,
                        }}
                      >
                        <ArrowUpRight size={12} /> {idx === 0 ? "Top City" : selected ? "Filtered" : "View"}
                      </span>
                    </div>

                    <div style={{ width: "100%", height: "5px", background: "#eef4f0", borderRadius: "999px", overflow: "hidden" }}>
                      <div
                        className="analytics-city-fill"
                        style={{
                          width: `${barWidthPct}%`,
                          height: "100%",
                          background: idx === 0 ? "#65a30d" : "#044324",
                          borderRadius: "999px",
                          animationDelay: `${0.15 + idx * 0.06}s`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
