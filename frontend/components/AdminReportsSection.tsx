"use client";

import React, { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import CustomSelect from "@/components/CustomSelect";
import {
  Search,
  Calendar,
  Download,
  ChevronDown,
  FileText,
  Table2,
  RotateCcw,
  Building2,
  IndianRupee,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import {
  getBusinessRegisteredDate,
  getEffectiveSubscriptionStatus,
  formatDateDDMMYYYY,
  downloadCsvFile,
} from "@/lib/adminAnalyticsUtils";

interface AdminReportsSectionProps {
  businesses: any[];
  cities: { id?: string; name: string }[];
  onRefresh?: () => void;
}

type ReportScope = "all" | "active" | "expiring";

export default function AdminReportsSection({
  businesses,
  cities,
}: AdminReportsSectionProps) {
  const [scope, setScope] = useState<ReportScope>("all");
  const [searchInput, setSearchInput] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [fromDateInput, setFromDateInput] = useState("");
  const [toDateInput, setToDateInput] = useState("");

  // Applied filters (updated immediately on change or when pressing Go)
  const [appliedFromDate, setAppliedFromDate] = useState("");
  const [appliedToDate, setAppliedToDate] = useState("");
  const [exportOpen, setExportOpen] = useState(false);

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
      { value: "all", label: "All Cities" },
      ...Array.from(unique)
        .sort((a, b) => a.localeCompare(b))
        .map((c) => ({ value: c, label: c })),
    ];
  }, [cities, businesses]);

  const handleApplyDates = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAppliedFromDate(fromDateInput);
    setAppliedToDate(toDateInput);
  };

  const handleReset = () => {
    setScope("all");
    setSearchInput("");
    setCityFilter("all");
    setFromDateInput("");
    setToDateInput("");
    setAppliedFromDate("");
    setAppliedToDate("");
  };

  const filteredBusinesses = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const fromMs = appliedFromDate ? new Date(`${appliedFromDate}T00:00:00`).getTime() : null;
    const toMs = appliedToDate ? new Date(`${appliedToDate}T23:59:59.999`).getTime() : null;

    return businesses
      .filter((biz) => {
        const effStatus = getEffectiveSubscriptionStatus(biz);
        if (scope === "active" && effStatus !== "active") return false;
        if (scope === "expiring" && effStatus === "active") return false;

        if (cityFilter !== "all") {
          const bCity = String(biz?.location?.city || "").trim().toLowerCase();
          if (bCity !== cityFilter.toLowerCase()) return false;
        }

        const regDate = getBusinessRegisteredDate(biz);
        const regMs = regDate.getTime();
        if (fromMs !== null && !Number.isNaN(fromMs) && regMs < fromMs) return false;
        if (toMs !== null && !Number.isNaN(toMs) && regMs > toMs) return false;

        if (q) {
          const hay = [
            biz?.name,
            biz?.categoryName,
            biz?.location?.city,
            biz?.location?.area,
            biz?.contact?.phone,
            biz?.owner?.email,
            biz?.subscription?.planDuration,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => getBusinessRegisteredDate(b).getTime() - getBusinessRegisteredDate(a).getTime());
  }, [businesses, scope, searchInput, cityFilter, appliedFromDate, appliedToDate]);

  const summary = useMemo(() => {
    const totalRevenue = filteredBusinesses.reduce(
      (sum, b) => sum + (Number(b?.subscription?.amount) || 0),
      0
    );
    const activeCount = filteredBusinesses.filter(
      (b) => getEffectiveSubscriptionStatus(b) === "active"
    ).length;
    const distinctCities = new Set(
      filteredBusinesses.map((b) => String(b?.location?.city || "").trim()).filter(Boolean)
    ).size;

    return {
      count: filteredBusinesses.length,
      revenue: totalRevenue,
      activeCount,
      citiesCount: distinctCities,
    };
  }, [filteredBusinesses]);

  const handleExportCsv = () => {
    setExportOpen(false);
    const headers = [
      "Business Name",
      "Category",
      "City",
      "Area",
      "Phone",
      "Added Date",
      "Plan",
      "Amount (INR)",
      "Expiry Date",
      "Status",
    ];
    const rows = filteredBusinesses.map((b) => {
      const status = getEffectiveSubscriptionStatus(b);
      return [
        b?.name || "-",
        b?.categoryName || "-",
        b?.location?.city || "-",
        b?.location?.area || "-",
        b?.contact?.phone || "-",
        formatDateDDMMYYYY(getBusinessRegisteredDate(b)),
        b?.subscription?.planDuration || "1 year",
        Number(b?.subscription?.amount) || 0,
        formatDateDDMMYYYY(b?.subscription?.expiryDate),
        status === "expired" ? "Expired" : status === "expiring_soon" ? "Expiring Soon" : "Active",
      ];
    });
    downloadCsvFile(
      `vishwaas-business-report-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
  };

  const handleExportPdf = () => {
    setExportOpen(false);
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    doc.setFillColor(4, 67, 36);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 54, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text("Vishwaas — Business Registration & Subscription Report", 32, 27);
    doc.setFontSize(9.5);
    const rangeLabel =
      appliedFromDate || appliedToDate
        ? `Date Range: ${appliedFromDate || "Start"} to ${appliedToDate || "Today"}`
        : "Date Range: All Dates";
    const cityLabel = cityFilter === "all" ? "All Cities" : `City: ${cityFilter}`;
    doc.text(
      `${rangeLabel}   |   ${cityLabel}   |   Records: ${summary.count}   |   Revenue: INR ${summary.revenue.toLocaleString("en-IN")}`,
      32,
      43
    );

    autoTable(doc, {
      startY: 68,
      head: [[
        "Business Name",
        "Category",
        "City",
        "Phone",
        "Added Date",
        "Plan",
        "Amount (INR)",
        "Expiry Date",
        "Status",
      ]],
      body: filteredBusinesses.map((b) => {
        const status = getEffectiveSubscriptionStatus(b);
        return [
          b?.name || "-",
          b?.categoryName || "-",
          b?.location?.city || "-",
          b?.contact?.phone || "-",
          formatDateDDMMYYYY(getBusinessRegisteredDate(b)),
          b?.subscription?.planDuration || "1 year",
          `INR ${(Number(b?.subscription?.amount) || 0).toLocaleString("en-IN")}`,
          formatDateDDMMYYYY(b?.subscription?.expiryDate),
          status === "expired" ? "Expired" : status === "expiring_soon" ? "Expiring Soon" : "Active",
        ];
      }),
      headStyles: { fillColor: [4, 67, 36], fontSize: 8.5 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 248] },
      margin: { left: 28, right: 28 },
    });

    doc.save(`vishwaas-business-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
      {/* Page Title & Mode Switcher */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "0.85rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.25rem" }}>
            Reports
          </h2>
          <p style={{ fontSize: "0.84rem", color: "#64748b", margin: 0 }}>
            Audit added businesses and subscription revenue with From &amp; To date filters and exports.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
          {[
            { id: "all" as ReportScope, label: "Added Businesses Report" },
            { id: "active" as ReportScope, label: "Active Subscriptions" },
            { id: "expiring" as ReportScope, label: "Expiring / Expired" },
          ].map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                style={{
                  padding: "0.5rem 0.9rem",
                  borderRadius: "8px",
                  border: active ? "1px solid #044324" : "1px solid #cbd5e1",
                  background: active ? "#044324" : "#ffffff",
                  color: active ? "#ffffff" : "#334155",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: active ? "0 2px 6px rgba(4, 67, 36, 0.2)" : "none",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="admin-reports-kpi-grid">
        <div className="admin-report-kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="admin-kpi-label">Businesses Added</span>
            <Building2 size={16} color="#044324" />
          </div>
          <div className="admin-kpi-val">{summary.count}</div>
        </div>

        <div className="admin-report-kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="admin-kpi-label">Filtered Revenue</span>
            <IndianRupee size={16} color="#65a30d" />
          </div>
          <div className="admin-kpi-val" style={{ color: "#044324" }}>
            &#8377;{summary.revenue.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="admin-report-kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="admin-kpi-label">Active Listings</span>
            <CheckCircle2 size={16} color="#059669" />
          </div>
          <div className="admin-kpi-val">{summary.activeCount}</div>
        </div>

        <div className="admin-report-kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="admin-kpi-label">Cities Covered</span>
            <MapPin size={16} color="#047857" />
          </div>
          <div className="admin-kpi-val">{summary.citiesCount}</div>
        </div>
      </div>

      {/* Main White Card: Filters + Table/Mobile Cards */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "10px",
          border: "1px solid #e2ece5",
          boxShadow: "0 1px 3px rgba(4, 67, 36, 0.05)",
          overflow: "hidden",
        }}
      >
        {/* Filter Toolbar */}
        <form
          onSubmit={handleApplyDates}
          className="admin-report-filter-bar"
        >
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: "180px" }}>
            <Search
              size={15}
              color="#64748b"
              style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search business, category, city, or phone..."
              style={{
                width: "100%",
                padding: "0.52rem 0.75rem 0.52rem 2rem",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
                fontSize: "0.82rem",
                background: "#f8fafc",
                color: "#0f172a",
              }}
            />
          </div>

          <div style={{ minWidth: "150px" }}>
            <CustomSelect
              value={cityFilter}
              onChange={setCityFilter}
              options={cityOptions}
              leftIcon={<MapPin size={14} color="#65a30d" />}
            />
          </div>

          <div className="admin-report-date-group">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
              <Calendar size={13} color="#044324" /> From
            </label>
            <input
              type="date"
              value={fromDateInput}
              onChange={(e) => {
                setFromDateInput(e.target.value);
                setAppliedFromDate(e.target.value);
              }}
              style={{
                padding: "0.46rem 0.55rem",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
                fontSize: "0.8rem",
                color: "#0f172a",
                background: "#f8fafc",
              }}
            />
            <span style={{ color: "#94a3b8", fontWeight: 700 }}>-</span>
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569" }}>To</label>
            <input
              type="date"
              value={toDateInput}
              onChange={(e) => {
                setToDateInput(e.target.value);
                setAppliedToDate(e.target.value);
              }}
              style={{
                padding: "0.46rem 0.55rem",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
                fontSize: "0.8rem",
                color: "#0f172a",
                background: "#f8fafc",
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
            <button
              type="submit"
              style={{
                padding: "0.52rem 0.9rem",
                borderRadius: "7px",
                border: "none",
                background: "#044324",
                color: "#ffffff",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Go
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset Filters"
              style={{
                padding: "0.52rem 0.7rem",
                borderRadius: "7px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#475569",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>

            {/* Export PDF / CSV Menu */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setExportOpen((p) => !p)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  padding: "0.52rem 0.95rem",
                  borderRadius: "7px",
                  background: "#65a30d",
                  color: "#ffffff",
                  border: "none",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <Download size={14} /> Export <ChevronDown size={13} />
              </button>
              {exportOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 6px)",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    boxShadow: "0 12px 26px rgba(15, 23, 42, 0.14)",
                    minWidth: "160px",
                    zIndex: 50,
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    style={{
                      width: "100%",
                      padding: "0.6rem 0.85rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      background: "#ffffff",
                      border: "none",
                      borderBottom: "1px solid #f1f5f9",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <FileText size={14} color="#dc2626" /> Export PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    style={{
                      width: "100%",
                      padding: "0.6rem 0.85rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      background: "#ffffff",
                      border: "none",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <Table2 size={14} color="#047857" /> Export CSV
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* Empty State */}
        {filteredBusinesses.length === 0 ? (
          <div style={{ padding: "2.5rem 1.5rem", textAlign: "center", color: "#64748b", fontSize: "0.88rem" }}>
            No businesses matched the selected date range or filters.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="admin-table-desktop" style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#f8faf8", borderBottom: "1px solid #e2ece5", fontSize: "0.73rem", color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    <th style={{ padding: "0.78rem 1rem" }}>Business</th>
                    <th style={{ padding: "0.78rem 0.9rem" }}>Category</th>
                    <th style={{ padding: "0.78rem 0.9rem" }}>City</th>
                    <th style={{ padding: "0.78rem 0.9rem" }}>Added Date</th>
                    <th style={{ padding: "0.78rem 0.9rem" }}>Plan &amp; Amount</th>
                    <th style={{ padding: "0.78rem 1rem" }}>Status / Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBusinesses.map((b) => {
                    const effStatus = getEffectiveSubscriptionStatus(b);
                    const badgeStyle =
                      effStatus === "expired"
                        ? { bg: "#fee2e2", color: "#b91c1c", label: "Expired" }
                        : effStatus === "expiring_soon"
                          ? { bg: "#ffedd5", color: "#c2410c", label: "Expiring Soon" }
                          : { bg: "#dcfce7", color: "#15803d", label: "Active" };

                    return (
                      <tr key={b._id} style={{ borderBottom: "1px solid #f1f5f9", fontSize: "0.83rem" }}>
                        <td style={{ padding: "0.78rem 1rem" }}>
                          <div style={{ fontWeight: 700, color: "#0f172a" }}>{b?.name}</div>
                          <div style={{ fontSize: "0.73rem", color: "#64748b" }}>
                            {b?.contact?.phone || b?.owner?.email || "-"}
                          </div>
                        </td>
                        <td style={{ padding: "0.78rem 0.9rem", color: "#334155", fontWeight: 600 }}>
                          {b?.categoryName || "-"}
                        </td>
                        <td style={{ padding: "0.78rem 0.9rem", color: "#044324", fontWeight: 700 }}>
                          {b?.location?.city || "-"}
                        </td>
                        <td style={{ padding: "0.78rem 0.9rem", color: "#334155", whiteSpace: "nowrap" }}>
                          {formatDateDDMMYYYY(getBusinessRegisteredDate(b))}
                        </td>
                        <td style={{ padding: "0.78rem 0.9rem", whiteSpace: "nowrap" }}>
                          <span style={{ fontWeight: 800, color: "#0f172a" }}>
                            &#8377;{(Number(b?.subscription?.amount) || 0).toLocaleString("en-IN")}
                          </span>
                          <span style={{ fontSize: "0.74rem", color: "#64748b", marginLeft: "0.35rem" }}>
                            ({b?.subscription?.planDuration || "1 year"})
                          </span>
                        </td>
                        <td style={{ padding: "0.78rem 1rem", whiteSpace: "nowrap" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "0.18rem 0.55rem",
                              borderRadius: "999px",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: badgeStyle.bg,
                              color: badgeStyle.color,
                              marginRight: "0.45rem",
                            }}
                          >
                            {badgeStyle.label}
                          </span>
                          <span style={{ fontSize: "0.73rem", color: "#64748b" }}>
                            {formatDateDDMMYYYY(b?.subscription?.expiryDate)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="admin-table-mobile" style={{ padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {filteredBusinesses.map((b) => {
                const effStatus = getEffectiveSubscriptionStatus(b);
                const badgeStyle =
                  effStatus === "expired"
                    ? { bg: "#fee2e2", color: "#b91c1c", label: "Expired" }
                    : effStatus === "expiring_soon"
                      ? { bg: "#ffedd5", color: "#c2410c", label: "Expiring Soon" }
                      : { bg: "#dcfce7", color: "#15803d", label: "Active" };

                return (
                  <div
                    key={b._id}
                    style={{
                      padding: "0.78rem",
                      borderRadius: "8px",
                      border: "1px solid #e2ece5",
                      background: "#ffffff",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem", marginBottom: "0.35rem" }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0f172a" }}>{b?.name}</div>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          {b?.categoryName || "-"} &bull; {b?.location?.city || "-"}
                        </div>
                      </div>
                      <span
                        style={{
                          padding: "0.15rem 0.5rem",
                          borderRadius: "999px",
                          fontSize: "0.68rem",
                          fontWeight: 700,
                          background: badgeStyle.bg,
                          color: badgeStyle.color,
                          flexShrink: 0,
                        }}
                      >
                        {badgeStyle.label}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "#334155", paddingTop: "0.4rem", borderTop: "1px solid #f1f5f9" }}>
                      <span>Added: {formatDateDDMMYYYY(getBusinessRegisteredDate(b))}</span>
                      <span style={{ fontWeight: 800, color: "#044324" }}>
                        &#8377;{(Number(b?.subscription?.amount) || 0).toLocaleString("en-IN")} ({b?.subscription?.planDuration || "1y"})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
