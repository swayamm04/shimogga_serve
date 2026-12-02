"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCity } from "@/context/CityContext";
import { adminAPI, categoryAPI, authAPI, uploadAPI } from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";
import NoticeDialog, { NoticeDialogState, NoticeTone } from "@/components/NoticeDialog";
import GlobalClock from "@/components/GlobalClock";
import PasswordInput from "@/components/PasswordInput";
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
} from "lucide-react";

type NavTab =
  | "dashboard"
  | "businesses"
  | "categories"
  | "activity-logs"
  | "settings";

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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiOfflineMsg, setApiOfflineMsg] = useState("");
  const [activityRoleFilter, setActivityRoleFilter] = useState<"all" | "admin" | "business">("all");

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

  // Direct Creation Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddOptionalDetails, setShowAddOptionalDetails] = useState(false);
  const [submittingBiz, setSubmittingBiz] = useState(false);
  const [newBizProfile, setNewBizProfile] = useState<BusinessProfileData>(() =>
    createEmptyBusinessProfileData()
  );
  const [newBizPlan, setNewBizPlan] = useState<"1 year" | "6 months" | "1 month">("1 year");
  const [newBizFeatured, setNewBizFeatured] = useState(true);
  const [newBizVerified, setNewBizVerified] = useState(true);

  // Direct Creation Media & Images State
  const [newBizCoverImage, setNewBizCoverImage] = useState("");
  const [newBizLogo, setNewBizLogo] = useState("");
  const [newBizGallery, setNewBizGallery] = useState<string[]>([]);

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

  // Assigned Owner / Account Login Credentials State
  const [newOwnerName, setNewOwnerName] = useState("");
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newOwnerPassword, setNewOwnerPassword] = useState("");
  const [newOwnerPhone, setNewOwnerPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{
    businessName: string;
    ownerName: string;
    email: string;
    temporaryPassword: string;
    role: "admin" | "business";
  } | null>(null);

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

  const resetAddBizForm = () => {
    setNewBizProfile(
      createEmptyBusinessProfileData(
        categoriesList[0]?._id || "",
        cities[0]?.name || "Shivamogga"
      )
    );
    setNewBizCoverImage("");
    setNewBizLogo("");
    setNewBizGallery([]);
    setNewOwnerName("");
    setNewOwnerEmail("");
    setNewOwnerPassword("");
    setNewOwnerPhone("");
    setShowPassword(false);
    setShowAddOptionalDetails(false);
    setCreatedCredentials(null);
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
        if (sorted.length > 0) {
          setNewBizProfile((prev) => (prev.category ? prev : { ...prev, category: sorted[0]._id }));
        }
      }
    } catch (err) {
      handleBackgroundLoadError(err);
    }
  };

  // Initial Load on Auth
  useEffect(() => {
    if (user?.role === "admin") {
      loadAdminDashboard();
      loadAllBusinesses();
      loadActivityLogs();
      loadCategories();
    }
  }, [user]);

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

  const handleAdminCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizProfile.name.trim()) {
      showNotice("warning", "Business Name Required", "Please enter the business name.");
      return;
    }
    if (!newBizProfile.phone.trim()) {
      showNotice("warning", "Phone Required", "Business contact phone number is required.");
      return;
    }
    if (!newOwnerEmail.trim()) {
      showNotice("warning", "Email Required", "Merchant owner login email is required.");
      return;
    }
    if (!newOwnerPassword.trim() || newOwnerPassword.trim().length < 6) {
      showNotice("warning", "Invalid Password", "Merchant owner password credential must be at least 6 characters.");
      return;
    }

    setSubmittingBiz(true);
    try {
      const selectedCatObj = categoriesList.find(
        (c) => c._id === newBizProfile.category || c.slug === newBizProfile.category
      );
      const res = await adminAPI.createBusiness({
        name: newBizProfile.name.trim(),
        category: newBizProfile.category,
        categoryName: selectedCatObj ? selectedCatObj.name : "Local Business",
        subcategory: newBizProfile.subcategory.trim() || undefined,
        city: newBizProfile.city,
        area: newBizProfile.area.trim() || "Central",
        pincode: newBizProfile.pincode.trim() || "577201",
        googleMapUrl: newBizProfile.googleMapUrl.trim(),
        address: newBizProfile.address.trim() || `${newBizProfile.area}, ${newBizProfile.city}`,
        phone: newBizProfile.phone.trim(),
        alternatePhone: newBizProfile.alternatePhone.trim(),
        whatsapp: newBizProfile.whatsapp.trim() || newBizProfile.phone.trim(),
        email: newBizProfile.email.trim() || newOwnerEmail.trim(),
        website: newBizProfile.website.trim(),
        tagline: newBizProfile.tagline.trim(),
        description: newBizProfile.description.trim(),
        services: newBizProfile.services,
        amenities: newBizProfile.amenities,
        tags: newBizProfile.tags,
        workingHours: newBizProfile.workingHours.filter((h) => h.day.trim()),
        planDuration: newBizPlan,
        isFeatured: newBizFeatured,
        isVerified: newBizVerified,
        // Images & Media
        coverImage: newBizCoverImage.trim() || undefined,
        logo: newBizLogo.trim() || undefined,
        gallery: newBizGallery.filter(Boolean),
        // Assigned Account Credentials
        ownerName: newOwnerName.trim() || newBizProfile.name.trim(),
        ownerEmail: newOwnerEmail.trim(),
        ownerPassword: newOwnerPassword.trim(),
        ownerPhone: newOwnerPhone.trim() || newBizProfile.phone.trim(),
        ownerRole: "business",
      });

      if (res.success && res.ownerCredentials) {
        setCreatedCredentials({
          businessName: res.data?.name || newBizProfile.name,
          ownerName: res.ownerCredentials.name,
          email: res.ownerCredentials.email,
          temporaryPassword: res.ownerCredentials.temporaryPassword,
          role: res.ownerCredentials.role === "admin" ? "admin" : "business",
        });
      } else {
        const addedBizName = newBizProfile.name;
        setShowAddModal(false);
        resetAddBizForm();
        showNotice("success", "Business Published", `Business "${addedBizName}" was added and published successfully.`);
      }

      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      showNotice("danger", "Create Business Failed", err.message || "Failed to create listing.");
    } finally {
      setSubmittingBiz(false);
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
      if (res.success && res.business) {
        setEditModalBiz(res.business);
      }
      await loadAdminDashboard();
      await loadAllBusinesses();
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
              width: "42px",
              height: "42px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #044324 0%, #65a30d 100%)",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: "1.25rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
              boxShadow: "0 4px 14px rgba(101, 163, 13, 0.35)",
            }}
          >
            S
          </div>
          <div style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.3rem" }}>
            Shivamogga Services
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

  const adminDisplayName = user?.name || "Shivamogga Directory Admin";
  const adminInitial = adminDisplayName.charAt(0).toUpperCase();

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
      {/* ═══════════════════════════════════════════════════════
          LEFT SIDEBAR (Fixed on Desktop, Fluid on Mobile)
         ═══════════════════════════════════════════════════════ */}
      <aside className={`admin-sidebar${sidebarOpen ? "" : " collapsed"}`}>
        {/* Brand Logo Header */}
        <div
          style={{
            padding: "1.4rem 1.4rem 1.6rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          {/* Real Karnataka Directory Shield Emblem */}
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #044324 0%, #65a30d 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: "1.1rem",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(101, 163, 13, 0.3)",
            }}
          >
            S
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
              Shivamogga <span style={{ color: "#84cc16" }}>Services</span>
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
              Directory Network
            </div>
          </div>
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
            { id: "activity-logs" as NavTab, label: "ACTIVITY LOGS", Icon: FileText },
            { id: "settings" as NavTab, label: "SETTINGS", Icon: Settings },
          ].map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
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
            &copy; 2026 SHIVAMOGGA SERVICES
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
          {/* Synchronized Global Date & Running Time */}
          <GlobalClock />

          {/* Right Profile Info */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <div style={{ textAlign: "right", lineHeight: 1.2 }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a" }}>
                {adminDisplayName}
              </div>
              <div
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  color: "#65a30d",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                SUPER ADMIN
              </div>
            </div>

            {/* Circular Avatar Initial */}
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #044324 0%, #65a30d 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.95rem",
              }}
            >
              {adminInitial}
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
                <div>
                  <div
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
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "4px",
                    background: card.iconBg,
                    color: card.iconColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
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
            <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
              {/* Expiring Soon & Expired Lists Side by Side */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                  gap: "1.25rem",
                }}
              >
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
                    onClick={() => setActiveTab("businesses")}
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
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>BUSINESS &amp; MERCHANT</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>LOCATION</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CATEGORY</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>PHONE</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>STATUS</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>PLAN</th>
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
                            {biz.location?.area || biz.location?.city || "Shivamogga"}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            <div>{biz.categoryName || "General"}</div>
                            {biz.subcategory && (
                              <div style={{ fontSize: "0.7rem", color: "#047857", fontWeight: 600, marginTop: "0.1rem" }}>
                                {biz.subcategory}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            {biz.contact?.phone || "-"}
                          </td>
                          <td style={{ padding: "0.75rem" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "0.2rem 0.5rem",
                                borderRadius: "4px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                background: subStyle.badgeBg,
                                color: subStyle.badgeColor,
                              }}
                            >
                              {subStyle.status}
                            </span>
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569", fontWeight: 600 }}>
                            {biz.subscription?.planDuration || "1 year"}
                          </td>
                          <td style={{ padding: "0.75rem", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                              <Link
                                href={`/business/${biz.slug}`}
                                target="_blank"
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
                  <button
                    onClick={() => setShowAddModal(true)}
                    style={{
                      display: "flex",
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
                      boxShadow: "0 2px 4px rgba(4, 67, 36, 0.25)",
                    }}
                  >
                    <Plus size={16} /> Add New Business
                  </button>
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
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>SUBCATEGORY</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CONTACT</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>VERIFIED</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>FEATURED</th>
                      <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>SUBSCRIPTION</th>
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
                          {b.location?.area || b.location?.city || "Shivamogga"}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          {b.categoryName || "General"}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          {b.subcategory || <span style={{ color: "#94a3b8" }}>—</span>}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#475569" }}>
                          <div>{b.contact?.phone || "-"}</div>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <button
                            onClick={() => handleToggleVerified(b._id, b.isVerified)}
                            style={{
                              padding: "0.25rem 0.55rem",
                              borderRadius: "4px",
                              border: "none",
                              cursor: "pointer",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: b.isVerified ? "#dcfce7" : "#f1f5f9",
                              color: b.isVerified ? "#15803d" : "#64748b",
                            }}
                          >
                            {b.isVerified ? "YES" : "NO"}
                          </button>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <button
                            onClick={() => handleToggleFeatured(b._id, b.isFeatured)}
                            style={{
                              padding: "0.25rem 0.55rem",
                              borderRadius: "4px",
                              border: "none",
                              cursor: "pointer",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: b.isFeatured ? "#fef3c7" : "#f1f5f9",
                              color: b.isFeatured ? "#b45309" : "#64748b",
                            }}
                          >
                            {b.isFeatured ? "TOP" : "STD"}
                          </button>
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
                        <td style={{ padding: "0.75rem", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", gap: "0.35rem" }}>
                            <Link
                              href={`/business/${b.slug}`}
                              target="_blank"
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

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                    gap: "0.95rem",
                  }}
                >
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
                        style={{
                          position: "relative",
                          height: "95px",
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
                      <div style={{ padding: "0.85rem", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                        <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.92rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span style={{ color: "#044324" }}>{renderCategoryIcon(cat.icon, 14, "#044324", cat.slug)}</span>
                          <span>{cat.name}</span>
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "#047857", marginTop: "0.15rem", fontFamily: "monospace" }}>
                          /{cat.slug}
                        </div>
                        {cat.description ? (
                          <div style={{ fontSize: "0.76rem", color: "#64748b", marginTop: "0.35rem", lineHeight: 1.4 }}>
                            {cat.description}
                          </div>
                        ) : (
                          <div style={{ fontSize: "0.74rem", color: "#94a3b8", fontStyle: "italic", marginTop: "0.35rem" }}>
                            No description provided
                          </div>
                        )}

                        {/* Subcategories under this category (read-only; manage via Edit modal) */}
                        <div style={{ marginTop: "0.75rem", paddingTop: "0.65rem", borderTop: "1px dashed #e2e8f0" }}>
                          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.4rem" }}>
                            Subcategories ({Array.isArray(cat.subcategories) ? cat.subcategories.length : 0})
                          </div>
                          {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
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
                                    padding: "0.15rem 0.55rem",
                                    fontSize: "0.7rem",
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

                <div style={{ display: "inline-flex", gap: "0.4rem", flexWrap: "wrap" }}>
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
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Header Banner */}
              <div
                style={{
                  background: "linear-gradient(135deg, #022c17 0%, #044324 100%)",
                  borderRadius: "8px",
                  padding: "1.6rem 2rem",
                  color: "#ffffff",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                  border: "1px solid rgba(132, 204, 22, 0.18)",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
                    <Settings size={22} color="#84cc16" />
                    <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, letterSpacing: "-0.01em" }}>
                      Platform &amp; Directory Settings
                    </h2>
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0, maxWidth: "600px", lineHeight: 1.5 }}>
                    Manage global platform contacts, business subscription packages, dynamic SEO sitemap links, and Super Admin security credentials.
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.4rem 0.85rem",
                      background: "rgba(16, 185, 129, 0.15)",
                      color: "#34d399",
                      borderRadius: "20px",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                    }}
                  >
                    <CheckCircle2 size={13} /> Production Ready
                  </span>
                </div>
              </div>

              {/* Grid 2 Columns */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
                  gap: "1.5rem",
                }}
              >
                {/* 1. General Directory Settings */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.2rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f6f2" }}>
                    <Sliders size={18} color="#044324" />
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      General Directory Information
                    </h3>
                  </div>

                  <form onSubmit={handleSaveGeneralSettings} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Directory Network Name
                      </label>
                      <input
                        type="text"
                        disabled
                        value="Shivamogga Services — Karnataka Multi-City Business Directory"
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.82rem",
                          background: "#f8fafc",
                          color: "#64748b",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Official WhatsApp Support Line
                      </label>
                      <input
                        type="text"
                        value={settingWhatsApp}
                        onChange={(e) => setSettingWhatsApp(e.target.value)}
                        placeholder="+91 94481 00001"
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                      <span style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "0.2rem", display: "block" }}>
                        Citizens and merchants will be directed to this number for customer support.
                      </span>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Platform Inquiries Email
                      </label>
                      <input
                        type="email"
                        value={settingEmail}
                        onChange={(e) => setSettingEmail(e.target.value)}
                        placeholder="contact@shimogaservice.com"
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Covered Karnataka Regions
                      </label>
                      <div
                        style={{
                          padding: "0.6rem 0.75rem",
                          background: "#f8fafc",
                          borderRadius: "6px",
                          border: "1px solid #e2e8f0",
                          fontSize: "0.78rem",
                          color: "#475569",
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.35rem",
                        }}
                      >
                        {["Shivamogga", "Bhadravathi", "Sagar", "Thirthahalli", "Shikaripura", "Soraba", "Hosanagara"].map((c) => (
                          <span
                            key={c}
                            style={{
                              background: "#ffffff",
                              border: "1px solid #cbd5e1",
                              padding: "0.2rem 0.5rem",
                              borderRadius: "4px",
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.3rem",
                              color: "#334155",
                            }}
                          >
                            <MapPin size={11} color="#047857" />
                            <span>{c}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "0.5rem" }}>
                      {settingGeneralSaved ? (
                        <span style={{ color: "#059669", fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.3rem" }}>
                          <CheckCircle2 size={15} /> Settings updated!
                        </span>
                      ) : <span />}
                      <button
                        type="submit"
                        disabled={savingSettings}
                        style={{
                          padding: "0.55rem 1.25rem",
                          background: "#044324",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          cursor: savingSettings ? "not-allowed" : "pointer",
                          opacity: savingSettings ? 0.7 : 1,
                        }}
                      >
                        {savingSettings ? "Saving..." : "Save Platform Details"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* 2. Admin Security & Password Management */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.2rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9" }}>
                    <Lock size={18} color="#ea580c" />
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      Super Admin Security &amp; Credentials
                    </h3>
                  </div>

                  <form onSubmit={handleChangeAdminPassword} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div style={{ background: "#f8fafc", padding: "0.6rem 0.75rem", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                        Logged in as: <strong>{user?.email || "admin@shimogaservice.com"}</strong> ({user?.name || "Directory Administrator"})
                      </span>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Current Admin Password *
                      </label>
                      <PasswordInput
                        required
                        value={settingAdminOldPass}
                        onChange={(e) => setSettingAdminOldPass(e.target.value)}
                        placeholder="Enter current password"
                        style={{
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        New Admin Password * (Min 6 characters)
                      </label>
                      <PasswordInput
                        required
                        minLength={6}
                        value={settingAdminNewPass}
                        onChange={(e) => setSettingAdminNewPass(e.target.value)}
                        placeholder="Enter new strong password"
                        style={{
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Confirm New Password *
                      </label>
                      <PasswordInput
                        required
                        minLength={6}
                        value={settingAdminConfirmPass}
                        onChange={(e) => setSettingAdminConfirmPass(e.target.value)}
                        placeholder="Confirm new password"
                        style={{
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    {settingPasswordMsg && (
                      <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "0.5rem 0.75rem", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 700 }}>
                        {settingPasswordMsg}
                      </div>
                    )}
                    {settingPasswordError && (
                      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "0.5rem 0.75rem", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 700 }}>
                        {settingPasswordError}
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                      <button
                        type="submit"
                        style={{
                          padding: "0.55rem 1.25rem",
                          background: "#ea580c",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "6px",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          cursor: "pointer",
                        }}
                      >
                        Update Admin Password
                      </button>
                    </div>
                  </form>
                </div>

                {/* 3. Subscription Pricing & Packages Overview */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.2rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9" }}>
                    <Building2 size={18} color="#059669" />
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      Active Subscription Packages
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ padding: "0.85rem", border: "1.5px solid #e2e8f0", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.9rem" }}>Starter Package (1 Month)</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Basic directory listing with click-to-call &amp; address</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "#0f172a" }}>₹999</div>
                        <span style={{ fontSize: "0.68rem", color: "#64748b" }}>30 Days</span>
                      </div>
                    </div>

                    <div style={{ padding: "0.85rem", border: "1.5px solid #c3d7cb", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f1f6f2" }}>
                      <div>
                        <div style={{ fontWeight: 800, color: "#044324", fontSize: "0.9rem" }}>Growth Package (6 Months)</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Priority search placement + WhatsApp direct lead forwarding</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "#044324" }}>₹4,999</div>
                        <span style={{ fontSize: "0.68rem", color: "#64748b" }}>180 Days</span>
                      </div>
                    </div>

                    <div style={{ padding: "0.85rem", border: "1.5px solid #ea580c", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff7ed" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span style={{ fontWeight: 800, color: "#ea580c", fontSize: "0.9rem" }}>Enterprise Partner (1 Year)</span>
                          <span style={{ background: "#ea580c", color: "#ffffff", padding: "0.1rem 0.4rem", borderRadius: "10px", fontSize: "0.62rem", fontWeight: 800 }}>POPULAR</span>
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#7c2d12" }}>Top search hero banner, verified blue badge, full merchant portal</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: 900, color: "#ea580c" }}>₹8,999</div>
                        <span style={{ fontSize: "0.68rem", color: "#9a3412" }}>365 Days</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. SEO & Dynamic Sitemap Status */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.2rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9" }}>
                    <Globe size={18} color="#6366f1" />
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      Search Engine Optimization &amp; Sitemap
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    <div style={{ fontSize: "0.8rem", color: "#475569", lineHeight: 1.5 }}>
                      The directory dynamically generates real-time XML sitemaps covering all business pages and category hubs for Google and Bing indexing.
                    </div>

                    <div style={{ background: "#f8faf8", padding: "0.75rem", borderRadius: "6px", border: "1px solid #e2ece5" }}>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.25rem" }}>
                        Live Dynamic XML Sitemap URL
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                        <code style={{ fontSize: "0.78rem", color: "#044324", wordBreak: "break-all" }}>
                          http://localhost:5000/api/seo/sitemap
                        </code>
                        <a
                          href="http://localhost:5000/api/seo/sitemap"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                            fontSize: "0.72rem",
                            padding: "0.25rem 0.55rem",
                            background: "#044324",
                            color: "#ffffff",
                            borderRadius: "4px",
                            textDecoration: "none",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          <ExternalLink size={12} /> Open XML
                        </a>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                      <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "0.65rem", borderRadius: "6px" }}>
                        <div style={{ fontSize: "0.68rem", color: "#166534", fontWeight: 700, textTransform: "uppercase" }}>Google Indexing</div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#15803d" }}>Sitemap Active</div>
                      </div>
                      <div style={{ background: "#f7fee7", border: "1px solid #d9f99d", padding: "0.65rem", borderRadius: "6px" }}>
                        <div style={{ fontSize: "0.68rem", color: "#3f6212", fontWeight: 700, textTransform: "uppercase" }}>Indexed Businesses</div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#4d7c0f" }}>{allBusinesses.length} Listings</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "#059669", fontWeight: 600 }}>
                      <CheckCircle2 size={14} /> Schema.org LocalBusiness structured JSON-LD enabled on all listings.
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
          MODAL: ADD NEW BUSINESS DIRECTLY
         ═══════════════════════════════════════════════════════ */}
      {showAddModal && (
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
              maxWidth: "680px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.75rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.25rem",
                paddingBottom: "0.75rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Add New Business Listing
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                  Publish directly to the verified Karnataka multi-city directory
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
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

            {createdCredentials ? (
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    background: "#ecfdf5",
                    color: "#059669",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1rem",
                    border: "1px solid #a7f3d0",
                  }}
                >
                  <CheckCircle2 size={32} />
                </div>
                <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.3rem" }}>
                  Business &amp; {createdCredentials.role === "admin" ? "Admin" : "Merchant"} Account Created!
                </h3>
                <p style={{ color: "#475569", fontSize: "0.88rem", maxWidth: "480px", margin: "0 auto 1.5rem", lineHeight: 1.5 }}>
                  <strong>{createdCredentials.businessName}</strong> is published. Share these credentials with the user so they can sign in as {createdCredentials.role === "admin" ? "an Admin" : "a Merchant"}.
                </p>

                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px dashed #cbd5e1",
                    borderRadius: "10px",
                    padding: "1.25rem 1.5rem",
                    textAlign: "left",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div style={{ marginBottom: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                        Account Holder
                      </span>
                      <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#0f172a" }}>
                        {createdCredentials.ownerName}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "0.25rem 0.65rem",
                        borderRadius: "999px",
                        fontSize: "0.74rem",
                        fontWeight: 800,
                        background: createdCredentials.role === "admin" ? "#ecfccb" : "#dcfce7",
                        color: createdCredentials.role === "admin" ? "#3f6212" : "#15803d",
                        textTransform: "uppercase",
                      }}
                    >
                      {createdCredentials.role === "admin" ? "Admin (/admin)" : "Merchant (/dashboard)"}
                    </span>
                  </div>

                  <div style={{ marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Login Email
                    </span>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#044324" }}>
                      {createdCredentials.email}
                    </div>
                  </div>

                  <div style={{ marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Temporary Login Password
                    </span>
                    <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#ea580c", fontFamily: "monospace", letterSpacing: "0.05em" }}>
                      {createdCredentials.temporaryPassword}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Login URL
                    </span>
                    <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                      {typeof window !== "undefined" ? `${window.location.origin}/auth/login` : "/auth/login"}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
                  <button
                    type="button"
                    onClick={() => {
                      const roleLabel = createdCredentials.role === "admin" ? "Admin (/admin)" : "Merchant (/dashboard)";
                      const text = `Vishwaas — Portal Login Credentials\nBusiness: ${createdCredentials.businessName}\nAssigned Role: ${roleLabel}\nAccount Holder: ${createdCredentials.ownerName}\nLogin Email: ${createdCredentials.email}\nPassword: ${createdCredentials.temporaryPassword}\nLogin URL: ${window.location.origin}/auth/login`;
                      navigator.clipboard.writeText(text);
                      setCopiedSuccess(true);
                      setTimeout(() => setCopiedSuccess(false), 2500);
                    }}
                    style={{
                      background: copiedSuccess ? "#059669" : "#0f172a",
                      color: "#ffffff",
                      border: "none",
                      padding: "0.65rem 1.25rem",
                      borderRadius: "6px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      fontSize: "0.85rem",
                      transition: "background 0.2s ease",
                    }}
                  >
                    {copiedSuccess ? <Check size={16} /> : <Copy size={16} />}
                    {copiedSuccess ? "Credentials Copied!" : "Copy Credentials"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCreatedCredentials(null);
                      setShowAddModal(false);
                      resetAddBizForm();
                    }}
                    style={{
                      background: "#ea580c",
                      color: "#ffffff",
                      border: "none",
                      padding: "0.65rem 1.4rem",
                      borderRadius: "6px",
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: "0.85rem",
                    }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminCreateBusiness} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* ── Section 1: Merchant Owner Credentials ── */}
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <div>
                    <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <Key size={15} color="#ea580c" /> Merchant Login Credentials *
                    </span>
                    <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                      These credentials allow the merchant to sign in to /dashboard
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Owner Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Ramesh Hegde"
                        value={newOwnerName}
                        onChange={(e) => setNewOwnerName(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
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
                        placeholder="e.g. owner@business.com"
                        value={newOwnerEmail}
                        onChange={(e) => setNewOwnerEmail(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Owner Login Password *
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={6}
                          placeholder="Min 6 characters"
                          value={newOwnerPassword}
                          onChange={(e) => setNewOwnerPassword(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "0.55rem 2.2rem 0.55rem 0.75rem",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "0.85rem",
                            fontFamily: showPassword ? "monospace" : "inherit",
                            background: "#ffffff",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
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
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Owner Personal Phone
                      </label>
                      <input
                        type="text"
                        placeholder="Defaults to business phone"
                        value={newOwnerPhone}
                        onChange={(e) => setNewOwnerPhone(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* ── Section 2: Compulsory Business Details (Quick Onboarding) ── */}
                <div
                  style={{
                    background: "#f8faf8",
                    border: "1.5px solid #c3d7cb",
                    borderRadius: "8px",
                    padding: "1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <div>
                    <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <Building2 size={15} color="#044324" /> Essential Business Details *
                    </span>
                    <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                      Compulsory listing &amp; subscription setup. All remaining details are optional and editable by the business owner after login.
                    </span>
                  </div>

                  {/* Business Name & Official Phone */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Business / Clinic / Shop Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Manipal Super Specialty Hospital"
                        value={newBizProfile.name}
                        onChange={(e) => setNewBizProfile({ ...newBizProfile, name: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Official Phone Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. +91 94481 00000"
                        value={newBizProfile.phone}
                        onChange={(e) => setNewBizProfile({ ...newBizProfile, phone: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>
                  </div>

                  {/* Category & Subcategory */}
                  {(() => {
                    const selectedCat = categoriesList.find(
                      (c) => c._id === newBizProfile.category || c.slug === newBizProfile.category
                    );
                    const subs: string[] = Array.isArray(selectedCat?.subcategories)
                      ? selectedCat.subcategories
                      : [];
                    return (
                      <div style={{ display: "grid", gridTemplateColumns: subs.length > 0 ? "1fr 1fr" : "1fr", gap: "0.75rem" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                            Service Category *
                          </label>
                          <CustomSelect
                            value={newBizProfile.category}
                            onChange={(val) => setNewBizProfile({ ...newBizProfile, category: val, subcategory: "" })}
                            leftIcon={<Layers size={14} color="#047857" />}
                            options={categoriesList.map((c) => ({ value: c._id, label: c.name }))}
                          />
                        </div>

                        {subs.length > 0 && (
                          <div>
                            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                              Subcategory (Optional)
                            </label>
                            <CustomSelect
                              value={newBizProfile.subcategory}
                              onChange={(val) => setNewBizProfile({ ...newBizProfile, subcategory: val })}
                              options={[
                                { value: "", label: "-- Select Subcategory --" },
                                ...subs.map((sub) => ({ value: sub, label: sub })),
                              ]}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* City & Locality / Area */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        City *
                      </label>
                      <CustomSelect
                        value={newBizProfile.city}
                        onChange={(val) => setNewBizProfile({ ...newBizProfile, city: val })}
                        leftIcon={<MapPin size={14} color="#65a30d" />}
                        options={cities.map((c) => ({ value: c.name, label: c.name }))}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Locality / Area *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Kuvempu Road or Durgigudi"
                        value={newBizProfile.area}
                        onChange={(e) => setNewBizProfile({ ...newBizProfile, area: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                    </div>
                  </div>

                  {/* Subscription Plan & Badges */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                        Subscription Plan *
                      </label>
                      <CustomSelect
                        value={newBizPlan}
                        onChange={(v) => setNewBizPlan(v as any)}
                        options={[
                          { value: "1 year", label: "1 Year (₹8,999)" },
                          { value: "6 months", label: "6 Months (₹4,999)" },
                          { value: "1 month", label: "1 Month (₹999)" },
                        ]}
                      />
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingTop: "1.4rem" }}>
                      <input
                        type="checkbox"
                        id="isVerified"
                        checked={newBizVerified}
                        onChange={(e) => setNewBizVerified(e.target.checked)}
                        style={{ width: "16px", height: "16px", cursor: "pointer" }}
                      />
                      <label htmlFor="isVerified" style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0f172a", cursor: "pointer" }}>
                        Verified Badge
                      </label>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", paddingTop: "1.4rem" }}>
                      <input
                        type="checkbox"
                        id="isFeatured"
                        checked={newBizFeatured}
                        onChange={(e) => setNewBizFeatured(e.target.checked)}
                        style={{ width: "16px", height: "16px", cursor: "pointer" }}
                      />
                      <label htmlFor="isFeatured" style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0f172a", cursor: "pointer" }}>
                        Featured (Top Partner)
                      </label>
                    </div>
                  </div>
                </div>

                {/* ── Section 3: Optional Details & Media (Collapsible) ── */}
                <button
                  type="button"
                  onClick={() => setShowAddOptionalDetails((prev) => !prev)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.7rem 0.95rem",
                    background: "#ffffff",
                    border: "1px dashed #94a3b8",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    color: "#044324",
                  }}
                >
                  <span>
                    {showAddOptionalDetails
                      ? "Hide Optional Details & Images"
                      : "+ Add Optional Details & Images (Optional — Business owner can edit after login)"}
                  </span>
                  <span>{showAddOptionalDetails ? "−" : "+"}</span>
                </button>

                {showAddOptionalDetails && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <BusinessProfileFields
                      mode="optional-only"
                      value={newBizProfile}
                      onChange={setNewBizProfile}
                      onRequestRemove={confirmRemove}
                      categories={categoriesList}
                      cities={cities}
                    />

                    {/* Media & Images */}
                    <div
                      style={{
                        background: "#f8fafc",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "8px",
                        padding: "1rem",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.85rem",
                      }}
                    >
                      <div>
                        <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <ImageIcon size={15} color="#044324" /> Business Media &amp; Images (Optional)
                        </span>
                        <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                          Upload storefront cover banner, business logo, and photo gallery
                        </span>
                      </div>

                  {/* Storefront Cover Banner */}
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
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#044324",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Upload size={14} /> {newBizCoverImage ? "Change Banner" : "Browse Banner"}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleSingleImageUpload(e, setNewBizCoverImage, "businesses/covers")}
                        />
                      </label>
                    </div>
                    {newBizCoverImage && (
                      <div style={{ marginTop: "0.4rem", position: "relative", width: "100%", height: "130px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                        <img src={newBizCoverImage} alt="Cover Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() =>
                            confirmRemove(
                              "Remove Cover Banner?",
                              "Are you sure you want to remove the storefront cover banner?",
                              () => setNewBizCoverImage("")
                            )
                          }
                          title="Remove Cover Image"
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
                        Business Logo / Profile Icon
                      </label>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.45rem 0.85rem",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#044324",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Upload size={14} /> {newBizLogo ? "Change Logo" : "Browse Logo"}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleSingleImageUpload(e, setNewBizLogo, "businesses/logos")}
                        />
                      </label>
                    </div>
                    {newBizLogo && (
                      <div style={{ marginTop: "0.4rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{ position: "relative", width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                          <img src={newBizLogo} alt="Logo Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <button
                            type="button"
                            onClick={() =>
                              confirmRemove(
                                "Remove Business Logo?",
                                "Are you sure you want to remove the business logo?",
                                () => setNewBizLogo("")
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
                        <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Displayed on listing badges & directory search cards</span>
                      </div>
                    )}
                  </div>

                  {/* Photo Gallery */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                      <div>
                        <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", display: "block" }}>
                          Photo Gallery (Portfolio, Menu, Facilities)
                        </label>
                        <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          {newBizGallery.length} photo{newBizGallery.length === 1 ? "" : "s"} added
                        </span>
                      </div>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.45rem 0.85rem",
                          background: "#ffffff",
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
                              setNewBizGallery([...newBizGallery, ...urls]);
                            })
                          }
                        />
                      </label>
                    </div>

                    {newBizGallery.length > 0 && (
                      <div
                        style={{
                          marginTop: "0.6rem",
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
                          gap: "0.5rem",
                          padding: "0.5rem",
                          background: "#ffffff",
                          borderRadius: "6px",
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        {newBizGallery.map((imgUrl, idx) => (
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
                                  () => setNewBizGallery(newBizGallery.filter((_, i) => i !== idx))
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
                </div>
                  </div>
                )}

                {/* Submit Buttons */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      resetAddBizForm();
                    }}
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
                    disabled={submittingBiz}
                    style={{
                      padding: "0.6rem 1.4rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: submittingBiz ? "not-allowed" : "pointer",
                      opacity: submittingBiz ? 0.7 : 1,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Key size={14} />
                    {submittingBiz ? "Publishing & Provisioning..." : "Publish Business & Issue Credentials"}
                  </button>
                </div>
              </form>
            )}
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
            padding: "1rem",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "10px",
              width: "100%",
              maxWidth: "740px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.6rem",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "1rem",
                paddingBottom: "0.75rem",
                borderBottom: "1px solid #e2e8f0",
                gap: "0.75rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                  <Edit2 size={17} color="#044324" /> Edit Business: {editModalBiz.name}
                </h3>
                <p style={{ fontSize: "0.78rem", color: "#64748b", margin: "0.2rem 0 0" }}>
                  {editModalBiz.categoryName || "Directory Listing"} &bull; {editModalBiz.location?.city || "Shivamogga"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Link
                  href={`/business/${editModalBiz.slug}`}
                  target="_blank"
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

            {/* Option Tabs */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "0.45rem",
                background: "#f1f6f2",
                padding: "0.35rem",
                borderRadius: "8px",
                marginBottom: "1.25rem",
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
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.6rem" }}>
                    <button
                      type="button"
                      disabled={savingSubscription}
                      onClick={() => handleRenewBusinessPlan(editModalBiz._id, "1 month")}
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
                      1 Month<br />
                      <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>&#8377;999</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingSubscription}
                      onClick={() => handleRenewBusinessPlan(editModalBiz._id, "6 months")}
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
                      6 Months<br />
                      <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 600 }}>&#8377;4,999</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingSubscription}
                      onClick={() => handleRenewBusinessPlan(editModalBiz._id, "1 year")}
                      style={{
                        padding: "0.75rem 0.5rem",
                        background: "#fef3c7",
                        border: "1.5px solid #f59e0b",
                        borderRadius: "6px",
                        cursor: savingSubscription ? "not-allowed" : "pointer",
                        fontWeight: 800,
                        fontSize: "0.8rem",
                        color: "#92400e",
                      }}
                    >
                      1 Year<br />
                      <span style={{ fontSize: "0.72rem", color: "#b45309", fontWeight: 700 }}>&#8377;8,999</span>
                    </button>
                  </div>
                </div>

                {/* Visibility & Verification Toggles */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.5rem" }}>
                    Directory Badges &amp; Actions
                  </label>
                  <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={async () => {
                        await handleToggleVerified(editModalBiz._id, editModalBiz.isVerified);
                        setEditModalBiz({ ...editModalBiz, isVerified: !editModalBiz.isVerified });
                      }}
                      style={{
                        padding: "0.5rem 0.9rem",
                        background: editModalBiz.isVerified ? "#dcfce7" : "#f1f6f2",
                        color: editModalBiz.isVerified ? "#15803d" : "#475569",
                        border: "1px solid #c3d7cb",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.8rem",
                        cursor: "pointer",
                      }}
                    >
                      {editModalBiz.isVerified ? "✓ Verified Merchant" : "Mark as Verified"}
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await handleToggleFeatured(editModalBiz._id, editModalBiz.isFeatured);
                        setEditModalBiz({ ...editModalBiz, isFeatured: !editModalBiz.isFeatured });
                      }}
                      style={{
                        padding: "0.5rem 0.9rem",
                        background: editModalBiz.isFeatured ? "#ecfccb" : "#f1f5f9",
                        color: editModalBiz.isFeatured ? "#3f6212" : "#475569",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.8rem",
                        cursor: "pointer",
                      }}
                    >
                      {editModalBiz.isFeatured ? "★ Top Partner" : "Set as Top Partner"}
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.75rem", borderTop: "1px solid #e2e8f0" }}>
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteBusiness(editModalBiz._id, editModalBiz.name, () => setEditModalBiz(null))
                    }
                    style={{
                      padding: "0.55rem 0.9rem",
                      background: "#fee2e2",
                      color: "#b91c1c",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    <Trash2 size={14} /> Delete Listing
                  </button>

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

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                  {[
                    { id: "1 year" as const, title: "1 Year", sub: "365 Days • ₹8,999", tag: "POPULAR" },
                    { id: "6 months" as const, title: "6 Months", sub: "180 Days • ₹4,999" },
                    { id: "1 month" as const, title: "1 Month", sub: "30 Days • ₹999" },
                    { id: "custom" as const, title: "Other / Custom", sub: "Custom duration & fee" },
                  ].map((opt) => {
                    const isSelected = renewPlanOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRenewPlanOption(opt.id)}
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
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem" }}>
                          <span style={{ fontSize: "0.86rem", fontWeight: 800, color: isSelected ? "#044324" : "#0f172a" }}>
                            {opt.title}
                          </span>
                          {opt.tag && (
                            <span
                              style={{
                                fontSize: "0.6rem",
                                fontWeight: 800,
                                padding: "0.1rem 0.4rem",
                                borderRadius: "999px",
                                background: "#65a30d",
                                color: "#ffffff",
                              }}
                            >
                              {opt.tag}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.73rem", color: isSelected ? "#047857" : "#64748b", fontWeight: 600 }}>
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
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

      {/* Custom Warning / Confirmation / Notice Modal */}
      <NoticeDialog dialog={noticeDialog} onClose={() => setNoticeDialog(null)} />
    </div>
  );
}
