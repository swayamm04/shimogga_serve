"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCity } from "@/context/CityContext";
import { adminAPI, categoryAPI, authAPI, uploadAPI } from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";
import NoticeDialog, { NoticeDialogState, NoticeTone } from "@/components/NoticeDialog";
import GlobalClock from "@/components/GlobalClock";
import PasswordInput from "@/components/PasswordInput";
import AdminReportsSection from "@/components/AdminReportsSection";
import AdminAnalyticsSection from "@/components/AdminAnalyticsSection";
import BusinessProfileFields, {
  BusinessProfileData,
  createEmptyBusinessProfileData,
  profileDataFromBusiness,
} from "@/components/BusinessProfileFields";
import {
  LayoutDashboard,
  MessageSquare,
  Shield,
  Users,
  UserCheck,
  Building2,
  FileText,
  Check,
  ExternalLink,
  LogOut,
  Plus,
  Search,
  RefreshCw,
  Trash2,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  CheckCircle2,
  XCircle,
  X,
  Clock,
  TrendingUp,
  AlertTriangle,
  Layers,
  Store,
  Key,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Settings,
  Sliders,
  Globe,
  Database,
  Wrench,
  Utensils,
  Stethoscope,
  Car,
  Hotel,
  ShoppingBag,
  ShieldCheck,
  Briefcase,
  Zap,
  GraduationCap,
  Truck,
  Scissors,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Edit2,
  ImagePlus,
  IndianRupee,
  HeartPulse,
  Camera,
  Shirt,
  Smartphone,
  Armchair,
  Landmark,
  Printer,
  Laptop,
  Home,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Download,
  ChevronDown,
  Table2,
  Menu,
  BarChart3,
  ClipboardList,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type NavTab =
  | "dashboard"
  | "businesses"
  | "categories"
  | "banners"
  | "local-brands"
  | "reports"
  | "analytics"
  | "activity-logs"
  | "settings";

const BANNER_COLOR_PRESETS = [
  { hex: "none", label: "None (Original Image)" },
  { hex: "#044324", label: "Vishwaas Forest" },
  { hex: "#065f46", label: "Deep Pine" },
  { hex: "#047857", label: "Emerald Green" },
  { hex: "#14532d", label: "Dark Leaf" },
  { hex: "#15803d", label: "Meadow Green" },
  { hex: "#3f6212", label: "Olive Lime" },
  { hex: "#022c17", label: "Deep Canopy" },
];

const CATEGORY_ICON_OPTIONS = [
  { id: "Zap", label: "Energy & Electrical", Icon: Zap },
  { id: "Utensils", label: "Restaurants & Cafes", Icon: Utensils },
  { id: "Stethoscope", label: "Healthcare & Hospitals", Icon: Stethoscope },
  { id: "HeartPulse", label: "Medical & Fitness", Icon: HeartPulse },
  { id: "Wrench", label: "Repairs & Plumbing", Icon: Wrench },
  { id: "Car", label: "Automobile & Garages", Icon: Car },
  { id: "Hotel", label: "Hotels & Resorts", Icon: Hotel },
  { id: "Building2", label: "Real Estate & Builders", Icon: Building2 },
  { id: "ShoppingBag", label: "Retail & Shopping", Icon: ShoppingBag },
  { id: "ShieldCheck", label: "Security & Legal", Icon: ShieldCheck },
  { id: "Briefcase", label: "Professional Services", Icon: Briefcase },
  { id: "GraduationCap", label: "Education & Coaching", Icon: GraduationCap },
  { id: "Truck", label: "Logistics & Movers", Icon: Truck },
  { id: "Scissors", label: "Beauty, Salon & Spa", Icon: Scissors },
  { id: "Camera", label: "Photography & Events", Icon: Camera },
  { id: "Shirt", label: "Fashion & Tailoring", Icon: Shirt },
  { id: "Smartphone", label: "Mobile & Electronics", Icon: Smartphone },
  { id: "Laptop", label: "Computers & IT", Icon: Laptop },
  { id: "Armchair", label: "Furniture & Interiors", Icon: Armchair },
  { id: "Landmark", label: "Banking & Finance", Icon: Landmark },
  { id: "Printer", label: "Printing & Stationery", Icon: Printer },
  { id: "Home", label: "Home & Living", Icon: Home },
  { id: "Layers", label: "General Directory", Icon: Layers },
] as const;

const renderCategoryIcon = (iconName?: string, size = 14, color = "currentColor", slug?: string) => {
  const s = (slug || "").toLowerCase();
  if (s.includes("beauty") || s.includes("salon") || s.includes("spa")) {
    return <Scissors size={size} color={color} />;
  }
  const normalized = (iconName || "").toLowerCase();
  if (normalized === "sparkles") {
    return <Scissors size={size} color={color} />;
  }
  const match = CATEGORY_ICON_OPTIONS.find((item) => item.id.toLowerCase() === normalized);
  const IconComp = match ? match.Icon : Layers;
  return <IconComp size={size} color={color} />;
};

function CategoryIconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (iconId: string) => void;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(40px, 1fr))",
        gap: "0.45rem",
        padding: "0.5rem",
        border: "1px solid #cbd5e1",
        borderRadius: "6px",
        background: "#f8fafc",
      }}
    >
      {CATEGORY_ICON_OPTIONS.map(({ id, label, Icon }) => {
        const isSelected = (value || "").toLowerCase() === id.toLowerCase();
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => onChange(id)}
            style={{
              height: "38px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: isSelected ? "#044324" : "#ffffff",
              color: isSelected ? "#ffffff" : "#334155",
              border: isSelected ? "1.5px solid #044324" : "1px solid #e2ece5",
              borderRadius: "6px",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            <Icon size={17} />
          </button>
        );
      })}
    </div>
  );
}

