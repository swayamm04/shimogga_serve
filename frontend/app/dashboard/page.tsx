"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCity } from "@/context/CityContext";
import { businessAPI, categoryAPI, uploadAPI } from "@/lib/api";
import NoticeDialog, { NoticeDialogState } from "@/components/NoticeDialog";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { ADMIN_WHATSAPP_NUMBER } from "@/data/cities";
import BusinessProfileFields, {
  BusinessProfileData,
  createEmptyBusinessProfileData,
  profileDataFromBusiness,
} from "@/components/BusinessProfileFields";
import {
  Eye,
  Phone,
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  TrendingUp,
  Edit,
  Save,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  X,
} from "lucide-react";

export default function BusinessOwnerDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { cities } = useCity();

  const [businessData, setBusinessData] = useState<any | null>(null);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [noticeDialog, setNoticeDialog] = useState<NoticeDialogState | null>(null);
  const [subscription, setSubscription] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Full Profile & Media Edit State
  const [editBizProfile, setEditBizProfile] = useState<BusinessProfileData>(() =>
    createEmptyBusinessProfileData()
  );
  const [editCoverImage, setEditCoverImage] = useState("");
  const [editLogo, setEditLogo] = useState("");
  const [editGallery, setEditGallery] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const resetProfileFormFromBusiness = (biz: any, cats = categoriesList) => {
    if (!biz) return;
    setEditBizProfile(profileDataFromBusiness(biz, cats));
    setEditCoverImage(biz.media?.coverImage || "");
    setEditLogo(biz.media?.logo || "");
    setEditGallery(Array.isArray(biz.media?.gallery) ? [...biz.media.gallery] : []);
  };

  const handleStartEditProfile = () => {
    resetProfileFormFromBusiness(businessData);
    setProfileSaved(false);
    setIsEditingProfile(true);
  };

  const handleCancelEditProfile = () => {
    resetProfileFormFromBusiness(businessData);
    setProfileSaved(false);
    setIsEditingProfile(false);
  };

  const confirmRemove = (title: string, message: string, applyRemove: () => void) => {
    setNoticeDialog({
      mode: "confirm",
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

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [dashRes, catRes] = await Promise.all([
        businessAPI.getMyDashboard().catch((err: any) => {
          if (err?.status === 404) {
            return { success: false, business: null };
          }
          throw err;
        }),
        categoryAPI.getAll().catch(() => ({ success: false, data: [] })),
      ]);

      const cats = Array.isArray(catRes?.data)
        ? [...catRes.data].sort((a: any, b: any) =>
            String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
          )
        : [];
      setCategoriesList(cats);

      if (dashRes.success && dashRes.business) {
        setBusinessData(dashRes.business);
        setMetrics(dashRes.metrics || dashRes.business.metrics);
        setSubscription(dashRes.subscriptionSummary || dashRes.business.subscription);

        setEditBizProfile(profileDataFromBusiness(dashRes.business, cats));
        setEditCoverImage(dashRes.business.media?.coverImage || "");
        setEditLogo(dashRes.business.media?.logo || "");
        setEditGallery(Array.isArray(dashRes.business.media?.gallery) ? [...dashRes.business.media.gallery] : []);
      } else {
        setBusinessData(null);
      }
    } catch (err: any) {
      if (err?.status !== 404) {
        console.warn("Dashboard sync notice:", err?.message || err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/auth/login?redirect=/dashboard");
      return;
    }
    if (user.role === "admin") {
      router.replace("/admin");
      return;
    }
    if (user.role !== "business") {
      router.replace("/auth/login?redirect=/dashboard");
      return;
    }

    loadDashboard();
  }, [user, authLoading, router]);


  const handleMerchantSingleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void,
    folder: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setNoticeDialog({
        mode: "notice",
        tone: "warning",
        title: "File Too Large",
        message: "Please select an image smaller than 25MB (it will be scaled down to 1MB).",
      });
      return;
    }
    setUploadingMedia(true);
    try {
      const res = await uploadAPI.uploadSingle(file, folder);
      if (res.url) setter(res.url);
    } catch (err: any) {
      setNoticeDialog({
        mode: "notice",
        tone: "danger",
        title: "Upload Failed",
        message: err.message || "Failed to upload image.",
      });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleMerchantGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const valid = Array.from(files).filter((f) => f.size <= 25 * 1024 * 1024);
    e.target.value = "";
    if (valid.length === 0) return;
    setUploadingMedia(true);
    try {
      const res = await uploadAPI.uploadMultiple(valid, "businesses/gallery");
      if (res.urls?.length) setEditGallery((prev) => [...prev, ...res.urls]);
    } catch (err: any) {
      setNoticeDialog({
        mode: "notice",
        tone: "danger",
        title: "Upload Failed",
        message: err.message || "Failed to upload gallery photos.",
      });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);

    try {
      const res = await businessAPI.updateMyProfile({
        name: editBizProfile.name.trim(),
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
        media: {
          coverImage: editCoverImage.trim(),
          logo: editLogo.trim(),
          gallery: editGallery.filter(Boolean),
        },
      });

      if (res.success) {
        setProfileSaved(true);
        setBusinessData(res.business);
        resetProfileFormFromBusiness(res.business);
        setIsEditingProfile(false);
        setNoticeDialog({
          mode: "notice",
          tone: "success",
          variant: "success-check",
          title: "Profile Details Saved!",
          message: "Your business profile, contact details, and storefront media have been updated successfully.",
          confirmLabel: "Done",
        });
      }
    } catch (err: any) {
      setNoticeDialog({
        mode: "notice",
        tone: "danger",
        title: "Update Failed",
        message: err.message || "Failed to update profile",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || loading || user?.role === "admin") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", paddingTop: "5rem" }}>
        <p style={{ color: "#64748b", fontSize: "1.1rem" }}>
          {user?.role === "admin" ? "Redirecting to Admin Portal..." : "Loading Business Dashboard & Analytics..."}
        </p>
      </div>
    );
  }

  if (!businessData) {
    return (
      <div style={{ minHeight: "85vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem", textAlign: "center" }}>
        <div style={{ maxWidth: "540px", background: "#ffffff", padding: "2.5rem 2rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: "#fff7ed", color: "#ea580c", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
            <AlertTriangle size={28} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>
            Merchant Account Required
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.92rem", lineHeight: 1.6, marginBottom: "1.75rem" }}>
            This dashboard is exclusively for verified local businesses and service partners. Business listings and merchant login credentials are created and managed by directory administrators.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <a
              href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=Hello%20Admin%2C%20I%20would%20like%20to%20register%20my%20business%20on%20Vishwaas`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ background: "#059669", color: "#fff", padding: "0.75rem 1.4rem", borderRadius: "6px", fontWeight: 700, textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}
            >
              <WhatsAppIcon size={16} /> Request Business Listing via WhatsApp
            </a>
            <Link
              href="/profile"
              style={{ background: "#f1f5f9", color: "#334155", padding: "0.65rem 1.4rem", borderRadius: "6px", fontWeight: 600, textDecoration: "none" }}
            >
              View My User Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const daysRemaining = subscription?.daysRemaining || 0;
  const isExpired = subscription?.isExpired || daysRemaining <= 0;
  const isExpiringSoon = subscription?.isExpiringSoon || (daysRemaining > 0 && daysRemaining <= 15);

  return (
    <div className="merchant-dashboard-page" style={{ background: "#f8fafc", minHeight: "100vh", paddingTop: "1.5rem", paddingBottom: "3.5rem" }}>
      <div className="container merchant-dashboard-container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 1.25rem" }}>
        {/* Welcome & Business Header */}
        <div
          className="merchant-header-card"
          style={{
            background: "#fff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            padding: "1.5rem",
            marginBottom: "1.25rem",
            boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <div className="merchant-header-identity" style={{ display: "flex", alignItems: "center", gap: "1rem", flex: "1 1 280px", minWidth: 0 }}>
            <div
              className="merchant-header-logo"
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "12px",
                overflow: "hidden",
                border: "2px solid #e2e8f0",
                background: "#f1f5f9",
                flexShrink: 0,
              }}
            >
              <img
                src={businessData.media?.logo || "https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=400&q=80"}
                alt={businessData.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {businessData.categoryName}
                </span>
                {businessData.isVerified && (
                  <span style={{ background: "#ecfdf5", color: "#059669", fontSize: "0.68rem", fontWeight: 700, padding: "0.14rem 0.48rem", borderRadius: "999px", whiteSpace: "nowrap" }}>
                    ✓ Verified Merchant
                  </span>
                )}
              </div>
              <h1 className="merchant-header-title" style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0f172a", marginTop: "0.2rem", lineHeight: 1.24, wordBreak: "break-word" }}>
                {businessData.name}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#64748b", fontSize: "0.8rem", marginTop: "0.2rem" }}>
                <MapPin size={13} color="#65a30d" style={{ flexShrink: 0 }} />
                <span>{businessData.location?.address || `${businessData.location?.area}, ${businessData.location?.city || "Shivamogga"}`}</span>
              </div>
            </div>
          </div>

          <div className="merchant-live-link-wrap" style={{ display: "flex", gap: "0.8rem", alignItems: "center" }}>
            <Link
              href={`/business/${businessData.slug}`}
              target="_blank"
              className="merchant-live-link-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                padding: "0.52rem 0.95rem",
                borderRadius: "8px",
                color: "#334155",
                fontWeight: 600,
                fontSize: "0.82rem",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              <ExternalLink size={14} /> View Live Listing
            </Link>
          </div>
        </div>

        {/* ── SUBSCRIPTION STATUS BANNER / ALERT ── */}
        <div
          className="merchant-sub-banner"
          style={{
            background: isExpired ? "#fef2f2" : isExpiringSoon ? "#fffbeb" : "#ecfdf5",
            border: isExpired ? "1px solid #fecaca" : isExpiringSoon ? "1px solid #fde68a" : "1px solid #a7f3d0",
            borderRadius: "12px",
            padding: "1rem 1.35rem",
            marginBottom: "1.35rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.85rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {isExpired ? (
              <AlertTriangle size={22} color="#b91c1c" style={{ flexShrink: 0 }} />
            ) : isExpiringSoon ? (
              <Clock size={22} color="#b45309" style={{ flexShrink: 0 }} />
            ) : (
              <ShieldCheck size={22} color="#059669" style={{ flexShrink: 0 }} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "0.92rem", color: isExpired ? "#991b1b" : isExpiringSoon ? "#92400e" : "#065f46" }}>
                {isExpired
                  ? "Subscription Expired — Rank Deprioritized"
                  : isExpiringSoon
                  ? `Subscription Expiring Soon: ${daysRemaining} Days Left!`
                  : `Active Subscription: Ranking on Top of ${businessData.location?.city || "Shivamogga"} Searches`}
              </div>
              <div style={{ fontSize: "0.78rem", color: isExpired ? "#b91c1c" : isExpiringSoon ? "#b45309" : "#047857", marginTop: "0.15rem" }}>
                Plan: <b>{subscription?.planDuration || "1 Year"}</b> &bull; Registered On:{" "}
                {new Date(subscription?.registeredDate || businessData.createdAt).toLocaleDateString()} &bull; Valid Until:{" "}
                {new Date(subscription?.expiryDate).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* ── CUSTOMER VISITOR ANALYTICS CARDS ── */}
        <div style={{ marginBottom: "1.75rem" }}>
          <div style={{ marginBottom: "0.85rem" }}>
            <h2 className="merchant-analytics-heading" style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.18rem" }}>
              Customer Traffic &amp; Visit Analytics
            </h2>
            <p style={{ color: "#64748b", fontSize: "0.82rem", margin: 0 }}>
              Real-time counts of visitors discovering and contacting your business from Vishwaas.
            </p>
          </div>

          <div className="merchant-analytics-grid">
            {/* Total Visitors from site */}
            <div className="merchant-metric-card" style={{ background: "#fff", borderRadius: "12px", padding: "1.2rem", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                <span className="merchant-metric-label" style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>Total Visitors</span>
                <div className="merchant-metric-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", color: "#0f172a", flexShrink: 0 }}>
                  <Eye size={16} />
                </div>
              </div>
              <div className="merchant-metric-val" style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0f172a", marginTop: "0.35rem" }}>
                {metrics?.totalViews || 0}
              </div>
              <div className="merchant-metric-sub" style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 600, marginTop: "0.18rem" }}>
                Profile impressions on site
              </div>
            </div>

            {/* Direct Phone Calls */}
            <div className="merchant-metric-card" style={{ background: "#fff", borderRadius: "12px", padding: "1.2rem", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                <span className="merchant-metric-label" style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>Direct Phone Calls</span>
                <div className="merchant-metric-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", color: "#059669", flexShrink: 0 }}>
                  <Phone size={16} />
                </div>
              </div>
              <div className="merchant-metric-val" style={{ fontSize: "1.9rem", fontWeight: 800, color: "#059669", marginTop: "0.35rem" }}>
                {metrics?.callClicks || 0}
              </div>
              <div className="merchant-metric-sub" style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.18rem" }}>
                Tapped &quot;Call Now&quot; button
              </div>
            </div>

            {/* WhatsApp Chats */}
            <div className="merchant-metric-card" style={{ background: "#fff", borderRadius: "12px", padding: "1.2rem", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                <span className="merchant-metric-label" style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>WhatsApp Chats</span>
                <div className="merchant-metric-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#f7fee7", display: "flex", alignItems: "center", justifyContent: "center", color: "#65a30d", flexShrink: 0 }}>
                  <WhatsAppIcon size={16} />
                </div>
              </div>
              <div className="merchant-metric-val" style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0f172a", marginTop: "0.35rem" }}>
                {metrics?.whatsappClicks || 0}
              </div>
              <div className="merchant-metric-sub" style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.18rem" }}>
                Direct customer chats
              </div>
            </div>

            {/* Map Directions */}
            <div className="merchant-metric-card" style={{ background: "#fff", borderRadius: "12px", padding: "1.2rem", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem" }}>
                <span className="merchant-metric-label" style={{ fontSize: "0.82rem", color: "#64748b", fontWeight: 600 }}>Directions &amp; Map</span>
                <div className="merchant-metric-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", color: "#ea580c", flexShrink: 0 }}>
                  <MapPin size={16} />
                </div>
              </div>
              <div className="merchant-metric-val" style={{ fontSize: "1.9rem", fontWeight: 800, color: "#0f172a", marginTop: "0.35rem" }}>
                {metrics?.directionsClicks || 0}
              </div>
              <div className="merchant-metric-sub" style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.18rem" }}>
                Navigated to your store
              </div>
            </div>
          </div>
        </div>

        {/* ── BUSINESS PROFILE & CONTACT (REFER-ONLY BY DEFAULT + EDIT BUTTON) ── */}
        <div className="merchant-profile-box" style={{ background: "#fff", borderRadius: "14px", border: "1px solid #e2e8f0", padding: "1.5rem" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "1rem",
                marginBottom: "1.5rem",
                paddingBottom: "1rem",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.3rem" }}>
                  {isEditingProfile ? "Update Business Profile, Contact & Media" : "Business Profile, Contact & Media"}
                </h2>
                <p style={{ fontSize: "0.84rem", color: "#64748b", margin: 0 }}>
                  {isEditingProfile
                    ? "Edit your storefront description, services, working hours, address, map directions, and photos shown to viewers."
                    : "View your live storefront details, contact information, working hours, address, and media."}
                </p>
              </div>

              {!isEditingProfile ? (
                <button
                  type="button"
                  onClick={handleStartEditProfile}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    background: "#044324",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "0.58rem 1.15rem",
                    fontWeight: 700,
                    fontSize: "0.86rem",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    boxShadow: "0 2px 6px rgba(4, 67, 36, 0.2)",
                  }}
                >
                  <Edit size={15} /> Edit
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelEditProfile}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    background: "#f1f5f9",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "0.55rem 1.05rem",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  <X size={15} /> Cancel Edit
                </button>
              )}
            </div>

            {!isEditingProfile ? (
              (() => {
                const viewData = profileDataFromBusiness(businessData, categoriesList);
                const catName =
                  businessData.categoryName ||
                  categoriesList.find((c) => c._id === viewData.category || c.slug === viewData.category)?.name ||
                  "—";
                const viewCover = businessData.media?.coverImage || "";
                const viewLogo = businessData.media?.logo || "";
                const viewGallery: string[] = Array.isArray(businessData.media?.gallery)
                  ? businessData.media.gallery.filter(Boolean)
                  : [];

                const fieldBoxStyle: React.CSSProperties = {
                  background: "#f8faf8",
                  border: "1px solid #e2ece5",
                  borderRadius: "8px",
                  padding: "0.65rem 0.85rem",
                };
                const fieldLabelStyle: React.CSSProperties = {
                  fontSize: "0.73rem",
                  fontWeight: 700,
                  color: "#64748b",
                  marginBottom: "0.22rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                };
                const fieldValueStyle: React.CSSProperties = {
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  color: "#0f172a",
                  lineHeight: 1.5,
                  wordBreak: "break-word",
                };

                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: "880px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Business / Clinic / Shop Name</div>
                        <div style={fieldValueStyle}>{viewData.name || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Service Category</div>
                        <div style={fieldValueStyle}>{catName}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Subcategory</div>
                        <div style={fieldValueStyle}>{viewData.subcategory || "—"}</div>
                      </div>
                    </div>

                    <div style={fieldBoxStyle}>
                      <div style={fieldLabelStyle}>Short Tagline</div>
                      <div style={fieldValueStyle}>{viewData.tagline || "—"}</div>
                    </div>

                    <div style={fieldBoxStyle}>
                      <div style={fieldLabelStyle}>About Business / Full Description</div>
                      <div style={{ ...fieldValueStyle, fontWeight: 500, whiteSpace: "pre-line" }}>
                        {viewData.description || "—"}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Official Phone</div>
                        <div style={fieldValueStyle}>{viewData.phone || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>WhatsApp Number</div>
                        <div style={fieldValueStyle}>{viewData.whatsapp || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Alternate Phone</div>
                        <div style={fieldValueStyle}>{viewData.alternatePhone || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Business Email</div>
                        <div style={fieldValueStyle}>{viewData.email || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Website URL</div>
                        <div style={fieldValueStyle}>{viewData.website || "—"}</div>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>City</div>
                        <div style={fieldValueStyle}>{viewData.city || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Locality / Area</div>
                        <div style={fieldValueStyle}>{viewData.area || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>PIN Code</div>
                        <div style={fieldValueStyle}>{viewData.pincode || "—"}</div>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.75rem" }}>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Full Street Address</div>
                        <div style={fieldValueStyle}>{viewData.address || "—"}</div>
                      </div>
                      <div style={fieldBoxStyle}>
                        <div style={fieldLabelStyle}>Google Maps Directions URL</div>
                        <div style={fieldValueStyle}>
                          {viewData.googleMapUrl ? (
                            <a
                              href={viewData.googleMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#047857", textDecoration: "underline" }}
                            >
                              {viewData.googleMapUrl}
                            </a>
                          ) : (
                            "—"
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
                      {[
                        { title: "Services Offered", items: viewData.services },
                        { title: "Amenities / Facilities", items: viewData.amenities },
                        { title: "Search Tags & Keywords", items: viewData.tags },
                      ].map((group) => (
                        <div key={group.title} style={fieldBoxStyle}>
                          <div style={fieldLabelStyle}>{group.title}</div>
                          {group.items.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }}>
                              {group.items.map((item, idx) => (
                                <span
                                  key={`${item}-${idx}`}
                                  style={{
                                    background: "#ecfdf5",
                                    color: "#044324",
                                    border: "1px solid #a7f3d0",
                                    borderRadius: "999px",
                                    padding: "0.18rem 0.55rem",
                                    fontSize: "0.74rem",
                                    fontWeight: 600,
                                  }}
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div style={{ ...fieldValueStyle, color: "#94a3b8", fontWeight: 500 }}>None added</div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div style={fieldBoxStyle}>
                      <div style={fieldLabelStyle}>Working Hours</div>
                      {viewData.workingHours.length > 0 ? (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.45rem", marginTop: "0.35rem" }}>
                          {viewData.workingHours.map((wh, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                background: "#ffffff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "6px",
                                padding: "0.4rem 0.65rem",
                                fontSize: "0.8rem",
                              }}
                            >
                              <span style={{ fontWeight: 700, color: "#334155" }}>{wh.day}</span>
                              <span style={{ fontWeight: 600, color: wh.isClosed ? "#b91c1c" : "#047857" }}>
                                {wh.isClosed ? "Closed" : `${wh.openTime} - ${wh.closeTime}`}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ ...fieldValueStyle, color: "#94a3b8", fontWeight: 500 }}>—</div>
                      )}
                    </div>

                    <div style={fieldBoxStyle}>
                      <div style={{ ...fieldLabelStyle, marginBottom: "0.6rem" }}>Photos &amp; Storefront Media</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                        {viewCover && (
                          <div>
                            <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>Cover Banner</div>
                            <img
                              src={viewCover}
                              alt="Cover"
                              style={{ width: "100%", maxWidth: "460px", height: "130px", objectFit: "cover", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                            />
                          </div>
                        )}
                        {viewLogo && (
                          <div>
                            <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>Business Logo</div>
                            <img
                              src={viewLogo}
                              alt="Logo"
                              style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                            />
                          </div>
                        )}
                        {viewGallery.length > 0 && (
                          <div>
                            <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                              Gallery ({viewGallery.length})
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: "0.5rem" }}>
                              {viewGallery.map((url, idx) => (
                                <img
                                  key={idx}
                                  src={url}
                                  alt={`Gallery ${idx + 1}`}
                                  style={{ width: "100%", height: "70px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        {!viewCover && !viewLogo && viewGallery.length === 0 && (
                          <div style={{ fontSize: "0.84rem", color: "#94a3b8" }}>No photos uploaded yet.</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: "820px" }}>
                <BusinessProfileFields
                  value={editBizProfile}
                  onChange={setEditBizProfile}
                  onRequestRemove={confirmRemove}
                  categories={categoriesList}
                  cities={cities}
                  readOnlyCategory
                />

                {/* Media & Images Section */}
                <div
                  style={{
                    background: "#f8faf8",
                    border: "1px solid #e2ece5",
                    borderRadius: "10px",
                    padding: "1.1rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "#0f172a", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                      <ImageIcon size={16} color="#044324" /> Photos &amp; Storefront Media
                    </span>
                    {uploadingMedia && (
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#047857" }}>
                        Scaling to &le;1MB &amp; uploading...
                      </span>
                    )}
                  </div>

                  {/* Cover Banner */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>Storefront Cover Banner</label>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.42rem 0.85rem",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#044324",
                        }}
                      >
                        <Upload size={14} /> {editCoverImage ? "Change Banner" : "Browse Banner"}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleMerchantSingleUpload(e, setEditCoverImage, "businesses/covers")}
                        />
                      </label>
                    </div>
                    {editCoverImage && (
                      <div style={{ position: "relative", width: "100%", height: "130px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                        <img src={editCoverImage} alt="Cover" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() =>
                            confirmRemove("Remove Cover Banner?", "Remove storefront cover banner?", () => setEditCoverImage(""))
                          }
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            background: "rgba(0,0,0,0.65)",
                            color: "#fff",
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
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>Business Logo / Icon</label>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.42rem 0.85rem",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#044324",
                        }}
                      >
                        <Upload size={14} /> {editLogo ? "Change Logo" : "Browse Logo"}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleMerchantSingleUpload(e, setEditLogo, "businesses/logos")}
                        />
                      </label>
                    </div>
                    {editLogo && (
                      <div style={{ position: "relative", width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                        <img src={editLogo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() => confirmRemove("Remove Logo?", "Remove business logo?", () => setEditLogo(""))}
                          style={{
                            position: "absolute",
                            top: "2px",
                            right: "2px",
                            background: "rgba(0,0,0,0.65)",
                            color: "#fff",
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
                    )}
                  </div>

                  {/* Gallery Photos */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                        Photo Gallery ({editGallery.length} photo{editGallery.length === 1 ? "" : "s"})
                      </label>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.42rem 0.85rem",
                          background: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#044324",
                        }}
                      >
                        <Upload size={14} /> Browse Photos
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          style={{ display: "none" }}
                          onChange={handleMerchantGalleryUpload}
                        />
                      </label>
                    </div>
                    {editGallery.length > 0 && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: "0.5rem" }}>
                        {editGallery.map((url, idx) => (
                          <div key={idx} style={{ position: "relative", height: "66px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                            <img src={url} alt={`Gallery ${idx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            <button
                              type="button"
                              onClick={() =>
                                confirmRemove("Remove Photo?", "Remove this photo from your gallery?", () =>
                                  setEditGallery(editGallery.filter((_, i) => i !== idx))
                                )
                              }
                              style={{
                                position: "absolute",
                                top: "2px",
                                right: "2px",
                                background: "rgba(0,0,0,0.65)",
                                color: "#fff",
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

                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button
                    type="submit"
                    disabled={savingProfile || uploadingMedia}
                    style={{
                      background: "#044324",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.85rem 1.5rem",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      cursor: savingProfile || uploadingMedia ? "not-allowed" : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.45rem",
                    }}
                  >
                    <Save size={16} />
                    {savingProfile ? "Saving Changes..." : "Save Profile Details"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEditProfile}
                    disabled={savingProfile}
                    style={{
                      background: "#f1f5f9",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      padding: "0.85rem 1.25rem",
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      cursor: savingProfile ? "not-allowed" : "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
      </div>
      <NoticeDialog dialog={noticeDialog} onClose={() => setNoticeDialog(null)} />
    </div>
  );
}