function CategoryImageUploader({
  value,
  onClear,
  onFileChange,
  previewHeight = "96px",
}: {
  value: string;
  onClear: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  previewHeight?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <div>
        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.52rem 0.9rem",
            background: "#f1f5f9",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "#334155",
            whiteSpace: "nowrap",
          }}
        >
          <Upload size={14} /> {value ? "Change Image" : "Upload Image"}
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={onFileChange}
          />
        </label>
      </div>
      {value && (
        <div
          style={{
            position: "relative",
            width: "180px",
            height: previewHeight,
            borderRadius: "6px",
            overflow: "hidden",
            border: "1px solid #cbd5e1",
          }}
        >
          <img
            src={value}
            alt="Category preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <button
            type="button"
            onClick={onClear}
            title="Remove image"
            style={{
              position: "absolute",
              top: "5px",
              right: "5px",
              background: "rgba(0,0,0,0.65)",
              color: "#ffffff",
              border: "none",
              borderRadius: "50%",
              width: "22px",
              height: "22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

function SubcategoriesEditor({
  values,
  onChange,
  onRequestRemove,
  placeholder = "e.g. Dental Clinics, Eye Care (press Enter or Add)",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  onRequestRemove?: (sub: string, applyRemove: () => void) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const addItems = () => {
    const parts = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const existingKeys = new Set(values.map((v) => v.toLowerCase()));
    const next = [...values];
    for (const part of parts) {
      if (!existingKeys.has(part.toLowerCase())) {
        existingKeys.add(part.toLowerCase());
        next.push(part);
      }
    }
    onChange(next);
    setDraft("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItems();
            }
          }}
          placeholder={placeholder}
          style={{
            flex: 1,
            padding: "0.5rem 0.75rem",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            fontSize: "0.82rem",
          }}
        />
        <button
          type="button"
          onClick={addItems}
          style={{
            padding: "0.5rem 0.85rem",
            background: "#f1f5f9",
            color: "#0f172a",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          + Add Subcategory
        </button>
      </div>
      {values.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.3rem",
            maxHeight: "96px",
            overflowY: "auto",
            paddingRight: "0.2rem",
          }}
        >
          {values.map((sub, idx) => (
            <span
              key={`${sub}-${idx}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                background: "#f0fdf4",
                color: "#166534",
                border: "1px solid #bbf7d0",
                borderRadius: "999px",
                padding: "0.2rem 0.55rem",
                fontSize: "0.74rem",
                fontWeight: 600,
              }}
            >
              {sub}
              <button
                type="button"
                onClick={() => {
                  const applyRemove = () => onChange(values.filter((_, i) => i !== idx));
                  if (onRequestRemove) {
                    onRequestRemove(sub, applyRemove);
                  } else {
                    applyRemove();
                  }
                }}
                aria-label={`Remove ${sub}`}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#15803d",
                  display: "inline-flex",
                  padding: 0,
                }}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const getSubscriptionHighlight = (subscription?: { status?: string; expiryDate?: string | Date }) => {
  const rawStatus = (subscription?.status || "").toLowerCase();
  let effectiveStatus = rawStatus || "active";
  if (subscription?.expiryDate) {
    const expiryMs = new Date(subscription.expiryDate).getTime();
    const nowMs = Date.now();
    if (!Number.isNaN(expiryMs)) {
      if (expiryMs <= nowMs) {
        effectiveStatus = "expired";
      } else if (expiryMs - nowMs <= 15 * 24 * 60 * 60 * 1000) {
        effectiveStatus = "expiring_soon";
      }
    }
  }

  if (effectiveStatus === "expired") {
    return {
      status: "expired",
      rowBg: "#fef2f2",
      rowBorder: "1px solid #fecaca",
      badgeBg: "#fee2e2",
      badgeColor: "#b91c1c",
    };
  }
  if (effectiveStatus === "expiring_soon") {
    return {
      status: "expiring_soon",
      rowBg: "#fff7ed",
      rowBorder: "1px solid #fed7aa",
      badgeBg: "#ffedd5",
      badgeColor: "#c2410c",
    };
  }
  return {
    status: effectiveStatus,
    rowBg: "transparent",
    rowBorder: "1px solid #f1f5f9",
    badgeBg: "#dcfce7",
    badgeColor: "#15803d",
  };
};

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();
  const { cities, refreshCities } = useCity();
  const [mounted, setMounted] = useState(false);
  const [noticeDialog, setNoticeDialog] = useState<NoticeDialogState | null>(null);

  const showNotice = (tone: NoticeTone, title: string, message: string) => {
    setNoticeDialog({ mode: "notice", tone, title, message });
  };

  const showConfirm = (opts: {
    tone?: NoticeTone;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => {
    setNoticeDialog({
      mode: "confirm",
      tone: opts.tone || "danger",
      title: opts.title,
      message: opts.message,
      confirmLabel: opts.confirmLabel,
      cancelLabel: opts.cancelLabel,
      onConfirm: opts.onConfirm,
    });
  };

  const confirmRemove = (title: string, message: string, applyRemove: () => void) => {
    showConfirm({
      tone: "danger",
      title,
      message,
      confirmLabel: "Remove",
      onConfirm: () => {
        applyRemove();
        setNoticeDialog(null);
      },
    });
  };

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const syncViewport = () => setIsMobileViewport(window.innerWidth <= 900);
      syncViewport();
      window.addEventListener("resize", syncViewport);
      const validTabs: NavTab[] = ["dashboard", "businesses", "categories", "banners", "local-brands", "reports", "analytics", "activity-logs", "settings"];
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      const savedTab = typeof window !== "undefined" ? sessionStorage.getItem("vishwaas_admin_tab") : null;
      const initialTab =
        tabParam && validTabs.includes(tabParam as NavTab)
          ? (tabParam as NavTab)
          : savedTab && validTabs.includes(savedTab as NavTab)
            ? (savedTab as NavTab)
            : null;
      if (initialTab) {
        setActiveTab(initialTab);
        if (!tabParam && initialTab !== "dashboard") {
          window.history.replaceState(null, "", `/admin?tab=${initialTab}`);
        }
      }
      return () => window.removeEventListener("resize", syncViewport);
    }
  }, []);

  useEffect(() => {
    if (!mounted || authLoading) return;
    if (!user) {
      router.replace("/auth/login");
    } else if (user.role !== "admin") {
      router.replace(user.role === "business" ? "/dashboard" : "/");
    }
  }, [mounted, authLoading, user, router]);

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "-";
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).formatToParts(d);
      const day = parts.find((p) => p.type === "day")?.value;
      const month = parts.find((p) => p.type === "month")?.value;
      const year = parts.find((p) => p.type === "year")?.value;
      return day && month && year ? `${day}-${month}-${year}` : "-";
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateStr?: string | Date) => {
    const datePart = formatDate(dateStr);
    if (datePart === "-" || !dateStr) return "-";
    try {
      const d = new Date(dateStr);
      const timePart = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(d);
      return `${datePart} • ${timePart} IST`;
    } catch {
      return datePart;
    }
  };

  // Active navigation tab & sidebar toggle
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const selectAdminTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("vishwaas_admin_tab", tab);
      } catch {}
      const nextUrl = tab === "dashboard" ? "/admin" : `/admin?tab=${tab}`;
      window.history.replaceState(null, "", nextUrl);
    }
  };
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [reportBusinessesList, setReportBusinessesList] = useState<any[]>([]);
  const [apiOfflineMsg, setApiOfflineMsg] = useState("");
  const [activityRoleFilter, setActivityRoleFilter] = useState<"all" | "admin" | "business">("all");
  const [exportMenuOpen, setExportMenuOpen] = useState<"businesses" | "activity-logs" | null>(null);

  const exportTableToCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const escapeCell = (val: string | number) => {
      const str = String(val ?? "");
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const csvLines = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))];
    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const exportTableToPdf = (
    title: string,
    subtitle: string,
    filename: string,
    headers: string[],
    rows: (string | number)[][]
  ) => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    doc.setFontSize(15);
    doc.setTextColor(4, 67, 36);
    doc.text(`Vishwaas — ${title}`, 36, 36);
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${subtitle} • Generated ${new Date().toLocaleString()}`, 36, 52);

    autoTable(doc, {
      startY: 64,
      head: [headers],
      body: rows.map((r) => r.map((c) => String(c ?? ""))),
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 5, textColor: [15, 23, 42] },
      headStyles: { fillColor: [4, 67, 36], textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 248] },
      margin: { left: 36, right: 36, bottom: 30 },
    });

    doc.save(`${filename}.pdf`);
  };

  const handleExportBusinesses = (format: "csv" | "pdf") => {
    setExportMenuOpen(null);
    const headers = [
      "Business Name",
      "City",
      "Area / Locality",
      "Category",
      "Subcategory",
      "Phone",
      "Email",
      "Plan",
      "Status",
      "Joining Date",
      "Expiry Date",
    ];
    const rows = allBusinesses.map((b) => {
      const subStyle = getSubscriptionHighlight(b.subscription);
      return [
        b.name || "",
        b.location?.city || "",
        b.location?.area || "",
        b.categoryName || "",
        b.subcategory || "",
        b.contact?.phone || "",
        b.contact?.email || "",
        b.subscription?.planDuration || "1 year",
        subStyle.status,
        formatDate(b.subscription?.registeredDate || b.createdAt),
        formatDate(b.subscription?.expiryDate),
      ];
    });
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "csv") {
      exportTableToCsv(`vishwaas-businesses-${stamp}`, headers, rows);
    } else {
      exportTableToPdf(
        "Directory Business Listings",
        `${rows.length} businesses`,
        `vishwaas-businesses-${stamp}`,
        headers,
        rows
      );
    }
  };

  const handleExportActivityLogs = (format: "csv" | "pdf") => {
    setExportMenuOpen(null);
    const filteredLogs = activityLogs.filter((log) =>
      activityRoleFilter === "all" ? true : log.actorRole === activityRoleFilter
    );
    const headers = ["When (IST)", "Who", "Role", "Action", "What Was Done"];
    const rows = filteredLogs.map((log) => [
      formatDateTime(log.createdAt || log.timestamp),
      log.actorName || (log.actorRole === "business" ? "Business Owner" : "Super Admin"),
      log.actorRole === "business" ? "Business" : "Super Admin",
      log.action || "",
      log.summary || "",
    ]);
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "csv") {
      exportTableToCsv(`vishwaas-activity-logs-${stamp}`, headers, rows);
    } else {
      exportTableToPdf(
        "Super Admin & Business Activity Logs",
        `${rows.length} entries (${activityRoleFilter})`,
        `vishwaas-activity-logs-${stamp}`,
        headers,
        rows
      );
    }
  };

  // Dashboard Stats & Lists
  const [stats, setStats] = useState<any | null>(null);
  const [recentlyAdded, setRecentlyAdded] = useState<any[]>([]);
  const [expiringSoonList, setExpiringSoonList] = useState<any[]>([]);
  const [outOfSubscriptionList, setOutOfSubscriptionList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // All Businesses / Directory tab
  const [allBusinesses, setAllBusinesses] = useState<any[]>([]);
  const [bizSearch, setBizSearch] = useState("");
  const [bizCityFilter, setBizCityFilter] = useState("all");
  const [bizCategoryFilter, setBizCategoryFilter] = useState("all");
  const [bizSubcategoryFilter, setBizSubcategoryFilter] = useState("all");
  const [bizFilter, setBizFilter] = useState("all");

  // Activity Logs tab
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Category list & category modal creation
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Zap");
  const [newCatImage, setNewCatImage] = useState("");
  const [newCatSubcategories, setNewCatSubcategories] = useState<string[]>([]);
  const [creatingCat, setCreatingCat] = useState(false);

  // Add City Modal State
  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [newCityName, setNewCityName] = useState("");
  const [creatingCity, setCreatingCity] = useState(false);

  // Edit Category Modal State
  const [editCatModal, setEditCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<any | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatDesc, setEditCatDesc] = useState("");
  const [editCatIcon, setEditCatIcon] = useState("Zap");
  const [editCatImage, setEditCatImage] = useState("");
  const [editCatSubcategories, setEditCatSubcategories] = useState<string[]>([]);
  const [savingCat, setSavingCat] = useState(false);

  // Hero Banners State
  const [bannersList, setBannersList] = useState<any[]>([]);
  const [showAddBannerModal, setShowAddBannerModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any | null>(null);
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerImage, setBannerImage] = useState("");
  const [bannerAccentColor, setBannerAccentColor] = useState("#044324");
  const [bannerLinkUrl, setBannerLinkUrl] = useState("");
  const [bannerIsActive, setBannerIsActive] = useState(true);
  const [bannerBizSearch, setBannerBizSearch] = useState("");
  const [bannerBizOptions, setBannerBizOptions] = useState<any[]>([]);
  const [uploadingBannerImg, setUploadingBannerImg] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);
  const [isOrderingBanners, setIsOrderingBanners] = useState(false);
  const [orderedBannersDraft, setOrderedBannersDraft] = useState<any[]>([]);
  const [pickedBannerIdx, setPickedBannerIdx] = useState<number | null>(null);
  const [draggedBannerIdx, setDraggedBannerIdx] = useState<number | null>(null);
  const [savingBannerOrder, setSavingBannerOrder] = useState(false);
  const bannerLongPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerLongPressTriggered = useRef(false);

  // Settings Tab State
  const [settingWhatsApp, setSettingWhatsApp] = useState("+91 94481 00001");
  const [settingEmail, setSettingEmail] = useState("contact@shimogaservice.com");
  const [settingAdminOldPass, setSettingAdminOldPass] = useState("");
  const [settingAdminNewPass, setSettingAdminNewPass] = useState("");
  const [settingAdminConfirmPass, setSettingAdminConfirmPass] = useState("");
  const [settingPasswordMsg, setSettingPasswordMsg] = useState("");
  const [settingPasswordError, setSettingPasswordError] = useState("");
  const [settingGeneralSaved, setSettingGeneralSaved] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Dynamic Subscription Plans State
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [planDurationValue, setPlanDurationValue] = useState<string>("1");
  const [planDurationUnit, setPlanDurationUnit] = useState<"month" | "year">("month");
  const [planPriceInput, setPlanPriceInput] = useState<string>("");
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);

  // Backup, Import & Clear Data State
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFileName, setImportFileName] = useState("");
  const [importPreviewList, setImportPreviewList] = useState<any[]>([]);
  const [importMode, setImportMode] = useState<"skip" | "upsert">("skip");
  const [importingBiz, setImportingBiz] = useState(false);
  const [showClearDataModal, setShowClearDataModal] = useState(false);
  const [clearTargets, setClearTargets] = useState<string[]>([]);
  const [clearWarningStage, setClearWarningStage] = useState<0 | 1 | 2>(0);
  const [clearConfirmText, setClearConfirmText] = useState("");
  const [clearingData, setClearingData] = useState(false);

  // Local Brands Marquee State
  const [localBrandsList, setLocalBrandsList] = useState<any[]>([]);
  const [showLocalBrandModal, setShowLocalBrandModal] = useState(false);
  const [editingLocalBrand, setEditingLocalBrand] = useState<any | null>(null);
  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandLinkUrl, setBrandLinkUrl] = useState("");
  const [brandCities, setBrandCities] = useState<string[]>([]);
  const [brandBizSearch, setBrandBizSearch] = useState("");
  const [uploadingBrandLogo, setUploadingBrandLogo] = useState(false);
  const [savingBrand, setSavingBrand] = useState(false);

  // Unified Edit Business Modal State (Details, Images, Credentials, Subscription & Renew)
  const [editModalBiz, setEditModalBiz] = useState<any | null>(null);
  const [editModalTab, setEditModalTab] = useState<"details" | "images" | "credentials" | "subscription">("details");
  const [editBizProfile, setEditBizProfile] = useState<BusinessProfileData>(() =>
    createEmptyBusinessProfileData()
  );
  const [savingDetails, setSavingDetails] = useState(false);
  const [editBizCover, setEditBizCover] = useState("");
  const [editBizLogo, setEditBizLogo] = useState("");
  const [editBizGallery, setEditBizGallery] = useState<string[]>([]);
  const [savingMedia, setSavingMedia] = useState(false);
  const [uploadingMediaCount, setUploadingMediaCount] = useState(0);
  const [savingSubscription, setSavingSubscription] = useState(false);

  // Renew Subscription Modal State
  const [renewModalBiz, setRenewModalBiz] = useState<any | null>(null);
  const [renewPlanOption, setRenewPlanOption] = useState<"1 year" | "6 months" | "1 month" | "custom">("1 year");
  const [renewCustomValue, setRenewCustomValue] = useState<number>(3);
  const [renewCustomUnit, setRenewCustomUnit] = useState<"days" | "months" | "years">("months");
  const [renewCustomAmount, setRenewCustomAmount] = useState<string>("2499");
  const [submittingRenew, setSubmittingRenew] = useState(false);

  // Manage existing business credentials modal state
  const [editOwnerName, setEditOwnerName] = useState("");
  const [editOwnerEmail, setEditOwnerEmail] = useState("");
  const [editOwnerPassword, setEditOwnerPassword] = useState("");
  const [editShowPassword, setEditShowPassword] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [editCredsCopied, setEditCredsCopied] = useState(false);

  const handleSingleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    callback: (url: string) => void,
    folder = "general"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showNotice("warning", "File Too Large", "Please choose an image under 25MB (it will be scaled down to 1MB).");
      return;
    }
    setUploadingMediaCount((c) => c + 1);
    try {
      const res = await uploadAPI.uploadSingle(file, folder);
      if (res.url) {
        callback(res.url);
      }
    } catch (err: any) {
      showNotice("danger", "Upload Failed", err.message || "Failed to upload image to Cloudinary.");
    } finally {
      setUploadingMediaCount((c) => Math.max(0, c - 1));
    }
  };

  const handleMultipleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    callback: (newUrls: string[]) => void,
    folder = "businesses/gallery"
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 25 * 1024 * 1024) {
        showNotice("warning", "File Skipped", `File "${file.name}" exceeds 25MB and was skipped.`);
        continue;
      }
      validFiles.push(file);
    }
    e.target.value = "";
    if (validFiles.length === 0) return;

    setUploadingMediaCount((c) => c + 1);
    try {
      const res = await uploadAPI.uploadMultiple(validFiles, folder);
      if (res.urls && res.urls.length > 0) {
        callback(res.urls);
      }
    } catch (err: any) {
      showNotice("danger", "Upload Failed", err.message || "Failed to upload images to Cloudinary.");
    } finally {
      setUploadingMediaCount((c) => Math.max(0, c - 1));
    }
  };

  const handleBackgroundLoadError = (err: any) => {
    if (err?.status === 401) return;
    console.warn("Admin portal sync notice:", err?.message || err);
    if (err?.message?.includes("Cannot connect to the API server")) {
      setApiOfflineMsg(err.message);
    }
  };

  // Load Dashboard Data
  const loadAdminDashboard = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDashboard();
      if (res.success) {
        setApiOfflineMsg("");
        setStats(res.stats);
        setRecentlyAdded(res.recentlyAdded || []);
        setExpiringSoonList(res.expiringSoonList || []);
        setOutOfSubscriptionList(res.outOfSubscriptionList || []);
      }
    } catch (err: any) {
      handleBackgroundLoadError(err);
    } finally {
      setLoading(false);
    }
  };

  // Load All Businesses
  const loadAllBusinesses = async () => {
    try {
      const res = await adminAPI.getBusinesses({
        search: bizSearch,
        city: bizCityFilter !== "all" ? bizCityFilter : "",
        subscriptionStatus: bizFilter !== "all" ? bizFilter : "",
        category: bizCategoryFilter !== "all" ? bizCategoryFilter : "",
        subcategory: bizSubcategoryFilter !== "all" ? bizSubcategoryFilter : "",
      });
      if (res.success && res.data) {
        setApiOfflineMsg("");
        setAllBusinesses(res.data);
      }
    } catch (err: any) {
      handleBackgroundLoadError(err);
    }
  };

  // Load Activity Logs
  const loadActivityLogs = async () => {
    try {
      const res = await adminAPI.getActivityLogs();
      if (res.success && res.data) {
        setApiOfflineMsg("");
        setActivityLogs(res.data);
      }
    } catch (err: any) {
      handleBackgroundLoadError(err);
    }
  };

  // Load Categories
  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      if (res.success && res.data) {
        setApiOfflineMsg("");
        const sorted = [...res.data].sort((a: any, b: any) =>
          String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
        );
        setCategoriesList(sorted);
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  // Load Hero Banners
  const loadBanners = async () => {
    try {
      const res = await adminAPI.getBanners();
      if (res.success && Array.isArray(res.data)) {
        setApiOfflineMsg("");
        setBannersList(res.data);
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  // Load Local Brands
  const loadLocalBrands = async () => {
    try {
      const res = await adminAPI.getLocalBrands();
      if (res.success && Array.isArray(res.data)) {
        setLocalBrandsList(res.data);
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  const openAddLocalBrandModal = () => {
    setEditingLocalBrand(null);
    setBrandName("");
    setBrandLogo("");
    setBrandLinkUrl("");
    setBrandCities(cities.length > 0 ? [cities[0].name] : []);
    setBrandBizSearch("");
    setShowLocalBrandModal(true);
  };

  const openEditLocalBrandModal = (brand: any) => {
    setEditingLocalBrand(brand);
    setBrandName(brand.name || "");
    setBrandLogo(brand.logo || "");
    setBrandLinkUrl(brand.linkUrl || "");
    setBrandCities(Array.isArray(brand.cities) ? [...brand.cities] : []);
    setBrandBizSearch("");
    setShowLocalBrandModal(true);
  };

  const handleBrandLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showNotice("warning", "File Too Large", "Please choose an image under 25MB.");
      return;
    }
    setUploadingBrandLogo(true);
    try {
      const res = await uploadAPI.uploadSingle(file, "local-brands");
      if (res.url) setBrandLogo(res.url);
    } catch (err: any) {
      showNotice("danger", "Upload Failed", err.message || "Failed to upload brand logo.");
    } finally {
      setUploadingBrandLogo(false);
    }
  };

  const handleSaveLocalBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) {
      showNotice("warning", "Brand Name Required", "Please enter the brand name.");
      return;
    }
    if (!brandLogo.trim()) {
      showNotice("warning", "Brand Logo Required", "Please upload a brand logo image.");
      return;
    }
    setSavingBrand(true);
    try {
      if (editingLocalBrand?._id) {
        await adminAPI.updateLocalBrand(editingLocalBrand._id, {
          name: brandName.trim(),
          logo: brandLogo.trim(),
          linkUrl: brandLinkUrl.trim(),
          cities: brandCities,
        });
      } else {
        await adminAPI.createLocalBrand({
          name: brandName.trim(),
          logo: brandLogo.trim(),
          linkUrl: brandLinkUrl.trim(),
          cities: brandCities,
        });
      }
      setShowLocalBrandModal(false);
      await loadLocalBrands();
    } catch (err: any) {
      showNotice("danger", "Save Failed", err.message || "Failed to save local brand.");
    } finally {
      setSavingBrand(false);
    }
  };

  const handleDeleteLocalBrand = (brand: any) => {
    showConfirm({
      tone: "danger",
      title: "Delete Local Brand?",
      message: `Remove "${brand.name}" from the homepage Local Brands marquee?`,
      confirmLabel: "Delete",
      onConfirm: async () => {
        setNoticeDialog(null);
        try {
          await adminAPI.deleteLocalBrand(brand._id);
          await loadLocalBrands();
        } catch (err: any) {
          showNotice("danger", "Delete Failed", err.message || "Failed to delete local brand.");
        }
      },
    });
  };

  // Load Dynamic Subscription Plans
  const loadSubscriptionPlans = async () => {
    try {
      const res = await adminAPI.getSubscriptionPlans();
      if (res.success && Array.isArray(res.data)) {
        setSubscriptionPlans(res.data);
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  const handleAddSubscriptionPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const durationValue = parseInt(planDurationValue, 10);
    const price = Number(planPriceInput);
    if (!durationValue || durationValue < 1) {
      showNotice("warning", "Invalid Duration", "Enter a duration number of at least 1.");
      return;
    }
    if (planPriceInput.trim() === "" || Number.isNaN(price) || price < 0) {
      showNotice("warning", "Invalid Price", "Enter a valid subscription price in rupees.");
      return;
    }
    setSavingPlan(true);
    try {
      const res = editingPlanId
        ? await adminAPI.updateSubscriptionPlan(editingPlanId, {
            durationValue,
            durationUnit: planDurationUnit,
            price,
          })
        : await adminAPI.createSubscriptionPlan({
            durationValue,
            durationUnit: planDurationUnit,
            price,
          });
      if (res.success) {
        setEditingPlanId(null);
        setPlanDurationValue("1");
        setPlanDurationUnit("month");
        setPlanPriceInput("");
        await loadSubscriptionPlans();
      }
    } catch (err: any) {
      showNotice("danger", editingPlanId ? "Update Plan Failed" : "Add Plan Failed", err.message || "Failed to save subscription plan.");
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeleteSubscriptionPlan = (plan: any) => {
    const label = `${plan.durationValue} ${plan.durationUnit === "year" ? (plan.durationValue === 1 ? "Year" : "Years") : (plan.durationValue === 1 ? "Month" : "Months")} (₹${Number(plan.price).toLocaleString()})`;
    showConfirm({
      tone: "danger",
      title: "Delete Subscription Plan?",
      message: `Remove plan "${label}"? Existing businesses on this plan will keep their current expiry, and it will be removed from the Add Business dropdown.`,
      confirmLabel: "Delete",
      onConfirm: async () => {
        setNoticeDialog(null);
        try {
          await adminAPI.deleteSubscriptionPlan(plan._id);
          await loadSubscriptionPlans();
        } catch (err: any) {
          showNotice("danger", "Delete Plan Failed", err.message || "Failed to remove plan.");
        }
      },
    });
  };

  // Backup, Import & Clear Data Handlers
  const handleDownloadBusinessBackup = async () => {
    setDownloadingBackup(true);
    try {
      const res = await adminAPI.backupBusinesses();
      const payload = res?.data;
      if (!payload || !Array.isArray(payload.businesses)) {
        throw new Error(res?.message || "Failed to generate backup payload.");
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vishwaas-businesses-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      await loadActivityLogs();
      showNotice(
        "success",
        "Backup Saved & Downloaded",
        `Exported ${payload.count} business listing(s) to your downloads folder and saved a server copy at ${res.backupPath || "backend/backups/vishwaas-businesses-backup.json"}.`
      );
    } catch (err: any) {
      showNotice("danger", "Backup Failed", err.message || "Could not export business backup.");
    } finally {
      setDownloadingBackup(false);
    }
  };

  const handleImportFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.businesses)
          ? parsed.businesses
          : Array.isArray(parsed?.data?.businesses)
            ? parsed.data.businesses
            : Array.isArray(parsed?.data)
              ? parsed.data
              : null;
      if (!list || list.length === 0) {
        showNotice("warning", "No Businesses Found", "The selected JSON file does not contain any valid business records.");
        return;
      }
      setImportFileName(file.name);
      setImportPreviewList(list);
    } catch {
      showNotice("danger", "Invalid JSON File", "Could not parse the selected file. Please select a valid Vishwaas JSON backup file.");
    }
  };

  const handleImportBusinessesSubmit = async () => {
    if (importPreviewList.length === 0) {
      showNotice("warning", "Select Backup File", "Choose a JSON backup file with business records first.");
      return;
    }
    setImportingBiz(true);
    try {
      const res = await adminAPI.importBusinesses(importPreviewList, importMode);
      setShowImportModal(false);
      setImportFileName("");
      setImportPreviewList([]);
      await Promise.all([
        loadAllBusinesses(),
        loadCategories(),
        refreshCities(),
        loadAdminDashboard(),
        loadActivityLogs(),
      ]);
      showNotice(
        "success",
        "Businesses Imported",
        res.message || `Import complete: ${res.created || 0} added, ${res.updated || 0} updated, ${res.skipped || 0} skipped.`
      );
    } catch (err: any) {
      showNotice("danger", "Import Failed", err.message || "Failed to import businesses from backup.");
    } finally {
      setImportingBiz(false);
    }
  };

  const openClearDataModal = () => {
    setClearTargets([]);
    setClearWarningStage(0);
    setClearConfirmText("");
    setShowClearDataModal(true);
  };

  const toggleClearTarget = (key: string) => {
    setClearTargets((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const loadReportBusinesses = async () => {
    try {
      const res = await adminAPI.getBusinesses({ limit: 5000 });
      if (res.success && Array.isArray(res.data)) {
        setReportBusinessesList(res.data);
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  const handleExecuteClearData = async () => {
    if (clearTargets.length === 0 || clearConfirmText.trim().toUpperCase() !== "CLEAR") return;
    setClearingData(true);
    try {
      const res = await adminAPI.clearData(clearTargets);
      setShowClearDataModal(false);
      setClearTargets([]);
      setClearWarningStage(0);
      setClearConfirmText("");
      await Promise.all([
        loadAdminDashboard(),
        loadAllBusinesses(),
        loadReportBusinesses(),
        loadCategories(),
        refreshCities(),
        loadBanners(),
        loadActivityLogs(),
      ]);
      showNotice(
        "success",
        "Selected Data Cleared",
        res.message || "Selected sections have been cleared and logged."
      );
    } catch (err: any) {
      showNotice("danger", "Clear Data Failed", err.message || "Failed to clear selected data.");
    } finally {
      setClearingData(false);
    }
  };

  // Initial Load on Auth
  useEffect(() => {
    if (user?.role === "admin") {
      loadAdminDashboard();
      loadAllBusinesses();
      loadReportBusinesses();
      loadActivityLogs();
      loadCategories();
      loadBanners();
      loadSubscriptionPlans();
      loadLocalBrands();
    }
  }, [user]);

  useEffect(() => {
    if ((activeTab === "reports" || activeTab === "analytics") && user?.role === "admin") {
      loadReportBusinesses();
    }
  }, [activeTab, user]);

  // Reload businesses on filter change
  useEffect(() => {
    if (activeTab === "businesses" && user?.role === "admin") {
      loadAllBusinesses();
    }
  }, [activeTab, bizSearch, bizCityFilter, bizFilter, bizCategoryFilter, bizSubcategoryFilter]);

  // Auto-refresh Activity Logs when viewing the Activity Logs tab
  useEffect(() => {
    if (activeTab !== "activity-logs" || user?.role !== "admin") return;
    loadActivityLogs();
    const interval = setInterval(loadActivityLogs, 10000);
    return () => clearInterval(interval);
  }, [activeTab, user]);

  // Handlers
  const handleUpdateStatus = async (bizId: string, newStatus: string) => {
    try {
      await adminAPI.updateBusiness(bizId, { status: newStatus });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      showNotice("danger", "Status Update Failed", err.message || "Failed to update business status.");
    }
  };

  const handleToggleVerified = async (bizId: string, current: boolean) => {
    try {
      await adminAPI.updateBusiness(bizId, { isVerified: !current });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      showNotice("danger", "Verification Error", err.message || "Failed to toggle verification.");
    }
  };

  const handleToggleFeatured = async (bizId: string, current: boolean) => {
    try {
      await adminAPI.updateBusiness(bizId, { isFeatured: !current });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      showNotice("danger", "Update Failed", err.message || "Failed to toggle top partner status.");
    }
  };

  const openRenewModal = (biz: any) => {
    setRenewModalBiz(biz);
    const currentDur = (biz?.subscription?.planDuration || "").toLowerCase();
    if (currentDur === "1 month" || currentDur === "6 months" || currentDur === "1 year") {
      setRenewPlanOption(currentDur);
    } else {
      setRenewPlanOption("1 year");
    }
    setRenewCustomValue(3);
    setRenewCustomUnit("months");
    setRenewCustomAmount("2499");
  };

  const computeRenewalDetails = (
    option: "1 year" | "6 months" | "1 month" | "custom",
    baseDateInput?: string | Date,
    customVal = 3,
    customUnit: "days" | "months" | "years" = "months",
    customAmtStr = "0"
  ) => {
    const now = new Date();
    const parsedBase = baseDateInput ? new Date(baseDateInput) : null;
    const startFrom =
      parsedBase && !Number.isNaN(parsedBase.getTime()) && parsedBase.getTime() > now.getTime()
        ? new Date(parsedBase.getTime())
        : new Date(now.getTime());

    const expiryDate = new Date(startFrom.getTime());
    let planDuration = "1 year";
    let amount = 8999;

    if (option === "1 month") {
      expiryDate.setMonth(expiryDate.getMonth() + 1);
      planDuration = "1 month";
      amount = 999;
    } else if (option === "6 months") {
      expiryDate.setMonth(expiryDate.getMonth() + 6);
      planDuration = "6 months";
      amount = 4999;
    } else if (option === "1 year") {
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      planDuration = "1 year";
      amount = 8999;
    } else {
      const qty = Math.max(1, Math.floor(Number(customVal) || 1));
      if (customUnit === "days") {
        expiryDate.setDate(expiryDate.getDate() + qty);
        planDuration = `${qty} ${qty === 1 ? "day" : "days"}`;
      } else if (customUnit === "months") {
        expiryDate.setMonth(expiryDate.getMonth() + qty);
        planDuration = `${qty} ${qty === 1 ? "month" : "months"}`;
      } else {
        expiryDate.setFullYear(expiryDate.getFullYear() + qty);
        planDuration = `${qty} ${qty === 1 ? "year" : "years"}`;
      }
      const parsedAmount = Number(customAmtStr);
      amount = Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0;
    }

    return { planDuration, amount, expiryDate };
  };

  const applyBusinessRenewal = async (
    bizId: string,
    planDuration: string,
    amount: number,
    expiryDate: Date
  ) => {
    const res = await adminAPI.updateBusiness(bizId, {
      subscription: {
        planDuration,
        status: "active",
        expiryDate,
        amount,
      },
      isFeatured: true,
    });
    if (res.success && res.business && editModalBiz?._id === bizId) {
      setEditModalBiz(res.business);
    }
    await loadAdminDashboard();
    await loadAllBusinesses();
  };

  const handleConfirmRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewModalBiz?._id) return;

    const { planDuration, amount, expiryDate } = computeRenewalDetails(
      renewPlanOption,
      renewModalBiz.subscription?.expiryDate,
      renewCustomValue,
      renewCustomUnit,
      renewCustomAmount
    );

    setSubmittingRenew(true);
    try {
      await applyBusinessRenewal(renewModalBiz._id, planDuration, amount, expiryDate);
      const renewedName = renewModalBiz.name;
      setRenewModalBiz(null);
      showNotice(
        "success",
        "Subscription Renewed",
        `"${renewedName}" has been renewed (${planDuration}, expires ${formatDate(expiryDate)}). Listing visibility and merchant credentials are now active.`
      );
    } catch (err: any) {
      showNotice("danger", "Renewal Failed", err.message || "Failed to renew subscription.");
    } finally {
      setSubmittingRenew(false);
    }
  };

  const handleDeleteBusiness = (bizId: string, name: string, onDeleted?: () => void) => {
    showConfirm({
      tone: "danger",
      title: "Delete Business Listing?",
      message: `Are you sure you want to permanently delete "${name}" from the directory? This action cannot be undone.`,
      confirmLabel: "Delete Listing",
      onConfirm: async () => {
        try {
          await adminAPI.deleteBusiness(bizId);
          onDeleted?.();
          await loadAdminDashboard();
          await loadAllBusinesses();
          showNotice("success", "Business Removed", `"${name}" was permanently removed from the directory.`);
        } catch (err: any) {
          showNotice("danger", "Delete Failed", err.message || "Failed to delete listing.");
        }
      },
    });
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showNotice("warning", "Missing Category Name", "Please enter a category name before saving.");
      return;
    }
    const createdName = newCatName.trim();
    setCreatingCat(true);
    try {
      await adminAPI.createCategory({
        name: createdName,
        description: newCatDesc.trim(),
        icon: newCatIcon || "Zap",
        image: newCatImage.trim() || undefined,
        subcategories: newCatSubcategories,
      });
      setNewCatName("");
      setNewCatDesc("");
      setNewCatImage("");
      setNewCatSubcategories([]);
      setShowAddCatModal(false);
      await loadCategories();
      await loadAllBusinesses();
      showNotice("success", "Category Created", `Category "${createdName}" was created successfully.`);
    } catch (err: any) {
      showNotice("danger", "Create Category Failed", err.message || "Failed to create category.");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleCreateCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) {
      showNotice("warning", "Missing City Name", "Please enter a city name to add.");
      return;
    }
    const addedCity = newCityName.trim();
    setCreatingCity(true);
    try {
      const res = await adminAPI.createCity({
        name: addedCity,
      });
      await refreshCities();
      setNewCityName("");
      showNotice("success", "City Added", res?.message || `City "${addedCity}" added successfully.`);
    } catch (err: any) {
      showNotice("danger", "Add City Failed", err.message || "Failed to add city.");
    } finally {
      setCreatingCity(false);
    }
  };

  const handleDeleteCity = (cityId: string, cityName: string) => {
    showConfirm({
      tone: "danger",
      title: "Delete City?",
      message: `Are you sure you want to remove "${cityName}" from the directory city list and Karnataka City Hubs?`,
      confirmLabel: "Delete City",
      onConfirm: async () => {
        try {
          await adminAPI.deleteCity(cityId);
          await refreshCities();
          showNotice("success", "City Removed", `"${cityName}" has been removed from the directory.`);
        } catch (err: any) {
          showNotice("danger", "Delete City Failed", err.message || "Failed to remove city.");
        }
      },
    });
  };

  const handleOpenEditCategory = (cat: any) => {
    setEditingCat(cat);
    setEditCatName(cat.name || "");
    setEditCatDesc(cat.description || "");
    const resolvedIcon =
      (cat.slug || "").includes("beauty") && (!cat.icon || cat.icon === "Sparkles")
        ? "Scissors"
        : cat.icon || "Zap";
    setEditCatIcon(resolvedIcon);
    setEditCatImage(cat.image || "");
    setEditCatSubcategories(Array.isArray(cat.subcategories) ? [...cat.subcategories] : []);
    setEditCatModal(true);
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    if (!editCatName.trim()) {
      showNotice("warning", "Missing Category Name", "Please enter a category name.");
      return;
    }
    const updatedName = editCatName.trim();
    setSavingCat(true);
    try {
      await adminAPI.updateCategory(editingCat._id, {
        name: updatedName,
        description: editCatDesc.trim(),
        icon: editCatIcon || "Zap",
        image: editCatImage.trim(),
        subcategories: editCatSubcategories,
      });
      setEditCatModal(false);
      setEditingCat(null);
      await loadCategories();
      await loadAllBusinesses();
      showNotice("success", "Category Updated", `Category "${updatedName}" updated successfully.`);
    } catch (err: any) {
      showNotice("danger", "Update Category Failed", err.message || "Failed to update category.");
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = (id: string, name: string) => {
    showConfirm({
      tone: "danger",
      title: "Delete Category?",
      message: `Are you sure you want to permanently delete category "${name}"?`,
      confirmLabel: "Delete Category",
      onConfirm: async () => {
        try {
          await adminAPI.deleteCategory(id);
          await loadCategories();
          await loadAllBusinesses();
          showNotice("success", "Category Deleted", `Category "${name}" was permanently deleted.`);
        } catch (err: any) {
          showNotice("danger", "Delete Category Failed", err.message || "Failed to delete category.");
        }
      },
    });
  };

  const loadBannerBizOptions = async () => {
    try {
      const res = await adminAPI.getBusinesses({ limit: 500 });
      if (res.success && Array.isArray(res.data)) {
        setBannerBizOptions(res.data);
      }
    } catch {
      // fallback to currently loaded allBusinesses
    }
  };

  const openAddBannerModal = () => {
    setEditingBanner(null);
    setBannerTitle("");
    setBannerSubtitle("");
    setBannerImage("");
    setBannerAccentColor("#044324");
    setBannerLinkUrl("");
    setBannerBizSearch("");
    setBannerIsActive(true);
    setShowAddBannerModal(true);
    loadBannerBizOptions();
  };

  const openEditBannerModal = (banner: any) => {
    setEditingBanner(banner);
    setBannerTitle(banner.title || "");
    setBannerSubtitle(banner.subtitle || "");
    setBannerImage(banner.image || "");
    setBannerAccentColor(banner.accentColor || "#044324");
    setBannerLinkUrl(banner.linkUrl || "");
    setBannerBizSearch("");
    setBannerIsActive(banner.isActive !== false);
    setShowAddBannerModal(true);
    loadBannerBizOptions();
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBannerImg(true);
    try {
      const res = await uploadAPI.uploadSingle(file, "banners");
      if (res.success && res.url) {
        setBannerImage(res.url);
      }
    } catch (err: any) {
      showNotice("danger", "Upload Failed", err.message || "Failed to upload banner image.");
    } finally {
      setUploadingBannerImg(false);
      e.target.value = "";
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerImage.trim()) {
      showNotice("warning", "Missing Banner Image", "Please upload an image for the hero banner.");
      return;
    }

    const payload = {
      title: bannerTitle.trim(),
      subtitle: bannerSubtitle.trim(),
      badgeText: "Vishwaas Verified",
      image: bannerImage.trim(),
      accentColor: bannerAccentColor || "#044324",
      linkUrl: bannerLinkUrl.trim(),
      isActive: bannerIsActive,
    };

    const bannerLabel = payload.title ? ` "${payload.title}"` : "";
    setSavingBanner(true);
    try {
      if (editingBanner?._id) {
        await adminAPI.updateBanner(editingBanner._id, payload);
        showNotice("success", "Banner Updated", `Hero banner${bannerLabel} updated successfully.`);
      } else {
        await adminAPI.createBanner(payload);
        showNotice("success", "Banner Added", `Hero banner${bannerLabel} added to the homepage slider.`);
      }
      setShowAddBannerModal(false);
      setEditingBanner(null);
      await loadBanners();
    } catch (err: any) {
      showNotice("danger", "Save Banner Failed", err.message || "Failed to save hero banner.");
    } finally {
      setSavingBanner(false);
    }
  };

  const handleDeleteBanner = (banner: any) => {
    const label = banner.title ? `"${banner.title}"` : "this hero banner";
    showConfirm({
      tone: "danger",
      title: "Delete Hero Banner?",
      message: `Are you sure you want to permanently remove ${label} from the homepage hero slider?`,
      confirmLabel: "Delete Banner",
      onConfirm: async () => {
        try {
          await adminAPI.deleteBanner(banner._id);
          await loadBanners();
          showNotice("success", "Banner Removed", `Hero banner ${banner.title ? `"${banner.title}" ` : ""}was deleted.`);
        } catch (err: any) {
          showNotice("danger", "Delete Banner Failed", err.message || "Failed to delete banner.");
        }
      },
    });
  };

  const startOrderingBanners = () => {
    setOrderedBannersDraft([...bannersList]);
    setPickedBannerIdx(null);
    setDraggedBannerIdx(null);
    setIsOrderingBanners(true);
  };

  const cancelOrderingBanners = () => {
    setIsOrderingBanners(false);
    setOrderedBannersDraft([]);
    setPickedBannerIdx(null);
    setDraggedBannerIdx(null);
  };

  const moveDraftBanner = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    setOrderedBannersDraft((prev) => {
      if (fromIdx < 0 || toIdx < 0 || fromIdx >= prev.length || toIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const clearLongPressTimer = () => {
    if (bannerLongPressTimer.current) {
      clearTimeout(bannerLongPressTimer.current);
      bannerLongPressTimer.current = null;
    }
  };

  const handleSaveBannerOrder = async () => {
    const orderedIds = orderedBannersDraft.map((b) => b._id).filter(Boolean);
    if (orderedIds.length === 0) return;
    setSavingBannerOrder(true);
    try {
      const res = await adminAPI.reorderBanners(orderedIds);
      if (res.success && Array.isArray(res.data)) {
        setBannersList(res.data);
      } else {
        await loadBanners();
      }
      setIsOrderingBanners(false);
      setOrderedBannersDraft([]);
      setPickedBannerIdx(null);
      setDraggedBannerIdx(null);
      showNotice("success", "Banner Order Saved", "Homepage hero banner slide order updated.");
    } catch (err: any) {
      showNotice("danger", "Reorder Failed", err.message || "Failed to save banner order.");
    } finally {
      setSavingBannerOrder(false);
    }
  };

  const handleSaveGeneralSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setTimeout(() => {
      setSavingSettings(false);
      setSettingGeneralSaved(true);
      setTimeout(() => setSettingGeneralSaved(false), 3000);
    }, 500);
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingPasswordMsg("");
    setSettingPasswordError("");

    if (!settingAdminOldPass.trim()) {
      setSettingPasswordError("Current password is required.");
      return;
    }
    if (settingAdminNewPass.length < 6) {
      setSettingPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (settingAdminNewPass !== settingAdminConfirmPass) {
      setSettingPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      const res = await authAPI.changePassword({
        currentPassword: settingAdminOldPass,
        newPassword: settingAdminNewPass,
      });
      if (res.success) {
        setSettingPasswordMsg("Password updated successfully!");
        setSettingAdminOldPass("");
        setSettingAdminNewPass("");
        setSettingAdminConfirmPass("");
      } else {
        setSettingPasswordError(res.message || "Failed to change password.");
      }
    } catch (err: any) {
      setSettingPasswordError(err.message || "Failed to change password.");
    }
  };

  const openEditBusinessModal = (
    biz: any,
    initialTab: "details" | "images" | "credentials" | "subscription" = "details"
  ) => {
    setEditModalBiz(biz);
    setEditModalTab(initialTab);
    setEditBizProfile(profileDataFromBusiness(biz, categoriesList));
    // Images
    setEditBizCover(biz.media?.coverImage || "");
    setEditBizLogo(biz.media?.logo || "");
    setEditBizGallery(Array.isArray(biz.media?.gallery) ? [...biz.media.gallery] : []);
    // Credentials
    setEditOwnerName(biz.owner?.name || biz.name);
    setEditOwnerEmail(biz.owner?.email || biz.contact?.email || "");
    setEditOwnerPassword("");
    setEditShowPassword(false);
    setEditCredsCopied(false);
  };

  const handleUpdateBusinessDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalBiz) return;
    if (!editBizProfile.name.trim()) {
      showNotice("warning", "Business Name Required", "Please enter the business name.");
      return;
    }
    if (!editBizProfile.phone.trim()) {
      showNotice("warning", "Phone Required", "Official contact phone number is required.");
      return;
    }

    setSavingDetails(true);
    try {
      const res = await adminAPI.updateBusiness(editModalBiz._id, {
        name: editBizProfile.name.trim(),
        category: editBizProfile.category,
        subcategory: editBizProfile.subcategory.trim(),
        tagline: editBizProfile.tagline.trim(),
        description: editBizProfile.description.trim(),
        contact: {
          phone: editBizProfile.phone.trim(),
          alternatePhone: editBizProfile.alternatePhone.trim(),
          whatsapp: editBizProfile.whatsapp.trim() || editBizProfile.phone.trim(),
          email: editBizProfile.email.trim(),
          website: editBizProfile.website.trim(),
          facebook: editBizProfile.facebook.trim(),
          instagram: editBizProfile.instagram.trim(),
          youtube: editBizProfile.youtube.trim(),
        },
        location: {
          city: editBizProfile.city,
          area: editBizProfile.area.trim(),
          pincode: editBizProfile.pincode.trim(),
          address: editBizProfile.address.trim() || `${editBizProfile.area}, ${editBizProfile.city}`,
          googleMapUrl: editBizProfile.googleMapUrl.trim(),
        },
        services: editBizProfile.services,
        amenities: editBizProfile.amenities,
        tags: editBizProfile.tags,
        workingHours: editBizProfile.workingHours.filter((h) => h.day.trim()),
      });
      await loadAdminDashboard();
      await loadAllBusinesses();
      setEditModalBiz(null);
      showNotice("success", "Business Updated", `All profile contents for "${editBizProfile.name.trim()}" were saved successfully.`);
    } catch (err: any) {
      showNotice("danger", "Update Failed", err.message || "Failed to update business details.");
    } finally {
      setSavingDetails(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalBiz) return;
    if (!editOwnerEmail.trim()) {
      showNotice("warning", "Email Required", "Owner email is required.");
      return;
    }
    setSavingCredentials(true);
    try {
      const res = await adminAPI.updateCredentials(editModalBiz._id, {
        ownerName: editOwnerName.trim(),
        ownerEmail: editOwnerEmail.trim(),
        ownerRole: "business",
        newPassword: editOwnerPassword.trim() || undefined,
      });

      if (res.success) {
        await loadAllBusinesses();
        showNotice("success", "Credentials Updated", "Account credentials were updated successfully.");
      }
    } catch (err: any) {
      showNotice("danger", "Update Failed", err.message || "Failed to update credentials.");
    } finally {
      setSavingCredentials(false);
    }
  };

  const handleUpdateBusinessMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalBiz) return;
    setSavingMedia(true);
    try {
      const res = await adminAPI.updateBusiness(editModalBiz._id, {
        coverImage: editBizCover.trim(),
        logo: editBizLogo.trim(),
        gallery: editBizGallery.filter(Boolean),
      });
      if (res.success) {
        await loadAllBusinesses();
        await loadAdminDashboard();
        showNotice("success", "Media Updated", "Business media images were updated successfully.");
      }
    } catch (err: any) {
      showNotice("danger", "Media Update Failed", err.message || "Failed to update business media.");
    } finally {
      setSavingMedia(false);
    }
  };

  const handleRenewBusinessPlan = async (
    bizId: string,
    duration: "1 month" | "6 months" | "1 year"
  ) => {
    const { planDuration, amount, expiryDate } = computeRenewalDetails(
      duration,
      editModalBiz?.subscription?.expiryDate
    );

    setSavingSubscription(true);
    try {
      await applyBusinessRenewal(bizId, planDuration, amount, expiryDate);
      showNotice("success", "Subscription Renewed", `Listing subscription renewed for ${planDuration}.`);
    } catch (err: any) {
      showNotice("danger", "Renewal Failed", err.message || "Failed to renew subscription.");
    } finally {
      setSavingSubscription(false);
    }
  };

  // Guard against SSR / Client Hydration Mismatches and unauthenticated access (redirects to /auth/login)
  if (!mounted || authLoading || !user || user.role !== "admin") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(160deg, #022413 0%, #01160b 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-sans, system-ui, -apple-system, BlinkMacSystemFont, sans-serif)",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              background: "#ffffff",
              padding: "0.55rem 1rem",
              borderRadius: "10px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.1rem",
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.2)",
            }}
          >
            <img src="/logo.png" alt="Vishwaas" style={{ height: "36px", width: "auto", objectFit: "contain" }} />
          </div>
          <div style={{ color: "#ffffff", fontWeight: 800, fontSize: "1.1rem", marginBottom: "0.3rem" }}>
            Vishwaas Admin Portal
          </div>
          <div style={{ color: "#94b4a2", fontSize: "0.8rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            {!mounted || authLoading ? "Loading Directory Admin Portal..." : "Redirecting to Portal Sign In..."}
          </div>
        </div>
      </div>
    );
  }

  // Derive counts from live state
  const activeBusinessesCount =
    stats?.activeBusinesses ||
    allBusinesses.filter((b) => b.subscription?.status === "active").length ||
    0;
  const totalBusinessesCount =
    stats?.totalBusinesses || allBusinesses.length || 0;
  const totalRevenueAmount = stats?.totalRevenue ?? 0;
  const expiringSoonCount =
    stats?.expiringSoonCount ?? expiringSoonList.length ?? 0;
  const expiredCount =
    stats?.expiredCount ?? outOfSubscriptionList.length ?? 0;

  const adminDisplayName = user?.name && user.name !== "Shimoga Service Admin" ? user.name : "Vishwaas Admin";
  const adminInitial = adminDisplayName.charAt(0).toUpperCase();

  const trafficSource = reportBusinessesList.length > 0 ? reportBusinessesList : allBusinesses;
  const platformTrafficTotals = {
    totalViews:
      stats?.platformTraffic?.totalViews ??
      trafficSource.reduce((acc, b) => acc + (Number(b?.metrics?.totalViews) || 0), 0),
    callClicks:
      stats?.platformTraffic?.totalCalls ??
      trafficSource.reduce((acc, b) => acc + (Number(b?.metrics?.callClicks) || 0), 0),
    whatsappClicks:
      stats?.platformTraffic?.totalWhatsapp ??
      trafficSource.reduce((acc, b) => acc + (Number(b?.metrics?.whatsappClicks) || 0), 0),
    directionsClicks:
      stats?.platformTraffic?.totalDirections ??
      trafficSource.reduce((acc, b) => acc + (Number(b?.metrics?.directionsClicks) || 0), 0),
  };

  const renderCompactTrafficReference = (
    m: { totalViews?: number; callClicks?: number; whatsappClicks?: number; directionsClicks?: number },
    titleLabel?: string
  ) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
      {titleLabel && (
        <div style={{ fontSize: "0.66rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {titleLabel}
        </div>
      )}
      <div className="admin-traffic-ref-grid">
        {[
          { label: "Visitors", val: m?.totalViews || 0, icon: <Eye size={12} color="#0f172a" />, bg: "#f1f5f9", valColor: "#0f172a" },
          { label: "Phone Calls", val: m?.callClicks || 0, icon: <Phone size={12} color="#059669" />, bg: "#ecfdf5", valColor: "#059669" },
          { label: "WhatsApp", val: m?.whatsappClicks || 0, icon: <MessageCircle size={12} color="#65a30d" />, bg: "#f7fee7", valColor: "#4d7c0f" },
          { label: "Directions", val: m?.directionsClicks || 0, icon: <MapPin size={12} color="#ea580c" />, bg: "#fff7ed", valColor: "#c2410c" },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "#f8faf8",
              border: "1px solid #e2ece5",
              borderRadius: "6px",
              padding: "0.42rem 0.6rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.4rem",
              minWidth: 0,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.62rem", color: "#64748b", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {item.label}
              </div>
              <div style={{ fontSize: "0.95rem", fontWeight: 800, color: item.valColor, lineHeight: 1.15 }}>
                {Number(item.val).toLocaleString("en-IN")}
              </div>
            </div>
            <div style={{ width: "24px", height: "24px", borderRadius: "5px", background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        background: "#eef2f6",
        fontFamily: "var(--font-sans, system-ui, -apple-system, BlinkMacSystemFont, sans-serif)",
      }}
    >
      {uploadingMediaCount > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            zIndex: 9999,
            background: "#044324",
            color: "#ffffff",
            padding: "0.75rem 1.25rem",
            borderRadius: "8px",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.25)",
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            fontSize: "0.85rem",
            fontWeight: 700,
          }}
        >
          <RefreshCw size={16} />
          <span>Scaling to &le;1MB &amp; uploading image...</span>
        </div>
      )}
      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* ═══════════════════════════════════════════════════════
          LEFT SIDEBAR (Fixed on Desktop, Slide-Over on Mobile)
         ═══════════════════════════════════════════════════════ */}
      <aside className={`admin-sidebar${sidebarOpen ? "" : " collapsed"}${mobileSidebarOpen ? " mobile-open" : ""}`}>
        {/* Brand Logo Header */}
        <div
          style={{
            padding: "1.4rem 1.15rem 1.6rem 1.4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.65rem",
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
            {/* Original Project Logo & Name */}
            <div
              style={{
                background: "#ffffff",
                padding: "0.35rem 0.6rem",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.18)",
              }}
            >
              <img
                src="/logo.png"
                alt="Vishwaas"
                style={{ height: "28px", width: "auto", objectFit: "contain", display: "block" }}
              />
            </div>

            <div style={{ lineHeight: 1.15 }}>
              <div
                style={{
                  fontSize: "1.05rem",
                  fontWeight: 800,
                  color: "#ffffff",
                  letterSpacing: "-0.01em",
                  whiteSpace: "nowrap",
                }}
              >
                Vishwaas
              </div>
              <div
                style={{
                  fontSize: "0.62rem",
                  letterSpacing: "0.06em",
                  color: "#86a895",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  marginTop: "0.15rem",
                  whiteSpace: "nowrap",
                }}
              >
                Directory Admin
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-sidebar-close-btn"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close sidebar menu"
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              borderRadius: "6px",
              width: "30px",
              height: "30px",
              alignItems: "center",
              justifyContent: "center",
              color: "#ecfccb",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav
          style={{
            flex: 1,
            padding: "1.2rem 0",
            display: "flex",
            flexDirection: "column",
            gap: "0.15rem",
            overflowY: "auto",
          }}
        >
          {[
            { id: "dashboard" as NavTab, label: "DASHBOARD", Icon: LayoutDashboard },
            { id: "businesses" as NavTab, label: "MANAGE BUSINESSES", Icon: Building2 },
            { id: "categories" as NavTab, label: "CATEGORIES", Icon: Layers },
            { id: "banners" as NavTab, label: "HERO BANNERS", Icon: ImageIcon },
            { id: "local-brands" as NavTab, label: "LOCAL BRANDS", Icon: Store },
            { id: "reports" as NavTab, label: "REPORTS", Icon: ClipboardList },
            { id: "analytics" as NavTab, label: "ANALYTICS", Icon: BarChart3 },
            { id: "activity-logs" as NavTab, label: "ACTIVITY LOGS", Icon: FileText },
            { id: "settings" as NavTab, label: "SETTINGS", Icon: Settings },
          ].map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => {
                  selectAdminTab(id);
                  setMobileSidebarOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.85rem",
                  padding: "0.75rem 1.4rem",
                  background: isActive ? "rgba(132, 204, 22, 0.14)" : "transparent",
                  color: isActive ? "#ffffff" : "#b8d0c2",
                  border: "none",
                  borderLeft: isActive ? "3px solid #84cc16" : "3px solid transparent",
                  fontSize: "0.78rem",
                  fontWeight: isActive ? 700 : 600,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  textAlign: "left",
                  width: "100%",
                  whiteSpace: "nowrap",
                  transition: "all 0.15s ease",
                }}
              >
                <Icon size={17} color={isActive ? "#84cc16" : "#86a895"} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Actions */}
        <div
          style={{
            padding: "1rem 1.4rem 1.25rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              color: "#94a3b8",
              textDecoration: "none",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              padding: "0.4rem 0",
              transition: "color 0.15s ease",
            }}
          >
            <ExternalLink size={15} />
            <span>RETURN TO SITE</span>
          </Link>

          <button
            onClick={logout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              color: "#94a3b8",
              background: "transparent",
              border: "none",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              padding: "0.4rem 0",
              cursor: "pointer",
              textAlign: "left",
              transition: "color 0.15s ease",
            }}
          >
            <LogOut size={15} />
            <span>LOGOUT</span>
          </button>

          <div
            style={{
              fontSize: "0.65rem",
              color: "rgba(255, 255, 255, 0.25)",
              letterSpacing: "0.04em",
              marginTop: "0.85rem",
              textTransform: "uppercase",
            }}
          >
            &copy; 2026 VISHWAAS DIRECTORY
          </div>
        </div>
      </aside>

      {/* Floating Middle-Left Sidebar Toggle Arrow */}
      <button
        type="button"
        className="admin-sidebar-toggle-btn"
        onClick={() => setSidebarOpen((prev) => !prev)}
        title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        style={{
          position: "fixed",
          top: "50%",
          left: sidebarOpen ? "250px" : "0px",
          transform: "translateY(-50%)",
          zIndex: 60,
          width: "24px",
          height: "48px",
          borderRadius: "0 8px 8px 0",
          background: "#022c17",
          border: "1px solid rgba(132, 204, 22, 0.25)",
          borderLeft: "none",
          color: "#ecfccb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "2px 0 8px rgba(2, 44, 23, 0.2)",
          transition: "left 0.2s ease",
        }}
      >
        {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      {/* ═══════════════════════════════════════════════════════
          RIGHT MAIN WRAPPER (Fluid on Mobile, Offset on Desktop)
         ═══════════════════════════════════════════════════════ */}
      <div className={`admin-main-wrap${sidebarOpen ? "" : " sidebar-collapsed"}`}>
        {/* Top Header System Bar (Sticky) */}
        <header
          className="admin-header-bar"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 40,
            height: "60px",
            background: "#ffffff",
            borderBottom: "1px solid #e2ece5",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 2.25rem",
            flexShrink: 0,
            boxShadow: "0 1px 2px rgba(4, 67, 36, 0.03)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0 }}>
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
              aria-label="Open navigation menu"
              style={{
                display: isMobileViewport ? "inline-flex" : undefined,
                background: "#044324",
                border: "none",
                borderRadius: "8px",
                width: "38px",
                height: "38px",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                cursor: "pointer",
                flexShrink: 0,
                boxShadow: "0 2px 6px rgba(4, 67, 36, 0.22)",
              }}
            >
              <Menu size={20} />
            </button>
            {/* Synchronized Global Date & Running Time */}
            <GlobalClock />
          </div>

          {/* Right Profile Emblem Only */}
          <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <div
              title={adminDisplayName}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "#f1f6f2",
                border: "1.5px solid #c3d7cb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                padding: "3px",
              }}
            >
              <img src="/logo.png" alt="Vishwaas" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard Body */}
        <main
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "2rem 2.25rem 3rem",
            background: "#f8faf8",
          }}
        >
          {/* Header Title Section */}
          <div style={{ marginBottom: "1.75rem" }}>
            <h1
              style={{
                fontSize: "1.85rem",
                fontWeight: 800,
                color: "#0f172a",
                letterSpacing: "-0.015em",
                marginBottom: "0.25rem",
              }}
            >
              System Dashboard
            </h1>
            <p style={{ color: "#64748b", fontSize: "0.88rem", margin: 0 }}>
              Welcome back, {adminDisplayName.split(" ")[0]}. Here is the real-time operational
              status of your Karnataka local services directory.
            </p>
          </div>

          {apiOfflineMsg && (
            <div
              style={{
                background: "#fffbeb",
                border: "1px solid #fcd34d",
                color: "#92400e",
                padding: "0.75rem 1rem",
                borderRadius: "8px",
                marginBottom: "1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                fontSize: "0.84rem",
                fontWeight: 600,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <AlertTriangle size={16} color="#b45309" />
                {apiOfflineMsg}
              </span>
              <button
                type="button"
                onClick={() => {
                  loadAdminDashboard();
                  loadAllBusinesses();
                  loadActivityLogs();
                  loadCategories();
                  loadBanners();
                }}
                style={{
                  padding: "0.35rem 0.75rem",
                  background: "#044324",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════
              ROW OF STAT CARDS (Dashboard Only)
             ═══════════════════════════════════════════════════════ */}
          {activeTab === "dashboard" && (
            <div className="admin-stat-cards">
            {[
              {
                key: "active-businesses",
                value: activeBusinessesCount,
                label: "ACTIVE BUSINESSES",
                icon: <Building2 size={16} />,
                iconBg: "#ecfdf5",
                iconColor: "#047857",
              },
              {
                key: "total-businesses",
                value: totalBusinessesCount,
                label: "TOTAL BUSINESSES",
                icon: <Store size={16} />,
                iconBg: "#f1f6f2",
                iconColor: "#044324",
              },
              {
                key: "total-revenue",
                value: `₹${Number(totalRevenueAmount).toLocaleString()}`,
                label: "TOTAL REVENUE",
                icon: <IndianRupee size={16} />,
                iconBg: "#ecfccb",
                iconColor: "#4d7c0f",
              },
              {
                key: "expiring-soon",
                value: expiringSoonCount,
                label: "EXPIRING SOON",
                icon: <AlertTriangle size={16} />,
                iconBg: "#fef3c7",
                iconColor: "#b45309",
              },
              {
                key: "expired",
                value: expiredCount,
                label: "EXPIRED",
                icon: <XCircle size={16} />,
                iconBg: "#fee2e2",
                iconColor: "#dc2626",
              },
            ].map((card) => (
              <div
                key={card.key}
                className="admin-stat-card"
                style={{
                  background: "#ffffff",
                  borderRadius: "4px",
                  border: "1px solid #e2e8f0",
                  padding: "1.1rem 1.15rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                  cursor: "default",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    className="admin-stat-value"
                    style={{
                      fontSize: "1.85rem",
                      fontWeight: 800,
                      color: "#0f172a",
                      lineHeight: 1,
                    }}
                  >
                    {card.value}
                  </div>
                  <div
                    className="admin-stat-label"
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      color: "#64748b",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      marginTop: "0.45rem",
                    }}
                  >
                    {card.label}
                  </div>
                </div>
                <div
                  className="admin-stat-icon"
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "4px",
                    background: card.iconBg,
                    color: card.iconColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {card.icon}
                </div>
              </div>
            ))}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════
              TAB CONTENT VIEWS
             ═══════════════════════════════════════════════════════ */}

          {/* ── TAB 1: DASHBOARD ── */}
          {activeTab === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
              {/* Compact Customer Traffic Reference Row */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "6px",
                  padding: "0.65rem 0.85rem",
                }}
              >
                {renderCompactTrafficReference(
                  platformTrafficTotals,
                  "Customer Traffic Reference (All Listings)"
                )}
              </div>

              {/* Expiring Soon & Expired Lists Side by Side */}
              <div className="admin-alerts-grid">
                {[
                  {
                    key: "expiring-soon-list",
                    title: "Expiring Soon (< 15 Days)",
                    icon: <AlertTriangle size={16} />,
                    headerColor: "#b45309",
                    items: expiringSoonList,
                    emptyText: "No subscriptions expiring in the next 15 days.",
                    rowBg: "#fef3c7",
                    nameColor: "#78350f",
                    subColor: "#92400e",
                    btnBg: "#ea580c",
                  },
                  {
                    key: "expired-list",
                    title: "Expired Business Listings",
                    icon: <XCircle size={16} />,
                    headerColor: "#dc2626",
                    items: outOfSubscriptionList,
                    emptyText: "No expired business subscriptions right now.",
                    rowBg: "#fee2e2",
                    nameColor: "#7f1d1d",
                    subColor: "#991b1b",
                    btnBg: "#dc2626",
                  },
                ].map((panel) => (
                  <div
                    key={panel.key}
                    style={{
                      background: "#ffffff",
                      borderRadius: "6px",
                      border: "1px solid #e2e8f0",
                      padding: "1.25rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.45rem",
                        color: panel.headerColor,
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        marginBottom: "0.75rem",
                      }}
                    >
                      {panel.icon}
                      <span>{panel.title}</span>
                    </div>
                    {panel.items.length === 0 ? (
                      <div style={{ color: "#64748b", fontSize: "0.82rem", padding: "1rem 0" }}>
                        {panel.emptyText}
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {panel.items.map((item) => (
                          <div
                            key={item._id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "0.75rem",
                              padding: "0.6rem 0.8rem",
                              background: panel.rowBg,
                              borderRadius: "4px",
                              fontSize: "0.82rem",
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, color: panel.nameColor }}>
                                {item.name}
                              </div>
                              <div style={{ fontSize: "0.72rem", color: panel.subColor }}>
                                {item.contact?.phone} &bull; {item.location?.city}
                                {panel.key === "expired-list" && " • Credentials Inactive & Hidden"}
                              </div>
                            </div>
                            <button
                              onClick={() => openRenewModal(item)}
                              style={{
                                padding: "0.3rem 0.65rem",
                                background: panel.btnBg,
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "4px",
                                fontWeight: 700,
                                fontSize: "0.75rem",
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                            >
                              Renew
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Recent Businesses Table */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  padding: "1.4rem",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1rem",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        fontSize: "1.05rem",
                        fontWeight: 700,
                        color: "#0f172a",
                        margin: 0,
                      }}
                    >
                      Recent Business Listings
                    </h3>
                    <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                      Latest local businesses and merchants onboarded to the directory
                    </p>
                  </div>
                  <button
                    onClick={() => selectAdminTab("businesses")}
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#044324",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    View All &rarr;
                  </button>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table
                    className="admin-data-table"
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "0.82rem",
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          borderBottom: "1px solid #e2e8f0",
                          color: "#64748b",
                          textAlign: "left",
                        }}
                      >
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>BUSINESS NAME</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CITY / AREA</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CATEGORY</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CONTACT</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>SUBSCRIPTION</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>JOINING DATE</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700, textAlign: "right" }}>
                          ACTIONS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentlyAdded.slice(0, 7).map((biz) => {
                        const subStyle = getSubscriptionHighlight(biz.subscription);
                        return (
                        <tr
                          key={biz._id}
                          style={{
                            background: subStyle.rowBg,
                            borderBottom: subStyle.rowBorder,
                            transition: "background 0.15s ease",
                          }}
                        >
                          <td style={{ padding: "0.75rem", fontWeight: 600, color: "#0f172a" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                              <img
                                src={
                                  biz.media?.coverImage ||
                                  biz.media?.logo ||
                                  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=150&q=80"
                                }
                                alt={biz.name}
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "4px",
                                  objectFit: "cover",
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 700 }}>{biz.name}</div>
                                <div style={{ fontSize: "0.72rem", color: "#64748b", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                                  <span>{biz.owner?.name || "Merchant Owner"}</span>
                                  <span
                                    style={{
                                      fontSize: "0.65rem",
                                      fontWeight: 700,
                                      padding: "0.08rem 0.35rem",
                                      borderRadius: "4px",
                                      background: biz.owner?.role === "admin" ? "#d1fae5" : "#f1f6f2",
                                      color: biz.owner?.role === "admin" ? "#047857" : "#475569",
                                      textTransform: "uppercase",
                                    }}
                                  >
                                    {biz.owner?.role === "admin" ? "Admin" : "Merchant"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            <div>{biz.location?.city || "Shivamogga"}</div>
                            {biz.location?.area && (
                              <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.1rem" }}>
                                {biz.location.area}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            <div>{biz.categoryName || "General"}</div>
                            {biz.subcategory && (
                              <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.1rem" }}>
                                {biz.subcategory}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            <div>{biz.contact?.phone || "-"}</div>
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            <div>{biz.subscription?.planDuration || "1 year"}</div>
                            <div style={{ marginTop: "0.15rem" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "0.1rem 0.42rem",
                                  borderRadius: "4px",
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  background:
                                    subStyle.status === "active" ? "transparent" : subStyle.badgeBg,
                                  color:
                                    subStyle.status === "active" ? "#64748b" : subStyle.badgeColor,
                                }}
                              >
                                {subStyle.status}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569", whiteSpace: "nowrap" }}>
                            {formatDate(biz.subscription?.registeredDate || biz.createdAt)}
                          </td>
                          <td style={{ padding: "0.75rem", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                              <Link
                                href={`/business/${biz.slug}`}
                                title="View public directory listing"
                                style={{
                                  padding: "0.35rem 0.55rem",
                                  background: "#f1f5f9",
                                  borderRadius: "4px",
                                  color: "#334155",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  textDecoration: "none",
                                }}
                              >
                                <ExternalLink size={13} />
                              </Link>
                              <button
                                onClick={() => openEditBusinessModal(biz, "details")}
                                title="Edit business profile, images, credentials & subscription"
                                style={{
                                  padding: "0.35rem 0.55rem",
                                  background: "#f1f5f9",
                                  color: "#044324",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                }}
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteBusiness(biz._id, biz.name)
                                }
                                title="Delete listing"
                                style={{
                                  padding: "0.35rem 0.55rem",
                                  background: "#fee2e2",
                                  color: "#b91c1c",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: ALL BUSINESSES ── */}
          {activeTab === "businesses" && (
            <div
              style={{
                background: "#ffffff",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                padding: "1.4rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    All Directory Business Listings
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0 }}>
                    Search and manage verified businesses across all Karnataka cities
                  </p>
                </div>

                <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
                  <button
                    onClick={() => setShowAddCityModal(true)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.55rem 1rem",
                      background: "#ffffff",
                      color: "#0f172a",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      boxShadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
                    }}
                  >
                    <MapPin size={15} /> Manage Cities ({cities.length})
                  </button>
                  <Link
                    href="/admin/businesses/new"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      padding: "0.55rem 1.1rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      textDecoration: "none",
                      boxShadow: "0 2px 4px rgba(4, 67, 36, 0.25)",
                    }}
                  >
                    <Plus size={16} /> Add New Business
                  </Link>

                  {/* Top-Right Export Dropdown (PDF / CSV) */}
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() =>
                        setExportMenuOpen((prev) => (prev === "businesses" ? null : "businesses"))
                      }
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        padding: "0.55rem 0.95rem",
                        background: "#f1f6f2",
                        color: "#044324",
                        border: "1px solid #c3d7cb",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        cursor: "pointer",
                      }}
                    >
                      <Download size={15} />
                      <span>Export</span>
                      <ChevronDown size={14} />
                    </button>

                    {exportMenuOpen === "businesses" && (
                      <div
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "calc(100% + 6px)",
                          zIndex: 50,
                          minWidth: "165px",
                          background: "#ffffff",
                          border: "1px solid #d1e3d8",
                          borderRadius: "8px",
                          boxShadow: "0 12px 28px rgba(4, 67, 36, 0.16)",
                          overflow: "hidden",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleExportBusinesses("pdf")}
                          style={{
                            width: "100%",
                            padding: "0.58rem 0.85rem",
                            background: "#ffffff",
                            border: "none",
                            borderBottom: "1px solid #f1f5f9",
                            textAlign: "left",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.45rem",
                          }}
                        >
                          <FileText size={14} color="#dc2626" /> Export as PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportBusinesses("csv")}
                          style={{
                            width: "100%",
                            padding: "0.58rem 0.85rem",
                            background: "#ffffff",
                            border: "none",
                            textAlign: "left",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.45rem",
                          }}
                        >
                          <Table2 size={14} color="#047857" /> Export as CSV
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Filter Bar */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "0.85rem",
                  padding: "0.85rem",
                  background: "#f8faf8",
                  borderRadius: "6px",
                  border: "1px solid #e2ece5",
                }}
              >
                {/* Search */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    padding: "0.4rem 0.75rem",
                    flex: "1 1 240px",
                  }}
                >
                  <Search size={14} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search by business name, phone, or email..."
                    value={bizSearch}
                    onChange={(e) => setBizSearch(e.target.value)}
                    style={{
                      border: "none",
                      outline: "none",
                      width: "100%",
                      fontSize: "0.82rem",
                    }}
                  />
                </div>

                {/* Category Filter */}
                <CustomSelect
                  value={bizCategoryFilter}
                  onChange={(val) => {
                    setBizCategoryFilter(val);
                    setBizSubcategoryFilter("all");
                  }}
                  leftIcon={<Layers size={14} color="#047857" />}
                  width="auto"
                  minWidth="195px"
                  menuMinWidth="230px"
                  title="Filter by Category"
                  options={[
                    { value: "all", label: `All Categories (${categoriesList.length})` },
                    ...categoriesList.map((c) => ({ value: c._id, label: c.name })),
                  ]}
                />

                {/* Subcategory Filter (when selected category has subcategories) */}
                {(() => {
                  const selectedCatObj = categoriesList.find(
                    (c) => c._id === bizCategoryFilter || c.slug === bizCategoryFilter
                  );
                  const subList: string[] = Array.isArray(selectedCatObj?.subcategories)
                    ? selectedCatObj.subcategories
                    : [];
                  if (subList.length === 0) return null;
                  return (
                    <CustomSelect
                      value={bizSubcategoryFilter}
                      onChange={setBizSubcategoryFilter}
                      width="auto"
                      minWidth="190px"
                      menuMinWidth="230px"
                      title="Filter by Subcategory"
                      options={[
                        { value: "all", label: "All Subcategories" },
                        ...subList.map((s) => ({ value: s, label: s })),
                      ]}
                    />
                  );
                })()}

                {/* City Filter */}
                <CustomSelect
                  value={bizCityFilter}
                  onChange={setBizCityFilter}
                  leftIcon={<MapPin size={14} color="#65a30d" />}
                  width="auto"
                  minWidth="185px"
                  menuMinWidth="210px"
                  title="Filter by City"
                  options={[
                    { value: "all", label: "All Karnataka Cities" },
                    ...cities.map((c) => ({ value: c.name, label: c.name })),
                  ]}
                />

                {/* Subscription Status Filter */}
                <CustomSelect
                  value={bizFilter}
                  onChange={setBizFilter}
                  leftIcon={<Clock size={14} color="#047857" />}
                  width="auto"
                  minWidth="175px"
                  menuMinWidth="205px"
                  menuAlign="right"
                  title="Filter by Subscription Status"
                  options={[
                    { value: "all", label: "All Subscriptions" },
                    { value: "active", label: "Active Only" },
                    { value: "expiring_soon", label: "Expiring Soon (< 15d)" },
                    { value: "expired", label: "Expired Only" },
                  ]}
                />
              </div>

              {/* Quick Category Chips */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  overflowX: "auto",
                  paddingBottom: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setBizCategoryFilter("all");
                    setBizSubcategoryFilter("all");
                  }}
                  style={{
                    padding: "0.25rem 0.65rem",
                    borderRadius: "20px",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    border: bizCategoryFilter === "all" ? "1px solid #044324" : "1px solid #e2ece5",
                    background: bizCategoryFilter === "all" ? "#044324" : "#ffffff",
                    color: bizCategoryFilter === "all" ? "#ffffff" : "#475569",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    transition: "all 0.15s ease",
                  }}
                >
                  All
                </button>
                {categoriesList.map((cat) => {
                  const isSelected = bizCategoryFilter === cat._id || bizCategoryFilter === cat.slug;
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        setBizCategoryFilter(isSelected ? "all" : cat._id);
                        setBizSubcategoryFilter("all");
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.25rem 0.65rem",
                        borderRadius: "20px",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        border: isSelected ? "1px solid #65a30d" : "1px solid #e2ece5",
                        background: isSelected ? "#ecfccb" : "#ffffff",
                        color: isSelected ? "#044324" : "#475569",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {renderCategoryIcon(cat.icon, 13, isSelected ? "#044324" : "#64748b")}
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Table */}
              <div style={{ overflowX: "auto" }}>
                <table
                  className="admin-data-table"
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "0.82rem",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        borderBottom: "1px solid #e2e8f0",
                        color: "#64748b",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>BUSINESS NAME</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CITY / AREA</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CATEGORY</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CONTACT</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>SUBSCRIPTION</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>JOINING DATE</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700, textAlign: "right" }}>
                        ACTIONS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBusinesses.map((b) => {
                      const subStyle = getSubscriptionHighlight(b.subscription);
                      return (
                      <tr
                        key={b._id}
                        style={{
                          background: subStyle.rowBg,
                          borderBottom: subStyle.rowBorder,
                          transition: "background 0.15s ease",
                        }}
                      >
                        <td style={{ padding: "0.75rem", fontWeight: 700, color: "#0f172a" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                            <img
                              src={
                                b.media?.coverImage ||
                                b.media?.logo ||
                                "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=150&q=80"
                              }
                              alt={b.name}
                              style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "4px",
                                objectFit: "cover",
                              }}
                            />
                            <div>
                              <div>{b.name}</div>
                              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                {b.slug}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          <div>{b.location?.city || "Shivamogga"}</div>
                          {b.location?.area && (
                            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.1rem" }}>
                              {b.location.area}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          <div>{b.categoryName || "General"}</div>
                          {b.subcategory && (
                            <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.1rem" }}>
                              {b.subcategory}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          <div>{b.contact?.phone || "-"}</div>
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          <div>{b.subscription?.planDuration || "1 year"}</div>
                          <div style={{ marginTop: "0.15rem" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "0.1rem 0.42rem",
                                borderRadius: "4px",
                                fontSize: "0.68rem",
                                fontWeight: 700,
                                background:
                                  subStyle.status === "active" ? "transparent" : subStyle.badgeBg,
                                color:
                                  subStyle.status === "active" ? "#64748b" : subStyle.badgeColor,
                              }}
                            >
                              {subStyle.status}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569", whiteSpace: "nowrap" }}>
                          {formatDate(b.subscription?.registeredDate || b.createdAt)}
                        </td>
                        <td style={{ padding: "0.75rem", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                            <Link
                              href={`/business/${b.slug}`}
                              title="View public page"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#f1f5f9",
                                borderRadius: "4px",
                                color: "#334155",
                                textDecoration: "none",
                                display: "inline-flex",
                                alignItems: "center",
                              }}
                            >
                              <ExternalLink size={13} />
                            </Link>
                            <button
                              onClick={() => openEditBusinessModal(b, "details")}
                              title="Edit business (Details, Images, Credentials & Renew)"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#f0fdf4",
                                color: "#044324",
                                border: "1px solid #bbf7d0",
                                borderRadius: "4px",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteBusiness(b._id, b.name)}
                              title="Delete listing"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#fee2e2",
                                color: "#b91c1c",
                                border: "none",
                                borderRadius: "4px",
                                cursor: "pointer",
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TAB 3: CATEGORIES ── */}
          {activeTab === "categories" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Categories List */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  padding: "1.4rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.15rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0f172a", margin: 0 }}>
                      Active Directory Categories ({categoriesList.length})
                    </h3>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                      Categories with photos, icons and direct listing filters
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddCatModal(true)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.55rem 1.1rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: "0 2px 4px rgba(4, 67, 36, 0.2)",
                    }}
                  >
                    <Plus size={15} /> Add Category
                  </button>
                </div>

                <div className="admin-categories-grid">
                  {categoriesList.map((cat) => (
                    <div
                      key={cat._id}
                      style={{
                        background: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                        transition: "transform 0.15s ease, box-shadow 0.15s ease",
                      }}
                    >
                      {/* Image / Header Banner */}
                      <div
                        className="admin-cat-banner"
                        style={{
                          position: "relative",
                          background: "#f1f8f3",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                        }}
                      >
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <div style={{ color: "#044324", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            {renderCategoryIcon(cat.icon, 28, "#044324", cat.slug)}
                          </div>
                        )}
                        <div
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            display: "flex",
                            gap: "0.3rem",
                            background: "rgba(255,255,255,0.85)",
                            backdropFilter: "blur(4px)",
                            padding: "0.2rem 0.35rem",
                            borderRadius: "6px",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                          }}
                        >
                          <button
                            onClick={() => handleOpenEditCategory(cat)}
                            title="Edit Category & Photo"
                            style={{
                              background: "transparent",
                              border: "none",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.2rem",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              color: "#0f172a",
                              padding: "0.15rem 0.3rem",
                            }}
                          >
                            <Edit2 size={12} color="#044324" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat._id, cat.name)}
                            title="Delete Category"
                            style={{
                              background: "transparent",
                              border: "none",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              color: "#dc2626",
                              padding: "0.15rem 0.3rem",
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="admin-cat-body" style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
                        <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.86rem", display: "flex", alignItems: "center", gap: "0.38rem" }}>
                          <span style={{ color: "#044324" }}>{renderCategoryIcon(cat.icon, 14, "#044324", cat.slug)}</span>
                          <span>{cat.name}</span>
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "#047857", marginTop: "0.12rem", fontFamily: "monospace" }}>
                          /{cat.slug}
                        </div>
                        {cat.description ? (
                          <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.3rem", lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {cat.description}
                          </div>
                        ) : (
                          <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontStyle: "italic", marginTop: "0.3rem" }}>
                            No description provided
                          </div>
                        )}

                        {/* Subcategories under this category (read-only; manage via Edit modal) */}
                        <div style={{ marginTop: "0.55rem", paddingTop: "0.5rem", borderTop: "1px dashed #e2e8f0" }}>
                          <div style={{ fontSize: "0.66rem", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.32rem" }}>
                            Subcategories ({Array.isArray(cat.subcategories) ? cat.subcategories.length : 0})
                          </div>
                          {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.24rem" }}>
                              {cat.subcategories.map((sub: string, idx: number) => (
                                <span
                                  key={`${sub}-${idx}`}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    background: "#f1f6f2",
                                    color: "#334155",
                                    border: "1px solid #e2ece5",
                                    borderRadius: "999px",
                                    padding: "0.1rem 0.44rem",
                                    fontSize: "0.64rem",
                                    fontWeight: 600,
                                  }}
                                >
                                  {sub}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontStyle: "italic" }}>
                              No subcategories yet (use Edit to add)
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3B: HERO BANNERS ── */}
          {activeTab === "banners" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  padding: "1.4rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                    marginBottom: "1.15rem",
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0f172a", margin: 0 }}>
                      Homepage Hero Slider Banners ({bannersList.length})
                    </h3>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                      Manage the expandable multi-banner slider shown in the homepage hero section
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                    {bannersList.length > 1 && (
                      isOrderingBanners ? (
                        <>
                          <button
                            type="button"
                            onClick={cancelOrderingBanners}
                            disabled={savingBannerOrder}
                            style={{
                              padding: "0.52rem 0.95rem",
                              background: "#f1f5f9",
                              color: "#334155",
                              border: "1px solid #cbd5e1",
                              borderRadius: "6px",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              cursor: savingBannerOrder ? "not-allowed" : "pointer",
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveBannerOrder}
                            disabled={savingBannerOrder}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.35rem",
                              padding: "0.55rem 1.05rem",
                              background: "#65a30d",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "6px",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              cursor: savingBannerOrder ? "not-allowed" : "pointer",
                              opacity: savingBannerOrder ? 0.7 : 1,
                            }}
                          >
                            <Check size={15} /> {savingBannerOrder ? "Saving Order..." : "Save Order"}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={startOrderingBanners}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.4rem",
                            padding: "0.52rem 1rem",
                            background: "#f1f6f2",
                            color: "#044324",
                            border: "1px solid #c3d7cb",
                            borderRadius: "6px",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          <ArrowUpDown size={15} /> Order Banners
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={openAddBannerModal}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        padding: "0.55rem 1.1rem",
                        background: "#044324",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 2px 4px rgba(4, 67, 36, 0.2)",
                      }}
                    >
                      <Plus size={15} /> Add Banner
                    </button>
                  </div>
                </div>

                {isOrderingBanners && (
                  <div
                    style={{
                      marginBottom: "1rem",
                      padding: "0.7rem 0.95rem",
                      background: "#ecfdf5",
                      border: "1px solid #a7f3d0",
                      borderRadius: "8px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: "#044324",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                  >
                    <span>
                      {pickedBannerIdx !== null
                        ? `Slide #${pickedBannerIdx + 1} selected — right-click, tap, or drop on the destination card to place it.`
                        : "Order Mode: Drag & drop, long-press (hold), or right-click a banner to pick it up and move it to a new position."}
                    </span>
                    {pickedBannerIdx !== null && (
                      <button
                        type="button"
                        onClick={() => setPickedBannerIdx(null)}
                        style={{
                          background: "#ffffff",
                          border: "1px solid #a7f3d0",
                          color: "#044324",
                          borderRadius: "6px",
                          padding: "0.22rem 0.6rem",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                )}

                {bannersList.length === 0 ? (
                  <div
                    style={{
                      padding: "2.5rem",
                      textAlign: "center",
                      background: "#f8faf8",
                      border: "1px dashed #cbd5e1",
                      borderRadius: "8px",
                      color: "#64748b",
                    }}
                  >
                    <ImageIcon size={28} color="#94a3b8" style={{ marginBottom: "0.5rem" }} />
                    <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "#0f172a" }}>
                      No hero banners added yet
                    </div>
                    <p style={{ fontSize: "0.8rem", margin: "0.25rem 0 1rem" }}>
                      Click Add Banner to publish promotional slides to the homepage hero carousel.
                    </p>
                    <button
                      type="button"
                      onClick={openAddBannerModal}
                      style={{
                        padding: "0.5rem 1rem",
                        background: "#044324",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      + Add First Banner
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
                      gap: "1rem",
                    }}
                  >
                    {(isOrderingBanners ? orderedBannersDraft : bannersList).map((banner, idx) => {
                      const accent = banner.accentColor || "#044324";
                      const hasBannerText = Boolean(banner.title?.trim() || banner.subtitle?.trim());
                      const isPicked = isOrderingBanners && pickedBannerIdx === idx;
                      const isDropTarget = isOrderingBanners && pickedBannerIdx !== null && pickedBannerIdx !== idx;
                      return (
                        <div
                          key={banner._id || idx}
                          draggable={isOrderingBanners}
                          onDragStart={() => {
                            if (!isOrderingBanners) return;
                            setDraggedBannerIdx(idx);
                            setPickedBannerIdx(idx);
                          }}
                          onDragOver={(e) => {
                            if (isOrderingBanners) e.preventDefault();
                          }}
                          onDrop={(e) => {
                            if (!isOrderingBanners) return;
                            e.preventDefault();
                            if (draggedBannerIdx !== null && draggedBannerIdx !== idx) {
                              moveDraftBanner(draggedBannerIdx, idx);
                            }
                            setDraggedBannerIdx(null);
                            setPickedBannerIdx(null);
                          }}
                          onDragEnd={() => {
                            setDraggedBannerIdx(null);
                          }}
                          onContextMenu={(e) => {
                            if (!isOrderingBanners) return;
                            e.preventDefault();
                            if (pickedBannerIdx === null) {
                              setPickedBannerIdx(idx);
                            } else if (pickedBannerIdx === idx) {
                              setPickedBannerIdx(null);
                            } else {
                              moveDraftBanner(pickedBannerIdx, idx);
                              setPickedBannerIdx(null);
                            }
                          }}
                          onPointerDown={(e) => {
                            if (!isOrderingBanners || (e.pointerType === "mouse" && e.button !== 0)) return;
                            clearLongPressTimer();
                            bannerLongPressTriggered.current = false;
                            bannerLongPressTimer.current = setTimeout(() => {
                              bannerLongPressTriggered.current = true;
                              setPickedBannerIdx(idx);
                            }, 350);
                          }}
                          onPointerUp={clearLongPressTimer}
                          onPointerCancel={clearLongPressTimer}
                          onPointerLeave={clearLongPressTimer}
                          onClick={() => {
                            if (!isOrderingBanners) return;
                            if (bannerLongPressTriggered.current) {
                              bannerLongPressTriggered.current = false;
                              return;
                            }
                            if (pickedBannerIdx !== null && pickedBannerIdx !== idx) {
                              moveDraftBanner(pickedBannerIdx, idx);
                              setPickedBannerIdx(null);
                            } else if (pickedBannerIdx === idx) {
                              setPickedBannerIdx(null);
                            }
                          }}
                          style={{
                            border: isPicked
                              ? "2px solid #84cc16"
                              : isDropTarget
                              ? "2px dashed #047857"
                              : "1px solid #e2e8f0",
                            borderRadius: "10px",
                            overflow: "hidden",
                            background: "#ffffff",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            boxShadow: isPicked
                              ? "0 10px 24px rgba(4, 67, 36, 0.22)"
                              : "0 1px 3px rgba(15, 23, 42, 0.05)",
                            cursor: isOrderingBanners ? (isPicked ? "grabbing" : "grab") : "default",
                            transform: isPicked ? "scale(1.02)" : "scale(1)",
                            transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
                            userSelect: isOrderingBanners ? "none" : "auto",
                          }}
                        >
                          <div>
                            {/* Visual Slide Preview */}
                            <div
                              style={{
                                position: "relative",
                                height: "138px",
                                background: accent === "none" ? "#0f172a" : accent,
                                overflow: "hidden",
                              }}
                            >
                              {banner.image && (
                                <img
                                  src={banner.image}
                                  alt={banner.title || `Banner ${idx + 1}`}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                              )}
                              <div
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  background:
                                    accent === "none"
                                      ? hasBannerText
                                        ? "linear-gradient(95deg, rgba(15,23,42,0.52) 0%, rgba(15,23,42,0.18) 55%, transparent 100%)"
                                        : "none"
                                      : hasBannerText
                                      ? `linear-gradient(95deg, ${accent}eb 0%, ${accent}b8 48%, rgba(2,44,23,0.18) 100%)`
                                      : `linear-gradient(180deg, rgba(2,44,23,0.04) 0%, ${accent}38 100%)`,
                                }}
                              />
                              <div
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  padding: "0.9rem 1rem",
                                  color: "#ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "space-between",
                                }}
                              >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                                  <span
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 800,
                                      background: isPicked ? "#84cc16" : "rgba(2, 44, 23, 0.72)",
                                      color: isPicked ? "#022c17" : "#ffffff",
                                      padding: "0.18rem 0.55rem",
                                      borderRadius: "999px",
                                    }}
                                  >
                                    Slide #{isOrderingBanners ? idx + 1 : banner.order !== undefined ? banner.order + 1 : idx + 1}
                                    {isPicked ? " • Moving" : ""}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "0.68rem",
                                      fontWeight: 800,
                                      padding: "0.15rem 0.5rem",
                                      borderRadius: "999px",
                                      background: banner.isActive !== false ? "#dcfce7" : "#fee2e2",
                                      color: banner.isActive !== false ? "#166534" : "#991b1b",
                                    }}
                                  >
                                    {banner.isActive !== false ? "ACTIVE" : "HIDDEN"}
                                  </span>
                                </div>
                                {hasBannerText && (
                                  <div style={{ maxWidth: "78%" }}>
                                    {banner.title && (
                                      <div style={{ fontSize: "1rem", fontWeight: 800, lineHeight: 1.2 }}>
                                        {banner.title}
                                      </div>
                                    )}
                                    {banner.subtitle && (
                                      <div style={{ fontSize: "0.76rem", opacity: 0.92, marginTop: "0.15rem" }}>
                                        {banner.subtitle}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div style={{ padding: "0.8rem 0.95rem", fontSize: "0.78rem", color: "#475569", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                              <div>
                                <strong>Text Overlay:</strong> {hasBannerText ? banner.title || banner.subtitle : "Image only (no overlay text)"}
                                {banner.badgeText ? ` • Badge: ${banner.badgeText}` : ""}
                              </div>
                              <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                <strong>Linked Business:</strong>{" "}
                                {(() => {
                                  const rawLink = banner.linkUrl || "";
                                  if (!rawLink) return "None (Not clickable)";
                                  const matched = (bannerBizOptions.length ? bannerBizOptions : allBusinesses).find(
                                    (b) => `/business/${b.slug}` === rawLink
                                  );
                                  return matched ? `${matched.name} (${matched.location?.city || ""})` : rawLink;
                                })()}
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              padding: "0.65rem 0.95rem",
                              borderTop: "1px solid #f1f5f9",
                              background: "#f8faf8",
                              display: "flex",
                              justifyContent: isOrderingBanners ? "space-between" : "flex-end",
                              alignItems: "center",
                              gap: "0.45rem",
                            }}
                          >
                            {isOrderingBanners ? (
                              <>
                                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: isPicked ? "#044324" : "#64748b" }}>
                                  {isPicked
                                    ? "Picked — click/right-click target slot"
                                    : isDropTarget
                                    ? "Click or drop here to place"
                                    : "Long-press, drag, or right-click"}
                                </span>
                                <div style={{ display: "flex", gap: "0.3rem" }}>
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      moveDraftBanner(idx, idx - 1);
                                    }}
                                    title="Move earlier"
                                    style={{
                                      padding: "0.28rem 0.45rem",
                                      background: "#ffffff",
                                      color: "#044324",
                                      border: "1px solid #cbd5e1",
                                      borderRadius: "5px",
                                      cursor: idx === 0 ? "not-allowed" : "pointer",
                                      opacity: idx === 0 ? 0.45 : 1,
                                    }}
                                  >
                                    <ChevronLeft size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === orderedBannersDraft.length - 1}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      moveDraftBanner(idx, idx + 1);
                                    }}
                                    title="Move later"
                                    style={{
                                      padding: "0.28rem 0.45rem",
                                      background: "#ffffff",
                                      color: "#044324",
                                      border: "1px solid #cbd5e1",
                                      borderRadius: "5px",
                                      cursor: idx === orderedBannersDraft.length - 1 ? "not-allowed" : "pointer",
                                      opacity: idx === orderedBannersDraft.length - 1 ? 0.45 : 1,
                                    }}
                                  >
                                    <ChevronRight size={13} />
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditBannerModal(banner)}
                                  style={{
                                    padding: "0.35rem 0.7rem",
                                    background: "#f1f6f2",
                                    color: "#044324",
                                    border: "1px solid #c3d7cb",
                                    borderRadius: "5px",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                  }}
                                >
                                  <Edit2 size={12} /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBanner(banner)}
                                  style={{
                                    padding: "0.35rem 0.7rem",
                                    background: "#fef2f2",
                                    color: "#dc2626",
                                    border: "1px solid #fecaca",
                                    borderRadius: "5px",
                                    fontSize: "0.75rem",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.25rem",
                                  }}
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── LOCAL BRANDS MARQUEE MANAGEMENT ── */}
          {activeTab === "local-brands" && (
            <div
              style={{
                background: "#ffffff",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                padding: "1.5rem",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.25rem",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div>
                  <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Local Brands ({localBrandsList.length})
                  </h2>
                  <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.2rem 0 0 0" }}>
                    Slow-moving right-to-left brand strip shown below the homepage hero banner
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openAddLocalBrandModal}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    padding: "0.55rem 1.05rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    cursor: "pointer",
                  }}
                >
                  <Plus size={16} /> Add Local Brand
                </button>
              </div>

              {localBrandsList.length === 0 ? (
                <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#64748b", fontSize: "0.88rem", background: "#f8faf8", borderRadius: "8px", border: "1px dashed #c3d7cb" }}>
                  No local brands added yet. Click &ldquo;+ Add Local Brand&rdquo; to add logos to the homepage strip.
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                    gap: "0.75rem",
                  }}
                >
                  {localBrandsList.map((brand) => (
                    <div
                      key={brand._id}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        padding: "0.65rem 0.75rem",
                        background: "#ffffff",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "0.5rem",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
                        <div style={{ width: "48px", height: "48px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#f8faf8", borderRadius: "6px", padding: "0.25rem", border: "1px solid #e2ece5" }}>
                          <img src={brand.logo} alt={brand.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: "4px" }} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {brand.name}
                          </div>
                          <div style={{ fontSize: "0.68rem", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {brand.linkUrl ? brand.linkUrl : "No link (display only)"}
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem", marginTop: "0.25rem" }}>
                            {Array.isArray(brand.cities) && brand.cities.length > 0 ? (
                              brand.cities.map((c: string) => (
                                <span key={c} style={{ fontSize: "0.62rem", fontWeight: 700, padding: "0.08rem 0.38rem", borderRadius: "999px", background: "#ecfdf5", color: "#044324", border: "1px solid #a7f3d0" }}>
                                  {c}
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: "0.62rem", fontWeight: 600, padding: "0.08rem 0.38rem", borderRadius: "999px", background: "#f1f5f9", color: "#64748b" }}>
                                All Cities
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem", borderTop: "1px solid #f1f5f9", paddingTop: "0.45rem" }}>
                        <button
                          type="button"
                          onClick={() => openEditLocalBrandModal(brand)}
                          style={{
                            padding: "0.26rem 0.55rem",
                            background: "#f1f6f2",
                            color: "#044324",
                            border: "1px solid #c3d7cb",
                            borderRadius: "4px",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <Edit2 size={11} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLocalBrand(brand)}
                          style={{
                            padding: "0.26rem 0.55rem",
                            background: "#fef2f2",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                            borderRadius: "4px",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB 4: ACTIVITY LOGS ── */}
          {activeTab === "activity-logs" && (
            <div
              style={{
                background: "#ffffff",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                padding: "1.4rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Super Admin &amp; Business Login Activity Logs
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                    Audit record of Super Admin activities and Business logins (who did it, what was done, and when)
                  </p>
                </div>

                <div style={{ display: "inline-flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                  {[
                    { id: "all" as const, label: "All Logs" },
                    { id: "admin" as const, label: "Super Admin Activities" },
                    { id: "business" as const, label: "Business Logins" },
                  ].map((f) => {
                    const active = activityRoleFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setActivityRoleFilter(f.id)}
                        style={{
                          padding: "0.35rem 0.75rem",
                          borderRadius: "999px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          border: active ? "1px solid #044324" : "1px solid #cbd5e1",
                          background: active ? "#044324" : "#ffffff",
                          color: active ? "#ffffff" : "#475569",
                          cursor: "pointer",
                        }}
                      >
                        {f.label}
                      </button>
                    );
                  })}

                  {/* Top-Right Export Dropdown (PDF / CSV) */}
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() =>
                        setExportMenuOpen((prev) => (prev === "activity-logs" ? null : "activity-logs"))
                      }
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.38rem",
                        padding: "0.38rem 0.8rem",
                        background: "#f1f6f2",
                        color: "#044324",
                        border: "1px solid #c3d7cb",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                      }}
                    >
                      <Download size={14} />
                      <span>Export</span>
                      <ChevronDown size={13} />
                    </button>

                    {exportMenuOpen === "activity-logs" && (
                      <div
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "calc(100% + 6px)",
                          zIndex: 50,
                          minWidth: "165px",
                          background: "#ffffff",
                          border: "1px solid #d1e3d8",
                          borderRadius: "8px",
                          boxShadow: "0 12px 28px rgba(4, 67, 36, 0.16)",
                          overflow: "hidden",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleExportActivityLogs("pdf")}
                          style={{
                            width: "100%",
                            padding: "0.58rem 0.85rem",
                            background: "#ffffff",
                            border: "none",
                            borderBottom: "1px solid #f1f5f9",
                            textAlign: "left",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.45rem",
                          }}
                        >
                          <FileText size={14} color="#dc2626" /> Export as PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportActivityLogs("csv")}
                          style={{
                            width: "100%",
                            padding: "0.58rem 0.85rem",
                            background: "#ffffff",
                            border: "none",
                            textAlign: "left",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.45rem",
                          }}
                        >
                          <Table2 size={14} color="#047857" /> Export as CSV
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {(() => {
                const filteredLogs = activityLogs.filter((log) =>
                  activityRoleFilter === "all" ? true : log.actorRole === activityRoleFilter
                );
                if (filteredLogs.length === 0) {
                  return (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      No Super Admin or Business login activity recorded yet.
                    </div>
                  );
                }
                return (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      className="admin-data-table"
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "0.82rem",
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            borderBottom: "1px solid #e2e8f0",
                            color: "#64748b",
                            textAlign: "left",
                          }}
                        >
                          <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>WHEN</th>
                          <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>WHO</th>
                          <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>ACTION</th>
                          <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>WHAT WAS DONE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLogs.map((log) => {
                          const actionUpper = String(log.action || "").toUpperCase();
                          const isDelete = actionUpper.includes("DELETE") || actionUpper.includes("EXPIRE");
                          const isBizLogin = log.actorRole === "business";
                          const isCreateOrRenew = actionUpper.includes("CREATE") || actionUpper.includes("RENEW") || actionUpper.includes("ADD");

                          return (
                            <tr
                              key={log._id}
                              style={{
                                borderBottom: "1px solid #f1f5f9",
                              }}
                            >
                              <td style={{ padding: "0.75rem", color: "#475569", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                                {formatDateTime(log.createdAt || log.timestamp)}
                              </td>
                              <td style={{ padding: "0.75rem" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                                  <span style={{ fontWeight: 700, color: "#0f172a" }}>
                                    {log.actorName || (isBizLogin ? "Business Owner" : "Super Admin")}
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "0.65rem",
                                      fontWeight: 800,
                                      padding: "0.1rem 0.42rem",
                                      borderRadius: "999px",
                                      background: isBizLogin ? "#ecfccb" : "#d1fae5",
                                      color: isBizLogin ? "#3f6212" : "#044324",
                                      textTransform: "uppercase",
                                    }}
                                  >
                                    {isBizLogin ? "Business" : "Super Admin"}
                                  </span>
                                </div>
                                {log.actorEmail && (
                                  <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.12rem" }}>
                                    {log.actorEmail}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: "0.75rem", whiteSpace: "nowrap" }}>
                                <span
                                  style={{
                                    padding: "0.2rem 0.5rem",
                                    borderRadius: "4px",
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    background: isDelete
                                      ? "#fee2e2"
                                      : isCreateOrRenew
                                      ? "#dcfce7"
                                      : isBizLogin
                                      ? "#ecfccb"
                                      : "#f1f6f2",
                                    color: isDelete
                                      ? "#b91c1c"
                                      : isCreateOrRenew
                                      ? "#15803d"
                                      : isBizLogin
                                      ? "#3f6212"
                                      : "#044324",
                                    textTransform: "uppercase",
                                  }}
                                >
                                  {log.action}
                                </span>
                              </td>
                              <td style={{ padding: "0.75rem", color: "#334155", lineHeight: 1.45 }}>
                                {log.summary}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ── TAB 5: SETTINGS ── */}
          {activeTab === "settings" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Grid 2 Columns */}
              <div className="admin-settings-grid">
                {/* 3. Dynamic Subscription Plans Configuration */}
                <div
                  className="admin-settings-card"
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                    minWidth: 0,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginBottom: "1rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Building2 size={18} color="#059669" />
                      <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                        Subscription Plans ({subscriptionPlans.length})
                      </h3>
                    </div>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                      Synced to Add Business dropdown
                    </span>
                  </div>

                  {/* Create Plan Form */}
                  <form
                    onSubmit={handleAddSubscriptionPlan}
                    className="admin-plan-form"
                    style={{
                      marginBottom: "1rem",
                      padding: "0.85rem",
                      background: "#f8faf8",
                      border: "1px solid #c3d7cb",
                      borderRadius: "8px",
                    }}
                  >
                    <div>
                      <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                        Duration *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        required
                        value={planDurationValue}
                        onChange={(e) => setPlanDurationValue(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.48rem 0.6rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.84rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                        Unit *
                      </label>
                      <CustomSelect
                        value={planDurationUnit}
                        onChange={(val) => setPlanDurationUnit(val as "month" | "year")}
                        options={[
                          { value: "month", label: "Month(s)" },
                          { value: "year", label: "Year(s)" },
                        ]}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                        Price (&#8377;) *
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="1"
                        required
                        placeholder="e.g. 2499"
                        value={planPriceInput}
                        onChange={(e) => setPlanPriceInput(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.48rem 0.6rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.84rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "0.35rem" }}>
                      <button
                        type="submit"
                        disabled={savingPlan}
                        style={{
                          padding: "0.45rem 0.85rem",
                          background: "#044324",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          fontWeight: 700,
                          fontSize: "0.78rem",
                          cursor: savingPlan ? "not-allowed" : "pointer",
                          opacity: savingPlan ? 0.7 : 1,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          whiteSpace: "nowrap",
                          height: "35px",
                        }}
                      >
                        <Plus size={13} /> {savingPlan ? "Saving..." : editingPlanId ? "Save" : "Add Plan"}
                      </button>
                      {editingPlanId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlanId(null);
                            setPlanDurationValue("1");
                            setPlanDurationUnit("month");
                            setPlanPriceInput("");
                          }}
                          style={{
                            padding: "0.45rem 0.65rem",
                            background: "#f1f5f9",
                            color: "#475569",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            cursor: "pointer",
                            height: "35px",
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Configured Plans List */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", maxHeight: "240px", overflowY: "auto" }}>
                    {subscriptionPlans.length === 0 ? (
                      <div style={{ padding: "0.9rem", textAlign: "center", fontSize: "0.78rem", color: "#64748b", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1" }}>
                        No subscription plans configured yet. Add one above to populate the dropdown when adding a business.
                      </div>
                    ) : (
                      subscriptionPlans.map((plan) => {
                        const unitTitle = plan.durationUnit === "year"
                          ? (plan.durationValue === 1 ? "Year" : "Years")
                          : (plan.durationValue === 1 ? "Month" : "Months");
                        return (
                          <div
                            key={plan._id}
                            style={{
                              padding: "0.42rem 0.65rem",
                              border: editingPlanId === plan._id ? "1.5px solid #044324" : "1px solid #d1e3d8",
                              borderRadius: "7px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "0.5rem",
                              background: "#f8faf8",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                              <span
                                style={{
                                  padding: "0.14rem 0.48rem",
                                  background: "#ecfdf5",
                                  color: "#044324",
                                  border: "1px solid #a7f3d0",
                                  borderRadius: "5px",
                                  fontWeight: 800,
                                  fontSize: "0.75rem",
                                }}
                              >
                                {plan.durationValue} {unitTitle}
                              </span>
                              <span style={{ fontWeight: 800, fontSize: "0.85rem", color: "#0f172a" }}>
                                &#8377;{Number(plan.price).toLocaleString()}
                              </span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPlanId(plan._id);
                                  setPlanDurationValue(String(plan.durationValue));
                                  setPlanDurationUnit(plan.durationUnit === "year" ? "year" : "month");
                                  setPlanPriceInput(String(plan.price));
                                }}
                                title="Edit plan"
                                style={{
                                  background: "#f1f6f2",
                                  border: "1px solid #c3d7cb",
                                  color: "#044324",
                                  borderRadius: "5px",
                                  padding: "0.24rem 0.48rem",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.2rem",
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                }}
                              >
                                <Edit2 size={11} /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSubscriptionPlan(plan)}
                                title="Remove plan"
                                style={{
                                  background: "#fef2f2",
                                  border: "1px solid #fecaca",
                                  color: "#dc2626",
                                  borderRadius: "5px",
                                  padding: "0.24rem 0.48rem",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.2rem",
                                  fontSize: "0.7rem",
                                  fontWeight: 700,
                                }}
                              >
                                <Trash2 size={11} /> Delete
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* 4. Data Backup & Danger Zone (Clear Data) */}
                <div
                  className="admin-settings-card"
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "1.1rem",
                    minWidth: 0,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.5rem",
                        marginBottom: "0.9rem",
                        paddingBottom: "0.75rem",
                        borderBottom: "1px solid #f1f5f9",
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Database size={18} color="#044324" />
                        <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                          Business Backup &amp; Data Recovery
                        </h3>
                      </div>
                      <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                        Auto-saved + Manual JSON Export
                      </span>
                    </div>

                    <div
                      style={{
                        padding: "0.95rem 1rem",
                        borderRadius: "8px",
                        background: "#f8faf8",
                        border: "1px solid #c3d7cb",
                        marginBottom: "1rem",
                      }}
                    >
                      <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "#044324", marginBottom: "0.25rem" }}>
                        Business Listings Backup (.json)
                      </div>
                      <p style={{ fontSize: "0.77rem", color: "#475569", margin: "0 0 0.75rem", lineHeight: 1.5 }}>
                        Businesses added or updated by Super Admin are automatically snapshotted to{" "}
                        <code style={{ fontSize: "0.72rem", background: "#e2ece5", padding: "0.1rem 0.35rem", borderRadius: "4px" }}>
                          backend/backups/vishwaas-businesses-backup.json
                        </code>
                        . Download a manual backup copy anytime or import a saved backup file directly below.
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          disabled={downloadingBackup}
                          onClick={handleDownloadBusinessBackup}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.45rem",
                            padding: "0.55rem 1rem",
                            background: "#044324",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "6px",
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            cursor: downloadingBackup ? "not-allowed" : "pointer",
                            opacity: downloadingBackup ? 0.75 : 1,
                          }}
                        >
                          <Download size={15} />
                          {downloadingBackup ? "Generating Backup..." : "Download Business Backup (.json)"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImportFileName("");
                            setImportPreviewList([]);
                            setImportMode("skip");
                            setShowImportModal(true);
                          }}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.45rem",
                            padding: "0.55rem 1rem",
                            background: "#ffffff",
                            color: "#044324",
                            border: "1px solid #044324",
                            borderRadius: "6px",
                            fontWeight: 700,
                            fontSize: "0.82rem",
                            cursor: "pointer",
                          }}
                        >
                          <Upload size={15} /> Import Businesses (.json)
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: "0.95rem 1rem",
                        borderRadius: "8px",
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.3rem" }}>
                        <AlertTriangle size={16} color="#dc2626" />
                        <span style={{ fontSize: "0.86rem", fontWeight: 800, color: "#991b1b" }}>
                          Sensitive Zone — Clear Directory Data
                        </span>
                      </div>
                      <p style={{ fontSize: "0.77rem", color: "#7f1d1d", margin: "0 0 0.75rem", lineHeight: 1.5 }}>
                        Selectively clear Businesses, Categories, Cities, Hero Banners, or Activity Logs. Requires multi-step confirmation before deleting data.
                      </p>
                      <button
                        type="button"
                        onClick={openClearDataModal}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.45rem",
                          padding: "0.55rem 1rem",
                          background: "#dc2626",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          cursor: "pointer",
                          boxShadow: "0 2px 4px rgba(220, 38, 38, 0.25)",
                        }}
                      >
                        <Trash2 size={15} /> Clear Data...
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 6: REPORTS ── */}
          {activeTab === "reports" && (
            <AdminReportsSection
              businesses={reportBusinessesList}
              cities={cities}
              onRefresh={loadReportBusinesses}
            />
          )}

          {/* ── TAB 7: ANALYTICS ── */}
          {activeTab === "analytics" && (
            <AdminAnalyticsSection
              businesses={reportBusinessesList}
              cities={cities}
            />
          )}
        </main>
      </div>

      {/* ═══════════════════════════════════════════════════════
          MODAL: ADD NEW CATEGORY
         ═══════════════════════════════════════════════════════ */}
      {showAddCatModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "8px",
              width: "100%",
              maxWidth: "480px",
              maxHeight: "82vh",
              overflowY: "auto",
              padding: "1.25rem 1.4rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.9rem",
                paddingBottom: "0.6rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Layers size={17} color="#044324" /> Create Service Category
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: 0 }}>
                  Add a new category available for all Karnataka directory businesses
                </p>
              </div>
              <button
                onClick={() => setShowAddCatModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {/* Category Name */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solar Energy & Inverters or Event Decorators"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                  }}
                />
              </div>

              {/* Category Icon Visual Selector */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                  Category Icon *
                </label>
                <CategoryIconPicker value={newCatIcon} onChange={setNewCatIcon} />
              </div>

              {/* Subcategories */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Subcategories (Optional)
                </label>
                <SubcategoriesEditor
                  values={newCatSubcategories}
                  onChange={setNewCatSubcategories}
                  onRequestRemove={(sub, applyRemove) =>
                    confirmRemove(
                      "Remove Subcategory?",
                      `Are you sure you want to remove "${sub}"?`,
                      applyRemove
                    )
                  }
                />
              </div>

              {/* Category Image / Banner */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Category Image / Cover Banner (Optional)
                </label>
                <CategoryImageUploader
                  value={newCatImage}
                  onClear={() =>
                    confirmRemove(
                      "Remove Category Image?",
                      "Are you sure you want to remove the selected category image?",
                      () => setNewCatImage("")
                    )
                  }
                  onFileChange={(e) => handleSingleImageUpload(e, setNewCatImage, "categories")}
                  previewHeight="80px"
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Short SEO Description
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Find top-rated local services, reviews, and contact phone numbers."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setShowAddCatModal(false)}
                  style={{
                    padding: "0.6rem 1.2rem",
                    background: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCat}
                  style={{
                    padding: "0.6rem 1.4rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: creatingCat ? "not-allowed" : "pointer",
                    opacity: creatingCat ? 0.7 : 1,
                  }}
                >
                  {creatingCat ? "Creating..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: EDIT CATEGORY & IMAGE
         ═══════════════════════════════════════════════════════ */}
      {editCatModal && editingCat && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "8px",
              width: "100%",
              maxWidth: "480px",
              maxHeight: "82vh",
              overflowY: "auto",
              padding: "1.25rem 1.4rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.9rem",
                paddingBottom: "0.6rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Edit2 size={17} color="#044324" /> Edit Category: {editingCat.name}
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: 0 }}>
                  Update image, icon or description for /{editingCat.slug}
                </p>
              </div>
              <button
                onClick={() => setEditCatModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {/* Category Name */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editCatName}
                  onChange={(e) => setEditCatName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                  }}
                />
              </div>

              {/* Icon */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                  Category Icon *
                </label>
                <CategoryIconPicker value={editCatIcon} onChange={setEditCatIcon} />
              </div>

              {/* Subcategories */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Subcategories (Optional)
                </label>
                <SubcategoriesEditor
                  values={editCatSubcategories}
                  onChange={setEditCatSubcategories}
                  onRequestRemove={(sub, applyRemove) =>
                    showConfirm({
                      tone: "danger",
                      title: "Remove Subcategory?",
                      message: `Are you sure you want to remove "${sub}" from "${editingCat.name}"?`,
                      confirmLabel: "Remove",
                      onConfirm: () => {
                        applyRemove();
                        setNoticeDialog(null);
                      },
                    })
                  }
                />
              </div>

              {/* Image */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Category Image / Cover Banner (Optional)
                </label>
                <CategoryImageUploader
                  value={editCatImage}
                  onClear={() =>
                    confirmRemove(
                      "Remove Category Image?",
                      `Are you sure you want to remove the image for "${editingCat.name}"?`,
                      () => setEditCatImage("")
                    )
                  }
                  onFileChange={(e) => handleSingleImageUpload(e, setEditCatImage, "categories")}
                  previewHeight="80px"
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Short SEO Description
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Find top-rated local services, reviews, and contact phone numbers."
                  value={editCatDesc}
                  onChange={(e) => setEditCatDesc(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setEditCatModal(false)}
                  style={{
                    padding: "0.6rem 1.2rem",
                    background: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  style={{
                    padding: "0.6rem 1.4rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: savingCat ? "not-allowed" : "pointer",
                    opacity: savingCat ? 0.7 : 1,
                  }}
                >
                  {savingCat ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: ADD / EDIT HERO BANNER
         ═══════════════════════════════════════════════════════ */}
      {showAddBannerModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "8px",
              width: "100%",
              maxWidth: "520px",
              maxHeight: "86vh",
              overflowY: "auto",
              padding: "1.35rem 1.5rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.95rem",
                paddingBottom: "0.65rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.08rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <ImageIcon size={17} color="#044324" />
                  {editingBanner ? `Edit Banner${editingBanner.title ? `: ${editingBanner.title}` : ""}` : "Add New Hero Banner"}
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.15rem 0 0" }}>
                  Appears in the homepage hero multi-banner slider
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBannerModal(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                  Banner Headline / Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Leave blank for image-only banner, e.g. Doctors & Clinics"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  style={{ width: "100%", padding: "0.52rem 0.72rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.84rem" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                    Short Subtitle (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Get Nearest Vendor"
                    value={bannerSubtitle}
                    onChange={(e) => setBannerSubtitle(e.target.value)}
                    style={{ width: "100%", padding: "0.52rem 0.72rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.84rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                    Badge Label (Fixed)
                  </label>
                  <div
                    aria-readonly="true"
                    title="Fixed across all banners"
                    style={{
                      width: "100%",
                      padding: "0.52rem 0.72rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "6px",
                      fontSize: "0.84rem",
                      fontWeight: 700,
                      color: "#044324",
                      background: "#f1f6f2",
                      cursor: "not-allowed",
                      userSelect: "none",
                    }}
                  >
                    Vishwaas Verified
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                  Link to Business (Optional — clicking banner opens this business page)
                </label>
                {(() => {
                  const sourceList = bannerBizOptions.length > 0 ? bannerBizOptions : allBusinesses;
                  const selectedBiz = bannerLinkUrl
                    ? sourceList.find((b) => `/business/${b.slug}` === bannerLinkUrl)
                    : null;
                  const q = bannerBizSearch.trim().toLowerCase();
                  const filteredBizList = q
                    ? sourceList.filter(
                        (b) =>
                          String(b.name || "").toLowerCase().includes(q) ||
                          String(b.categoryName || "").toLowerCase().includes(q) ||
                          String(b.location?.city || "").toLowerCase().includes(q) ||
                          String(b.location?.area || "").toLowerCase().includes(q)
                      )
                    : [];

                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                      {bannerLinkUrl && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                            padding: "0.48rem 0.7rem",
                            background: "#ecfdf5",
                            border: "1px solid #a7f3d0",
                            borderRadius: "6px",
                            fontSize: "0.8rem",
                            color: "#044324",
                            fontWeight: 700,
                          }}
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            <Building2 size={14} style={{ flexShrink: 0 }} />
                            {selectedBiz
                              ? `${selectedBiz.name}${selectedBiz.location?.city ? ` (${selectedBiz.location.city})` : ""}`
                              : bannerLinkUrl}
                          </span>
                          <button
                            type="button"
                            onClick={() => setBannerLinkUrl("")}
                            title="Remove linked business"
                            style={{
                              background: "transparent",
                              border: "none",
                              color: "#dc2626",
                              cursor: "pointer",
                              fontSize: "0.74rem",
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.2rem",
                              flexShrink: 0,
                            }}
                          >
                            <X size={13} /> Clear
                          </button>
                        </div>
                      )}

                      <div style={{ position: "relative" }}>
                        <Search
                          size={14}
                          color="#64748b"
                          style={{ position: "absolute", left: "0.68rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                        />
                        <input
                          type="text"
                          placeholder="Search business by name, category, or city..."
                          value={bannerBizSearch}
                          onChange={(e) => setBannerBizSearch(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "0.5rem 0.72rem 0.5rem 2rem",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "0.82rem",
                          }}
                        />
                      </div>

                      {q.length > 0 && filteredBizList.length > 0 && (
                        <div
                          style={{
                            maxHeight: "145px",
                            overflowY: "auto",
                            border: "1px solid #e2e8f0",
                            borderRadius: "6px",
                            background: "#f8faf8",
                          }}
                        >
                          {filteredBizList.slice(0, 25).map((biz) => {
                            const targetPath = `/business/${biz.slug}`;
                            const isPicked = bannerLinkUrl === targetPath;
                            return (
                              <button
                                key={biz._id || biz.slug}
                                type="button"
                                onClick={() => {
                                  setBannerLinkUrl(targetPath);
                                  setBannerBizSearch("");
                                }}
                                style={{
                                  width: "100%",
                                  textAlign: "left",
                                  padding: "0.48rem 0.7rem",
                                  background: isPicked ? "#dcfce7" : "#ffffff",
                                  border: "none",
                                  borderBottom: "1px solid #f1f5f9",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: "0.5rem",
                                }}
                              >
                                <span style={{ minWidth: 0 }}>
                                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {biz.name}
                                  </div>
                                  <div style={{ fontSize: "0.7rem", color: "#64748b" }}>
                                    {biz.categoryName || "Business"} • {biz.location?.area ? `${biz.location.area}, ` : ""}{biz.location?.city || "Shivamogga"}
                                  </div>
                                </span>
                                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: isPicked ? "#044324" : "#047857", flexShrink: 0 }}>
                                  {isPicked ? "Selected ✓" : "Select"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Banner Card Theme Color
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                  {BANNER_COLOR_PRESETS.map((preset) => {
                    const selected = bannerAccentColor === preset.hex;
                    const isNone = preset.hex === "none";
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setBannerAccentColor(preset.hex)}
                        title={preset.label}
                        aria-label={preset.label}
                        style={{
                          width: "28px",
                          height: "28px",
                          borderRadius: "50%",
                          background: isNone
                            ? "linear-gradient(135deg, transparent 44%, #ef4444 44%, #ef4444 56%, transparent 56%), #ffffff"
                            : preset.hex,
                          border: selected ? "3px solid #0f172a" : "2px solid #cbd5e1",
                          cursor: "pointer",
                          boxShadow: selected ? "0 0 0 2px #ffffff inset" : "none",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem", fontWeight: 700, color: "#0f172a", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={bannerIsActive}
                    onChange={(e) => setBannerIsActive(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "#044324" }}
                  />
                  Show in Hero Slider
                </label>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                  <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#334155" }}>
                    Banner Image * (Auto-scaled &le;1MB)
                  </label>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.38rem 0.8rem",
                      background: "#f1f6f2",
                      color: "#044324",
                      border: "1px solid #c3d7cb",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Upload size={13} />
                    {uploadingBannerImg ? "Uploading..." : bannerImage ? "Change Image" : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleBannerImageUpload}
                    />
                  </label>
                </div>

                {bannerImage ? (
                  <div style={{ position: "relative", height: "120px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1", background: bannerAccentColor === "none" ? "#0f172a" : bannerAccentColor }}>
                    <img src={bannerImage} alt="Banner preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          bannerAccentColor === "none"
                            ? bannerTitle || bannerSubtitle
                              ? "linear-gradient(95deg, rgba(15,23,42,0.52) 0%, rgba(15,23,42,0.18) 55%, transparent 100%)"
                              : "none"
                            : bannerTitle || bannerSubtitle
                            ? `linear-gradient(95deg, ${bannerAccentColor}e8 0%, ${bannerAccentColor}99 50%, rgba(2,44,23,0.18) 100%)`
                            : `linear-gradient(180deg, rgba(2,44,23,0.04) 0%, ${bannerAccentColor}38 100%)`,
                      }}
                    />
                    {(bannerTitle || bannerSubtitle) && (
                      <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#fff", maxWidth: "68%" }}>
                        {bannerTitle && <div style={{ fontSize: "0.95rem", fontWeight: 800 }}>{bannerTitle}</div>}
                        {bannerSubtitle && <div style={{ fontSize: "0.74rem", opacity: 0.9 }}>{bannerSubtitle}</div>}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: "1rem", textAlign: "center", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "6px", fontSize: "0.78rem", color: "#64748b" }}>
                    Upload a banner image (recommended landscape photo)
                  </div>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem", marginTop: "0.35rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                <button
                  type="button"
                  onClick={() => setShowAddBannerModal(false)}
                  style={{
                    padding: "0.55rem 1.05rem",
                    background: "#f1f5f9",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontWeight: 600,
                    fontSize: "0.84rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBanner || uploadingBannerImg}
                  style={{
                    padding: "0.55rem 1.35rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    cursor: savingBanner || uploadingBannerImg ? "not-allowed" : "pointer",
                    opacity: savingBanner || uploadingBannerImg ? 0.7 : 1,
                  }}
                >
                  {savingBanner ? "Saving..." : editingBanner ? "Save Changes" : "Add Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          UNIFIED MODAL: EDIT BUSINESS (IMAGES, CREDENTIALS & RENEW)
         ═══════════════════════════════════════════════════════ */}
      {editModalBiz && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "0.5rem",
          }}
        >
          <div
            className="admin-edit-biz-modal"
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "0.9rem",
                paddingBottom: "0.7rem",
                borderBottom: "1px solid #e2e8f0",
                gap: "0.55rem",
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "flex-start", gap: "0.4rem", wordBreak: "break-word" }}>
                  <Edit2 size={16} color="#044324" style={{ flexShrink: 0, marginTop: "0.18rem" }} />
                  <span>Edit Business: {editModalBiz.name}</span>
                </h3>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                  {editModalBiz.categoryName || "Directory Listing"} &bull; {editModalBiz.location?.city || "Shivamogga"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 }}>
                <Link
                  href={`/business/${editModalBiz.slug}`}
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: "#044324",
                    textDecoration: "none",
                    padding: "0.3rem 0.6rem",
                    background: "#ecfdf5",
                    borderRadius: "5px",
                    border: "1px solid #a7f3d0",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                  }}
                >
                  View <ExternalLink size={12} />
                </Link>
                <button
                  onClick={() => setEditModalBiz(null)}
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#64748b",
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Compact Per-Business Customer Traffic Reference */}
            <div style={{ marginBottom: "0.9rem" }}>
              {renderCompactTrafficReference(
                editModalBiz.metrics || {},
                "Customer Traffic Reference"
              )}
            </div>

            {/* Option Tabs */}
            <div
              className="admin-edit-biz-tabs"
              style={{
                background: "#f1f6f2",
                padding: "0.35rem",
                borderRadius: "8px",
                marginBottom: "1.1rem",
              }}
            >
              <button
                type="button"
                onClick={() => setEditModalTab("details")}
                style={{
                  padding: "0.55rem 0.65rem",
                  borderRadius: "6px",
                  border: "none",
                  background: editModalTab === "details" ? "#ffffff" : "transparent",
                  color: editModalTab === "details" ? "#044324" : "#475569",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  boxShadow: editModalTab === "details" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.35rem",
                }}
              >
                <FileText size={14} /> Details
              </button>
              <button
                type="button"
                onClick={() => setEditModalTab("images")}
                style={{
                  padding: "0.55rem 0.65rem",
                  borderRadius: "6px",
                  border: "none",
                  background: editModalTab === "images" ? "#ffffff" : "transparent",
                  color: editModalTab === "images" ? "#044324" : "#475569",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  boxShadow: editModalTab === "images" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.35rem",
                }}
              >
                <ImageIcon size={14} /> Images
              </button>
              <button
                type="button"
                onClick={() => setEditModalTab("credentials")}
                style={{
                  padding: "0.55rem 0.65rem",
                  borderRadius: "6px",
                  border: "none",
                  background: editModalTab === "credentials" ? "#ffffff" : "transparent",
                  color: editModalTab === "credentials" ? "#044324" : "#475569",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  boxShadow: editModalTab === "credentials" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.35rem",
                }}
              >
                <Key size={14} /> Credentials
              </button>
              <button
                type="button"
                onClick={() => setEditModalTab("subscription")}
                style={{
                  padding: "0.55rem 0.65rem",
                  borderRadius: "6px",
                  border: "none",
                  background: editModalTab === "subscription" ? "#ffffff" : "transparent",
                  color: editModalTab === "subscription" ? "#b45309" : "#475569",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  boxShadow: editModalTab === "subscription" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.35rem",
                }}
              >
                <Clock size={14} /> Renew &amp; Status
              </button>
            </div>

            {/* TAB 0: FULL PROFILE DETAILS */}
            {editModalTab === "details" && (
              <form onSubmit={handleUpdateBusinessDetails} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <BusinessProfileFields
                  value={editBizProfile}
                  onChange={setEditBizProfile}
                  onRequestRemove={confirmRemove}
                  categories={categoriesList}
                  cities={cities}
                />

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.25rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() => setEditModalBiz(null)}
                    style={{
                      padding: "0.6rem 1.2rem",
                      background: "#f1f6f2",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingDetails}
                    style={{
                      padding: "0.6rem 1.4rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: savingDetails ? "not-allowed" : "pointer",
                      opacity: savingDetails ? 0.7 : 1,
                    }}
                  >
                    {savingDetails ? "Saving..." : "Save Profile Details"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 1: IMAGES & MEDIA */}
            {editModalTab === "images" && (
              <form onSubmit={handleUpdateBusinessMedia} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* Cover Banner */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                      Storefront Cover Banner
                    </label>
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.45rem 0.85rem",
                        background: "#f1f6f2",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "#044324",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Upload size={14} /> {editBizCover ? "Change Banner" : "Browse Banner"}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleSingleImageUpload(e, setEditBizCover, "businesses/covers")}
                      />
                    </label>
                  </div>
                  {editBizCover && (
                    <div style={{ marginTop: "0.4rem", position: "relative", width: "100%", height: "130px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                      <img src={editBizCover} alt="Cover Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        type="button"
                        onClick={() =>
                          confirmRemove(
                            "Remove Cover Banner?",
                            "Are you sure you want to remove the storefront cover banner?",
                            () => setEditBizCover("")
                          )
                        }
                        title="Remove image"
                        style={{
                          position: "absolute",
                          top: "6px",
                          right: "6px",
                          background: "rgba(0,0,0,0.65)",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "50%",
                          width: "22px",
                          height: "22px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Business Logo */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                      Business Logo / Icon
                    </label>
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.45rem 0.85rem",
                        background: "#f1f6f2",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "#044324",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Upload size={14} /> {editBizLogo ? "Change Logo" : "Browse Logo"}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleSingleImageUpload(e, setEditBizLogo, "businesses/logos")}
                      />
                    </label>
                  </div>
                  {editBizLogo && (
                    <div style={{ marginTop: "0.4rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ position: "relative", width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                        <img src={editBizLogo} alt="Logo Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() =>
                            confirmRemove(
                              "Remove Business Logo?",
                              "Are you sure you want to remove the business logo?",
                              () => setEditBizLogo("")
                            )
                          }
                          title="Remove Logo"
                          style={{
                            position: "absolute",
                            top: "2px",
                            right: "2px",
                            background: "rgba(0,0,0,0.65)",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "50%",
                            width: "18px",
                            height: "18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          <X size={11} />
                        </button>
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Profile avatar shown on public business cards</span>
                    </div>
                  )}
                </div>

                {/* Gallery Photos */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                    <div>
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block" }}>
                        Photo Gallery Photos
                      </label>
                      <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                        {editBizGallery.length} photo{editBizGallery.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.45rem 0.85rem",
                        background: "#f1f6f2",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "#044324",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Upload size={14} /> Browse Photos
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: "none" }}
                        onChange={(e) =>
                          handleMultipleImageUpload(e, (urls) => {
                            setEditBizGallery([...editBizGallery, ...urls]);
                          })
                        }
                      />
                    </label>
                  </div>

                  {editBizGallery.length > 0 && (
                    <div
                      style={{
                        marginTop: "0.6rem",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
                        gap: "0.5rem",
                        padding: "0.5rem",
                        background: "#f8fafc",
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      {editBizGallery.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          style={{
                            position: "relative",
                            height: "65px",
                            borderRadius: "4px",
                            overflow: "hidden",
                            border: "1px solid #cbd5e1",
                          }}
                        >
                          <img src={imgUrl} alt={`Gallery ${idx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <button
                            type="button"
                            onClick={() =>
                              confirmRemove(
                                "Remove Gallery Photo?",
                                "Are you sure you want to remove this photo from the gallery?",
                                () => setEditBizGallery(editBizGallery.filter((_, i) => i !== idx))
                              )
                            }
                            title="Remove photo"
                            style={{
                              position: "absolute",
                              top: "2px",
                              right: "2px",
                              background: "rgba(0,0,0,0.65)",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "50%",
                              width: "18px",
                              height: "18px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            <X size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setEditModalBiz(null)}
                    style={{
                      padding: "0.6rem 1.2rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingMedia}
                    style={{
                      padding: "0.6rem 1.4rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: savingMedia ? "not-allowed" : "pointer",
                      opacity: savingMedia ? 0.7 : 1,
                    }}
                  >
                    {savingMedia ? "Saving..." : "Save Media Photos"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: CREDENTIALS & ROLE */}
            {editModalTab === "credentials" && (
              <form onSubmit={handleUpdateCredentials} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {(editModalBiz.owner?.isActive === false || editModalBiz.subscription?.status === "expired") && (
                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      color: "#991b1b",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "6px",
                      fontSize: "0.78rem",
                      lineHeight: 1.45,
                      fontWeight: 600,
                    }}
                  >
                    Credentials Temporarily Inactive: Subscription expired. Login and public visibility remain paused until renewed by Super Admin.
                  </div>
                )}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Owner Full Name
                  </label>
                  <input
                    type="text"
                    value={editOwnerName}
                    onChange={(e) => setEditOwnerName(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Owner Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={editOwnerEmail}
                    onChange={(e) => setEditOwnerEmail(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    New Login Password (Leave blank to keep unchanged)
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={editShowPassword ? "text" : "password"}
                      placeholder="Enter new password (min 6 chars)"
                      value={editOwnerPassword}
                      onChange={(e) => setEditOwnerPassword(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 2.2rem 0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                        fontFamily: editShowPassword ? "monospace" : "inherit",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setEditShowPassword(!editShowPassword)}
                      style={{
                        position: "absolute",
                        right: "0.5rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                        padding: "0.2rem",
                      }}
                    >
                      {editShowPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {editOwnerPassword && (
                  <div style={{ background: "#f8fafc", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                    <div style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: "0.2rem" }}>
                      Password to issue:
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <code style={{ fontSize: "0.95rem", fontWeight: 800, color: "#ea580c" }}>{editOwnerPassword}</code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`Business: ${editModalBiz.name}\nEmail: ${editOwnerEmail}\nPassword: ${editOwnerPassword}`);
                          setEditCredsCopied(true);
                          setTimeout(() => setEditCredsCopied(false), 2000);
                        }}
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.25rem 0.5rem",
                          background: editCredsCopied ? "#059669" : "#1e293b",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        {editCredsCopied ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => setEditModalBiz(null)}
                    style={{
                      padding: "0.6rem 1.2rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={savingCredentials}
                    style={{
                      padding: "0.6rem 1.4rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: savingCredentials ? "not-allowed" : "pointer",
                      opacity: savingCredentials ? 0.7 : 1,
                    }}
                  >
                    {savingCredentials ? "Saving..." : "Save Credentials"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: SUBSCRIPTION, RENEW & STATUS */}
            {editModalTab === "subscription" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
                {/* Current Status Card */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "1rem 1.15rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                      Current Plan &amp; Expiry
                    </div>
                    <div style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", marginTop: "0.2rem" }}>
                      {editModalBiz.subscription?.planDuration || "1 year"} &bull; Expires {formatDate(editModalBiz.subscription?.expiryDate)}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "0.25rem 0.65rem",
                      borderRadius: "999px",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      background: editModalBiz.subscription?.status === "active" ? "#dcfce7" : "#fee2e2",
                      color: editModalBiz.subscription?.status === "active" ? "#15803d" : "#b91c1c",
                    }}
                  >
                    {editModalBiz.subscription?.status || "active"}
                  </span>
                </div>

                {/* Quick Renewal Buttons */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.5rem" }}>
                    Renew / Extend Subscription
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.6rem" }}>
                    {subscriptionPlans.length === 0 ? (
                      <div style={{ gridColumn: "1 / -1", padding: "0.75rem", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "6px", fontSize: "0.76rem", color: "#64748b", textAlign: "center" }}>
                        No subscription plans configured. Add plans in Settings &rarr; Subscription Plans.
                      </div>
                    ) : (
                      subscriptionPlans.map((plan) => {
                        const unitTitle =
                          plan.durationUnit === "year"
                            ? plan.durationValue === 1
                              ? "Year"
                              : "Years"
                            : plan.durationValue === 1
                              ? "Month"
                              : "Months";
                        return (
                          <button
                            key={plan._id}
                            type="button"
                            disabled={savingSubscription}
                            onClick={() => {
                              const { planDuration, amount, expiryDate } = computeRenewalDetails(
                                "custom",
                                editModalBiz.subscription?.expiryDate,
                                plan.durationValue,
                                plan.durationUnit === "year" ? "years" : "months",
                                String(plan.price)
                              );
                              showConfirm({
                                tone: "warning",
                                title: "Confirm Subscription Renewal?",
                                message: `Renew "${editModalBiz.name}" for ${planDuration} (₹${amount.toLocaleString()})? New expiry date will be ${formatDate(expiryDate)}.`,
                                confirmLabel: "Confirm Renewal",
                                onConfirm: async () => {
                                  setNoticeDialog(null);
                                  setSavingSubscription(true);
                                  try {
                                    await applyBusinessRenewal(editModalBiz._id, planDuration, amount, expiryDate);
                                    setEditModalBiz(null);
                                    showNotice("success", "Subscription Renewed", `Listing subscription renewed for ${planDuration}.`);
                                  } catch (err: any) {
                                    showNotice("danger", "Renewal Failed", err.message || "Failed to renew subscription.");
                                  } finally {
                                    setSavingSubscription(false);
                                  }
                                },
                              });
                            }}
                            style={{
                              padding: "0.75rem 0.5rem",
                              background: "#ffffff",
                              border: "1.5px solid #cbd5e1",
                              borderRadius: "6px",
                              cursor: savingSubscription ? "not-allowed" : "pointer",
                              fontWeight: 700,
                              fontSize: "0.8rem",
                              color: "#0f172a",
                            }}
                          >
                            {plan.durationValue} {unitTitle}<br />
                            <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>
                              &#8377;{Number(plan.price).toLocaleString()}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() => setEditModalBiz(null)}
                    style={{
                      padding: "0.6rem 1.2rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MANAGE CITIES MODAL ==================== */}
      {showAddCityModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              width: "100%",
              maxWidth: "500px",
              maxHeight: "86vh",
              display: "flex",
              flexDirection: "column",
              padding: "1.4rem 1.5rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
                paddingBottom: "0.75rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <MapPin size={18} color="#044324" /> Manage Directory Cities
                </h3>
                <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                  Cities added here populate Karnataka City Hubs in the footer, navbar, and forms
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCity} style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginBottom: "1.1rem" }}>
              {(() => {
                const trimmedInput = newCityName.trim().toLowerCase();
                const exactDuplicate = trimmedInput
                  ? cities.find((c) => c.name.toLowerCase() === trimmedInput)
                  : undefined;

                return (
                  <>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Add New City *
                      </label>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                          type="text"
                          required
                          autoFocus
                          placeholder="e.g. Sagar, Chikkamagaluru"
                          value={newCityName}
                          onChange={(e) => setNewCityName(e.target.value)}
                          style={{
                            flex: 1,
                            padding: "0.56rem 0.75rem",
                            border: exactDuplicate ? "1.5px solid #dc2626" : "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "0.86rem",
                          }}
                        />
                        <button
                          type="submit"
                          disabled={creatingCity || !!exactDuplicate}
                          style={{
                            padding: "0.56rem 1.05rem",
                            background: creatingCity || exactDuplicate ? "#94a3b8" : "#044324",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "6px",
                            fontWeight: 700,
                            fontSize: "0.84rem",
                            cursor: creatingCity || exactDuplicate ? "not-allowed" : "pointer",
                            whiteSpace: "nowrap",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <Plus size={15} /> {creatingCity ? "Adding..." : "Add City"}
                        </button>
                      </div>

                      {exactDuplicate && (
                        <div style={{ marginTop: "0.35rem", fontSize: "0.74rem", fontWeight: 700, color: "#b91c1c" }}>
                          &quot;{exactDuplicate.name}&quot; already exists in the directory city list.
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </form>

            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "0.85rem", display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  Super Admin Cities ({cities.length})
                </span>
                <span style={{ fontSize: "0.73rem", color: "#64748b" }}>
                  Shown in Karnataka City Hubs
                </span>
              </div>

              <div style={{ overflowY: "auto", maxHeight: "240px", paddingRight: "0.2rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {cities.length === 0 ? (
                  <div style={{ padding: "1.25rem", textAlign: "center", color: "#64748b", fontSize: "0.84rem", background: "#f8fafc", borderRadius: "8px", border: "1px dashed #cbd5e1" }}>
                    No cities added yet. Add a city above to populate Karnataka City Hubs.
                  </div>
                ) : (
                  cities.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.52rem 0.75rem",
                        background: "#f8faf8",
                        border: "1px solid #e2ece5",
                        borderRadius: "8px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0 }}>
                        <MapPin size={14} color="#047857" style={{ flexShrink: 0 }} />
                        <span style={{ fontWeight: 700, fontSize: "0.86rem", color: "#0f172a" }}>{c.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCity(c.id, c.name)}
                        title={`Remove ${c.name}`}
                        style={{
                          padding: "0.3rem 0.55rem",
                          background: "#fef2f2",
                          color: "#dc2626",
                          border: "1px solid #fecaca",
                          borderRadius: "6px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                style={{
                  padding: "0.52rem 1.15rem",
                  background: "#f1f5f9",
                  color: "#334155",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: RENEW BUSINESS SUBSCRIPTION
         ═══════════════════════════════════════════════════════ */}
      {renewModalBiz && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(2, 36, 19, 0.55)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              border: "1px solid #e2ece5",
              width: "100%",
              maxWidth: "480px",
              padding: "1.6rem",
              boxShadow: "0 25px 50px -12px rgba(2, 44, 23, 0.28)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "0.75rem",
                marginBottom: "1.1rem",
                paddingBottom: "0.75rem",
                borderBottom: "1px solid #e2ece5",
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 800,
                    color: "#0f172a",
                    margin: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                  }}
                >
                  <RefreshCw size={18} color="#044324" /> Renew Subscription
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#475569", margin: "0.25rem 0 0" }}>
                  <strong>{renewModalBiz.name}</strong> &bull; {renewModalBiz.location?.city || "Karnataka"}
                </p>
                <div style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.2rem" }}>
                  Current expiry: {formatDate(renewModalBiz.subscription?.expiryDate)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRenewModalBiz(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  padding: "0.15rem",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmRenew} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: "0.5rem",
                  }}
                >
                  Select Renewal Type
                </label>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "0.6rem" }}>
                  {subscriptionPlans.length === 0 ? (
                    <div style={{ gridColumn: "1 / -1", padding: "0.85rem", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", fontSize: "0.78rem", color: "#64748b", textAlign: "center" }}>
                      No subscription plans configured. Add plans in Settings &rarr; Subscription Plans.
                    </div>
                  ) : (
                    subscriptionPlans.map((plan) => {
                      const unitTitle =
                        plan.durationUnit === "year"
                          ? plan.durationValue === 1
                            ? "Year"
                            : "Years"
                          : plan.durationValue === 1
                            ? "Month"
                            : "Months";
                      const targetUnit = plan.durationUnit === "year" ? "years" : "months";
                      const isSelected =
                        renewPlanOption === "custom" &&
                        renewCustomValue === plan.durationValue &&
                        renewCustomUnit === targetUnit &&
                        renewCustomAmount === String(plan.price);
                      return (
                        <button
                          key={plan._id}
                          type="button"
                          onClick={() => {
                            setRenewPlanOption("custom");
                            setRenewCustomValue(plan.durationValue);
                            setRenewCustomUnit(targetUnit);
                            setRenewCustomAmount(String(plan.price));
                          }}
                          style={{
                            textAlign: "left",
                            padding: "0.7rem 0.85rem",
                            borderRadius: "8px",
                            border: isSelected ? "1.5px solid #044324" : "1px solid #cbd5e1",
                            background: isSelected ? "#ecfdf5" : "#ffffff",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.2rem",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <span style={{ fontSize: "0.86rem", fontWeight: 800, color: isSelected ? "#044324" : "#0f172a" }}>
                            {plan.durationValue} {unitTitle}
                          </span>
                          <span style={{ fontSize: "0.73rem", color: isSelected ? "#047857" : "#64748b", fontWeight: 600 }}>
                            &#8377;{Number(plan.price).toLocaleString()}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {renewPlanOption === "custom" && (
                <div
                  style={{
                    background: "#f8faf8",
                    border: "1px solid #c3d7cb",
                    borderRadius: "8px",
                    padding: "0.85rem",
                    display: "grid",
                    gridTemplateColumns: "1fr 1.2fr 1fr",
                    gap: "0.6rem",
                  }}
                >
                  <div>
                    <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                      Duration *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      required
                      value={renewCustomValue}
                      onChange={(e) => setRenewCustomValue(Math.max(1, Number(e.target.value) || 1))}
                      style={{
                        width: "100%",
                        padding: "0.5rem 0.65rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                        background: "#ffffff",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                      Unit *
                    </label>
                    <CustomSelect
                      value={renewCustomUnit}
                      onChange={(val) => setRenewCustomUnit(val as "days" | "months" | "years")}
                      options={[
                        { value: "days", label: "Days" },
                        { value: "months", label: "Months" },
                        { value: "years", label: "Years" },
                      ]}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                      Amount (&#8377;)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      required
                      value={renewCustomAmount}
                      onChange={(e) => setRenewCustomAmount(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.5rem 0.65rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                        background: "#ffffff",
                      }}
                    />
                  </div>
                </div>
              )}

              {(() => {
                const preview = computeRenewalDetails(
                  renewPlanOption,
                  renewModalBiz.subscription?.expiryDate,
                  renewCustomValue,
                  renewCustomUnit,
                  renewCustomAmount
                );
                return (
                  <div
                    style={{
                      background: "#f1f6f2",
                      border: "1px solid #c3d7cb",
                      borderRadius: "8px",
                      padding: "0.75rem 0.9rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                      fontSize: "0.78rem",
                    }}
                  >
                    <span style={{ color: "#334155" }}>
                      Plan: <strong style={{ color: "#044324" }}>{preview.planDuration}</strong> &bull; &#8377;{preview.amount.toLocaleString()}
                    </span>
                    <span style={{ color: "#047857", fontWeight: 700 }}>
                      New Expiry: {formatDate(preview.expiryDate)}
                    </span>
                  </div>
                );
              })()}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem", marginTop: "0.25rem" }}>
                <button
                  type="button"
                  onClick={() => setRenewModalBiz(null)}
                  style={{
                    padding: "0.58rem 1.1rem",
                    background: "#f1f6f2",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRenew}
                  style={{
                    padding: "0.58rem 1.25rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: submittingRenew ? "not-allowed" : "pointer",
                    opacity: submittingRenew ? 0.7 : 1,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <Check size={15} />
                  {submittingRenew ? "Renewing..." : "Confirm Renewal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: IMPORT BUSINESSES FROM BACKUP (.JSON)
         ═══════════════════════════════════════════════════════ */}
      {showImportModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "8px",
              width: "100%",
              maxWidth: "560px",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: "1.4rem 1.6rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.28)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.85rem",
                paddingBottom: "0.7rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                <Upload size={19} color="#044324" />
                <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>
                  Import Businesses from Backup
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  borderRadius: "6px",
                  padding: "0.35rem",
                  cursor: "pointer",
                  color: "#475569",
                  display: "inline-flex",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: "0.82rem", color: "#475569", margin: "0 0 1rem", lineHeight: 1.55 }}>
              Select a <code style={{ background: "#f1f5f9", padding: "0.1rem 0.35rem", borderRadius: "4px" }}>.json</code> backup file downloaded from Platform Settings (or from <code style={{ background: "#f1f5f9", padding: "0.1rem 0.35rem", borderRadius: "4px" }}>backend/backups/</code>) to restore businesses, categories, cities, credentials, and subscriptions.
            </p>

            <div style={{ marginBottom: "1rem" }}>
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.45rem",
                  padding: "1.25rem",
                  border: "1.5px dashed #044324",
                  borderRadius: "8px",
                  background: "#f8faf8",
                  cursor: "pointer",
                  textAlign: "center",
                }}
              >
                <Upload size={22} color="#044324" />
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#044324" }}>
                  {importFileName ? `Selected: ${importFileName}` : "Click to Select Backup File (.json)"}
                </span>
                <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                  Supports Vishwaas business JSON exports
                </span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFileSelect}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            {importPreviewList.length > 0 && (
              <div
                style={{
                  marginBottom: "1rem",
                  padding: "0.85rem",
                  borderRadius: "8px",
                  background: "#f8fafc",
                  border: "1px solid #cbd5e1",
                }}
              >
                <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#044324", marginBottom: "0.45rem" }}>
                  Detected {importPreviewList.length} Business Record(s)
                </div>
                <div style={{ maxHeight: "145px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                  {importPreviewList.slice(0, 20).map((b, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.35rem 0.55rem",
                        background: "#ffffff",
                        borderRadius: "5px",
                        border: "1px solid #e2e8f0",
                        fontSize: "0.78rem",
                      }}
                    >
                      <span style={{ fontWeight: 700, color: "#0f172a" }}>{b?.name || `Record #${idx + 1}`}</span>
                      <span style={{ color: "#64748b", fontSize: "0.72rem" }}>
                        {b?.location?.city || "Karnataka"} • {b?.categoryName || b?.category?.name || "Directory"}
                      </span>
                    </div>
                  ))}
                  {importPreviewList.length > 20 && (
                    <div style={{ fontSize: "0.73rem", color: "#64748b", textAlign: "center", paddingTop: "0.2rem" }}>
                      ...and {importPreviewList.length - 20} more business(es)
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginBottom: "1.2rem" }}>
              <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.4rem" }}>
                Duplicate Handling Mode
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                <button
                  type="button"
                  onClick={() => setImportMode("skip")}
                  style={{
                    padding: "0.65rem 0.75rem",
                    borderRadius: "6px",
                    border: importMode === "skip" ? "1.5px solid #044324" : "1px solid #cbd5e1",
                    background: importMode === "skip" ? "#ecfdf5" : "#ffffff",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f172a" }}>Skip Existing</div>
                  <div style={{ fontSize: "0.71rem", color: "#64748b", marginTop: "0.15rem" }}>
                    Only add missing listings; leave existing ones untouched.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode("upsert")}
                  style={{
                    padding: "0.65rem 0.75rem",
                    borderRadius: "6px",
                    border: importMode === "upsert" ? "1.5px solid #044324" : "1px solid #cbd5e1",
                    background: importMode === "upsert" ? "#ecfdf5" : "#ffffff",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: "0.8rem", fontWeight: 800, color: "#0f172a" }}>Overwrite / Update</div>
                  <div style={{ fontSize: "0.71rem", color: "#64748b", marginTop: "0.15rem" }}>
                    Update existing listings matching slug and add new ones.
                  </div>
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                style={{
                  padding: "0.52rem 1rem",
                  background: "#f1f5f9",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importingBiz || importPreviewList.length === 0}
                onClick={handleImportBusinessesSubmit}
                style={{
                  padding: "0.52rem 1.2rem",
                  background: importPreviewList.length === 0 ? "#94a3b8" : "#044324",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  cursor: importingBiz || importPreviewList.length === 0 ? "not-allowed" : "pointer",
                }}
              >
                {importingBiz ? "Importing..." : `Import ${importPreviewList.length || ""} Businesses`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: CLEAR DIRECTORY DATA (MULTI-STAGE WARNING)
         ═══════════════════════════════════════════════════════ */}
      {showClearDataModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.72)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "8px",
              width: "100%",
              maxWidth: "540px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.45rem 1.6rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
              border: "2px solid #fecaca",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.85rem",
                paddingBottom: "0.7rem",
                borderBottom: "1px solid #fee2e2",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                <AlertTriangle size={20} color="#dc2626" />
                <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#991b1b" }}>
                  {clearWarningStage === 0
                    ? "Select Data to Clear"
                    : clearWarningStage === 1
                      ? "Warning 1 of 2 — Sensitive Deletion"
                      : "Warning 2 of 2 — Final Confirmation"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowClearDataModal(false)}
                style={{
                  background: "#fef2f2",
                  border: "none",
                  borderRadius: "6px",
                  padding: "0.35rem",
                  cursor: "pointer",
                  color: "#dc2626",
                  display: "inline-flex",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {clearWarningStage === 0 && (
              <>
                <p style={{ fontSize: "0.82rem", color: "#475569", margin: "0 0 0.9rem", lineHeight: 1.55 }}>
                  Choose which directory data sections should be permanently wiped. You will be asked to confirm through multiple safety warnings before any deletion runs.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem" }}>
                  {[
                    {
                      key: "businesses",
                      label: "Businesses",
                      desc: "Deletes all business listings, merchant credentials, enquiries/leads, visit logs, and reviews.",
                    },
                    {
                      key: "categories",
                      label: "Categories",
                      desc: "Deletes all directory categories and subcategories.",
                    },
                    {
                      key: "cities",
                      label: "Cities",
                      desc: "Deletes all configured district / taluk cities.",
                    },
                    {
                      key: "banners",
                      label: "Hero Banners",
                      desc: "Deletes all homepage promo slide banners.",
                    },
                    {
                      key: "activityLogs",
                      label: "Activity Logs",
                      desc: "Clears all previous audit logs and writes a single entry showing that logs were cleared.",
                    },
                  ].map((item) => {
                    const checked = clearTargets.includes(item.key);
                    return (
                      <label
                        key={item.key}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "0.65rem",
                          padding: "0.7rem 0.85rem",
                          borderRadius: "8px",
                          border: checked ? "1.5px solid #dc2626" : "1px solid #e2e8f0",
                          background: checked ? "#fef2f2" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleClearTarget(item.key)}
                          style={{ marginTop: "0.18rem", accentColor: "#dc2626", width: "16px", height: "16px" }}
                        />
                        <div>
                          <div style={{ fontSize: "0.86rem", fontWeight: 800, color: checked ? "#991b1b" : "#0f172a" }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.12rem", lineHeight: 1.4 }}>
                            {item.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.6rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() =>
                      setClearTargets((prev) =>
                        prev.length === 5 ? [] : ["businesses", "categories", "cities", "banners", "activityLogs"]
                      )
                    }
                    style={{
                      padding: "0.45rem 0.75rem",
                      background: "#f8fafc",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      color: "#334155",
                      cursor: "pointer",
                    }}
                  >
                    {clearTargets.length === 5 ? "Unselect All" : "Select All"}
                  </button>
                  <div style={{ display: "flex", gap: "0.6rem" }}>
                    <button
                      type="button"
                      onClick={() => setShowClearDataModal(false)}
                      style={{
                        padding: "0.52rem 1rem",
                        background: "#f1f5f9",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontWeight: 600,
                        fontSize: "0.82rem",
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={clearTargets.length === 0}
                      onClick={() => setClearWarningStage(1)}
                      style={{
                        padding: "0.52rem 1.15rem",
                        background: clearTargets.length === 0 ? "#cbd5e1" : "#dc2626",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                        cursor: clearTargets.length === 0 ? "not-allowed" : "pointer",
                      }}
                    >
                      Continue to Warning ({clearTargets.length})
                    </button>
                  </div>
                </div>
              </>
            )}

            {clearWarningStage === 1 && (
              <>
                <div
                  style={{
                    padding: "0.95rem 1rem",
                    borderRadius: "8px",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "#991b1b", marginBottom: "0.4rem" }}>
                    First Warning: Irreversible Data Removal
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "#7f1d1d", margin: "0 0 0.65rem", lineHeight: 1.55 }}>
                    You are about to permanently delete the following data section(s):
                  </p>
                  <ul style={{ margin: "0 0 0.6rem", paddingLeft: "1.2rem", color: "#991b1b", fontSize: "0.82rem", fontWeight: 700, lineHeight: 1.7 }}>
                    {clearTargets.includes("businesses") && <li>Businesses (listings, leads, visit logs, reviews &amp; merchant accounts)</li>}
                    {clearTargets.includes("categories") && <li>Categories &amp; Subcategories</li>}
                    {clearTargets.includes("cities") && <li>Cities</li>}
                    {clearTargets.includes("banners") && <li>Hero Banners</li>}
                    {clearTargets.includes("activityLogs") && <li>Activity Logs (all previous entries wiped; only a cleared record remains)</li>}
                  </ul>
                  {clearTargets.includes("businesses") && (
                    <button
                      type="button"
                      disabled={downloadingBackup}
                      onClick={handleDownloadBusinessBackup}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        padding: "0.42rem 0.8rem",
                        background: "#ffffff",
                        color: "#044324",
                        border: "1px solid #044324",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.76rem",
                        cursor: "pointer",
                      }}
                    >
                      <Download size={13} />
                      {downloadingBackup ? "Downloading..." : "Download Business Backup First (.json)"}
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() => setClearWarningStage(0)}
                    style={{
                      padding: "0.52rem 1rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setClearWarningStage(2)}
                    style={{
                      padding: "0.52rem 1.15rem",
                      background: "#b91c1c",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                    }}
                  >
                    I Understand, Proceed to Final Warning
                  </button>
                </div>
              </>
            )}

            {clearWarningStage === 2 && (
              <>
                <div
                  style={{
                    padding: "0.95rem 1rem",
                    borderRadius: "8px",
                    background: "#7f1d1d",
                    color: "#ffffff",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ fontSize: "0.92rem", fontWeight: 800, marginBottom: "0.35rem" }}>
                    SECOND &amp; FINAL WARNING — CONFIRM DELETION
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "#fecaca", margin: 0, lineHeight: 1.55 }}>
                    Once executed, the selected data cannot be recovered without a backup file. Please type{" "}
                    <strong style={{ color: "#ffffff", textDecoration: "underline" }}>CLEAR</strong> below to confirm permanent deletion of{" "}
                    <strong>{clearTargets.length}</strong> section(s).
                  </p>
                </div>

                <div style={{ marginBottom: "1.1rem" }}>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#991b1b", marginBottom: "0.35rem" }}>
                    Type CLEAR to confirm *
                  </label>
                  <input
                    type="text"
                    value={clearConfirmText}
                    onChange={(e) => setClearConfirmText(e.target.value)}
                    placeholder="Type CLEAR in uppercase"
                    style={{
                      width: "100%",
                      padding: "0.6rem 0.75rem",
                      border: "1.5px solid #dc2626",
                      borderRadius: "6px",
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6rem", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setClearConfirmText("");
                      setClearWarningStage(1);
                    }}
                    style={{
                      padding: "0.52rem 1rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      cursor: "pointer",
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={clearingData || clearConfirmText.trim().toUpperCase() !== "CLEAR"}
                    onClick={handleExecuteClearData}
                    style={{
                      padding: "0.52rem 1.25rem",
                      background: clearConfirmText.trim().toUpperCase() === "CLEAR" ? "#991b1b" : "#cbd5e1",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 800,
                      fontSize: "0.82rem",
                      cursor: clearingData || clearConfirmText.trim().toUpperCase() !== "CLEAR" ? "not-allowed" : "pointer",
                    }}
                  >
                    {clearingData ? "Clearing Data..." : "Permanently Clear Selected Data"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Custom Warning / Confirmation / Notice Modal */}
      <NoticeDialog dialog={noticeDialog} onClose={() => setNoticeDialog(null)} />

      {/* ═══════════════════════════════════════════════════════
          MODAL: ADD / EDIT LOCAL BRAND
         ═══════════════════════════════════════════════════════ */}
      {showLocalBrandModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              width: "100%",
              maxWidth: "500px",
              padding: "1.5rem",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", paddingBottom: "0.7rem", borderBottom: "1px solid #e2e8f0" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                {editingLocalBrand ? "Edit Local Brand" : "Add Local Brand"}
              </h3>
              <button
                type="button"
                onClick={() => setShowLocalBrandModal(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveLocalBrand} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                  <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "#334155" }}>
                    Brand Logo *
                  </label>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.38rem 0.8rem",
                      background: "#f1f6f2",
                      color: "#044324",
                      border: "1px solid #c3d7cb",
                      borderRadius: "6px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Upload size={13} />
                    {uploadingBrandLogo ? "Uploading..." : brandLogo ? "Change Logo" : "Upload Logo"}
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleBrandLogoUpload} />
                  </label>
                </div>
                {brandLogo && (
                  <div style={{ height: "72px", background: "#f8faf8", border: "1px solid #e2e8f0", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", padding: "0.4rem" }}>
                    <img src={brandLogo} alt="Brand logo preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                  Brand Name / Text *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Manipal Super Specialty Hospital"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  style={{ width: "100%", padding: "0.52rem 0.72rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.85rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.35rem" }}>
                  Target Cities (Select one or more)
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", padding: "0.6rem", background: "#f8faf8", border: "1px solid #e2e8f0", borderRadius: "6px", maxHeight: "120px", overflowY: "auto" }}>
                  {cities.map((cityObj) => {
                    const isChecked = brandCities.includes(cityObj.name);
                    return (
                      <label
                        key={cityObj.name}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.28rem 0.6rem",
                          borderRadius: "999px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          background: isChecked ? "#044324" : "#ffffff",
                          color: isChecked ? "#ffffff" : "#334155",
                          border: isChecked ? "1px solid #044324" : "1px solid #cbd5e1",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setBrandCities((prev) =>
                              prev.includes(cityObj.name)
                                ? prev.filter((c) => c !== cityObj.name)
                                : [...prev, cityObj.name]
                            );
                          }}
                          style={{ display: "none" }}
                        />
                        {cityObj.name}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#334155", marginBottom: "0.25rem" }}>
                  Company Website URL or Live Business Page (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://company-website.com or /business/slug"
                  value={brandLinkUrl}
                  onChange={(e) => setBrandLinkUrl(e.target.value)}
                  style={{ width: "100%", padding: "0.52rem 0.72rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.82rem", marginBottom: "0.45rem" }}
                />

                {(() => {
                  const q = brandBizSearch.trim().toLowerCase();
                  const matches = q
                    ? allBusinesses.filter(
                        (b) =>
                          String(b.name || "").toLowerCase().includes(q) ||
                          String(b.categoryName || "").toLowerCase().includes(q)
                      )
                    : [];
                  return (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      <div style={{ position: "relative" }}>
                        <Search
                          size={14}
                          color="#64748b"
                          style={{ position: "absolute", left: "0.68rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                        />
                        <input
                          type="text"
                          placeholder="Or search live business in directory..."
                          value={brandBizSearch}
                          onChange={(e) => setBrandBizSearch(e.target.value)}
                          style={{ width: "100%", padding: "0.48rem 0.72rem 0.48rem 2rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.8rem" }}
                        />
                      </div>
                      {q.length > 0 && matches.length > 0 && (
                        <div style={{ maxHeight: "130px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "6px", background: "#f8faf8" }}>
                          {matches.slice(0, 15).map((biz) => (
                            <button
                              key={biz._id || biz.slug}
                              type="button"
                              onClick={() => {
                                setBrandLinkUrl(`/business/${biz.slug}`);
                                if (!brandName.trim()) setBrandName(biz.name);
                                if (!brandLogo.trim() && biz.media?.logo) setBrandLogo(biz.media.logo);
                                setBrandBizSearch("");
                              }}
                              style={{
                                width: "100%",
                                textAlign: "left",
                                padding: "0.45rem 0.65rem",
                                background: "#ffffff",
                                border: "none",
                                borderBottom: "1px solid #f1f5f9",
                                cursor: "pointer",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0f172a" }}>{biz.name}</span>
                              <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#047857" }}>Select</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.65rem", paddingTop: "0.65rem", borderTop: "1px solid #e2e8f0" }}>
                <button
                  type="button"
                  onClick={() => setShowLocalBrandModal(false)}
                  style={{ padding: "0.52rem 1rem", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBrand || uploadingBrandLogo}
                  style={{ padding: "0.52rem 1.2rem", background: "#044324", color: "#ffffff", border: "none", borderRadius: "6px", fontWeight: 700, fontSize: "0.82rem", cursor: savingBrand ? "not-allowed" : "pointer", opacity: savingBrand ? 0.7 : 1 }}
                >
                  {savingBrand ? "Saving..." : editingLocalBrand ? "Save Changes" : "Add Brand"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
