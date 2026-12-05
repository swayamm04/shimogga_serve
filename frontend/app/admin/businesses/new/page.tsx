"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCity } from "@/context/CityContext";
import { adminAPI, categoryAPI, uploadAPI } from "@/lib/api";
import CustomSelect from "@/components/CustomSelect";
import NoticeDialog, { NoticeDialogState, NoticeTone } from "@/components/NoticeDialog";
import BusinessProfileFields, {
  BusinessProfileData,
  createEmptyBusinessProfileData,
} from "@/components/BusinessProfileFields";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Key,
  Layers,
  MapPin,
  Plus,
  Upload,
  X,
} from "lucide-react";

export default function AddNewBusinessPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { cities } = useCity();

  const [mounted, setMounted] = useState(false);
  const [noticeDialog, setNoticeDialog] = useState<NoticeDialogState | null>(null);

  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [showAddOptionalDetails, setShowAddOptionalDetails] = useState(false);
  const [submittingBiz, setSubmittingBiz] = useState(false);
  const [uploadingMediaCount, setUploadingMediaCount] = useState(0);

  const [newBizProfile, setNewBizProfile] = useState<BusinessProfileData>(() =>
    createEmptyBusinessProfileData()
  );
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [selectedPlanKey, setSelectedPlanKey] = useState<string>("1 year");

  // Media & Images State
  const [newBizCoverImage, setNewBizCoverImage] = useState("");
  const [newBizLogo, setNewBizLogo] = useState("");
  const [newBizGallery, setNewBizGallery] = useState<string[]>([]);

  // Merchant Owner Login Credentials State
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

  const showNotice = (tone: NoticeTone, title: string, message: string) => {
    setNoticeDialog({ mode: "notice", tone, title, message });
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

  useEffect(() => {
    if (user?.role !== "admin") return;
    categoryAPI
      .getAll()
      .then((res) => {
        if (res.success && res.data) {
          const sorted = [...res.data].sort((a: any, b: any) =>
            String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
          );
          setCategoriesList(sorted);
          if (sorted.length > 0) {
            setNewBizProfile((prev) => (prev.category ? prev : { ...prev, category: sorted[0]._id }));
          }
        }
      })
      .catch(() => {});

    adminAPI
      .getSubscriptionPlans()
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setSubscriptionPlans(res.data);
          if (res.data.length > 0) {
            setSelectedPlanKey(res.data[0]._id);
          }
        }
      })
      .catch(() => {});
  }, [user]);

  const resetForm = () => {
    setNewBizProfile(
      createEmptyBusinessProfileData(
        categoriesList[0]?._id || "",
        cities[0]?.name || "Shivamogga"
      )
    );
    setSelectedPlanKey(subscriptionPlans.length > 0 ? subscriptionPlans[0]._id : "1 year");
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
    setCopiedSuccess(false);
  };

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
      const selectedPlanObj = subscriptionPlans.find((p) => p._id === selectedPlanKey);
      const fallbackPlanDuration =
        selectedPlanKey === "1 month" || selectedPlanKey === "6 months" || selectedPlanKey === "1 year"
          ? selectedPlanKey
          : "1 year";
      const fallbackAmount =
        fallbackPlanDuration === "1 month" ? 999 : fallbackPlanDuration === "6 months" ? 4999 : 8999;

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
        facebook: newBizProfile.facebook.trim(),
        instagram: newBizProfile.instagram.trim(),
        youtube: newBizProfile.youtube.trim(),
        tagline: newBizProfile.tagline.trim(),
        description: newBizProfile.description.trim(),
        services: newBizProfile.services,
        amenities: newBizProfile.amenities,
        tags: newBizProfile.tags,
        workingHours: newBizProfile.workingHours.filter((h) => h.day.trim()),
        planId: selectedPlanObj ? selectedPlanObj._id : undefined,
        planDuration: selectedPlanObj ? selectedPlanObj.durationLabel : fallbackPlanDuration,
        amount: selectedPlanObj ? Number(selectedPlanObj.price) : fallbackAmount,
        isFeatured: true,
        isVerified: true,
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
        router.push("/admin?tab=businesses");
      }
    } catch (err: any) {
      showNotice("danger", "Create Business Failed", err.message || "Failed to create listing.");
    } finally {
      setSubmittingBiz(false);
    }
  };

  if (!mounted || authLoading || !user || user.role !== "admin") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f4f7f5", color: "#044324", fontWeight: 700 }}>
        Loading Admin Workspace...
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f7f5", paddingBottom: "3.5rem" }}>
      {/* Top Bar */}
      <header
        style={{
          background: "#022c17",
          color: "#ffffff",
          padding: "0.95rem 1.5rem",
          borderBottom: "1px solid rgba(132, 204, 22, 0.25)",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            <Link
              href="/admin?tab=businesses"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "6px",
                background: "rgba(255, 255, 255, 0.1)",
                color: "#d1fae5",
                textDecoration: "none",
                fontSize: "0.8rem",
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={15} /> Back to Directory
            </Link>
            <div>
              <div style={{ fontSize: "0.98rem", fontWeight: 800, color: "#ffffff" }}>
                Add New Business Listing
              </div>
              <div style={{ fontSize: "0.72rem", color: "#a7f3d0" }}>
                Publish directly to the verified Karnataka multi-city directory
              </div>
            </div>
          </div>

          {uploadingMediaCount > 0 && (
            <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "#fef3c7" }}>
              Uploading media ({uploadingMediaCount})...
            </span>
          )}
        </div>
      </header>

      {/* Main Content Container (Full-Screen Workspace) */}
      <main style={{ width: "100%", padding: "1.5rem clamp(1rem, 2.5vw, 2.5rem) 0" }}>
        <div
          style={{
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #d1e3d8",
            boxShadow: "0 6px 24px rgba(4, 67, 36, 0.06)",
            padding: "clamp(1.25rem, 2.5vw, 2rem)",
            width: "100%",
          }}
        >
          {createdCredentials ? (
            <div style={{ textAlign: "center", padding: "1.25rem 0" }}>
              <div
                style={{
                  width: "58px",
                  height: "58px",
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
                <CheckCircle2 size={34} />
              </div>
              <h1 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.35rem" }}>
                Business &amp; {createdCredentials.role === "admin" ? "Admin" : "Merchant"} Account Created!
              </h1>
              <p style={{ color: "#475569", fontSize: "0.88rem", maxWidth: "500px", margin: "0 auto 1.5rem", lineHeight: 1.55 }}>
                <strong>{createdCredentials.businessName}</strong> is published. Share these credentials with the user so they can sign in as{" "}
                {createdCredentials.role === "admin" ? "an Admin" : "a Merchant"}.
              </p>

              <div
                style={{
                  background: "#f8fafc",
                  border: "1.5px dashed #cbd5e1",
                  borderRadius: "10px",
                  padding: "1.35rem 1.5rem",
                  textAlign: "left",
                  maxWidth: "560px",
                  margin: "0 auto 1.65rem",
                }}
              >
                <div style={{ marginBottom: "0.8rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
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

                <div style={{ marginBottom: "0.8rem" }}>
                  <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Login Email
                  </span>
                  <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#044324" }}>
                    {createdCredentials.email}
                  </div>
                </div>

                <div style={{ marginBottom: "0.8rem" }}>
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

              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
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
                  onClick={resetForm}
                  style={{
                    background: "#f1f6f2",
                    color: "#044324",
                    border: "1px solid #c3d7cb",
                    padding: "0.65rem 1.25rem",
                    borderRadius: "6px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.85rem",
                  }}
                >
                  <Plus size={15} /> Add Another Business
                </button>

                <Link
                  href="/admin?tab=businesses"
                  style={{
                    background: "#044324",
                    color: "#ffffff",
                    textDecoration: "none",
                    padding: "0.65rem 1.4rem",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  Done &amp; Return to Businesses
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAdminCreateBusiness} style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
              {/* ── Top Row: Merchant Credentials & Essential Business Details Side by Side ── */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
                  gap: "1.25rem",
                  alignItems: "stretch",
                }}
              >
              {/* ── Section 1: Merchant Owner Credentials ── */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "1.15rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <Key size={15} color="#ea580c" /> Merchant Login Credentials *
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    These credentials allow the merchant to sign in to /dashboard
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.85rem" }}>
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

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.85rem" }}>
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
                  padding: "1.15rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <Building2 size={15} color="#044324" /> Essential Business Details *
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    Compulsory listing &amp; subscription setup. All remaining details are optional and editable by the business owner after login.
                  </span>
                </div>

                {/* Business Name & Official Phone */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.85rem" }}>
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
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: subs.length > 0 ? "repeat(auto-fit, minmax(230px, 1fr))" : "1fr",
                        gap: "0.85rem",
                      }}
                    >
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
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.85rem" }}>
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

                {/* Subscription Plan */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Subscription Plan *
                  </label>
                  <CustomSelect
                    value={selectedPlanKey}
                    onChange={(v) => setSelectedPlanKey(v)}
                    options={
                      subscriptionPlans.length > 0
                        ? subscriptionPlans.map((plan) => {
                            const unitTitle =
                              plan.durationUnit === "year"
                                ? plan.durationValue === 1
                                  ? "Year"
                                  : "Years"
                                : plan.durationValue === 1
                                  ? "Month"
                                  : "Months";
                            return {
                              value: plan._id,
                              label: `${plan.durationValue} ${unitTitle} — ₹${Number(plan.price).toLocaleString()}`,
                            };
                          })
                        : [
                            { value: "1 year", label: "1 Year — ₹8,999" },
                            { value: "6 months", label: "6 Months — ₹4,999" },
                            { value: "1 month", label: "1 Month — ₹999" },
                          ]
                    }
                  />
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
                  padding: "0.75rem 1rem",
                  background: "#ffffff",
                  border: "1px dashed #94a3b8",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "0.82rem",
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
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
                    gap: "1.25rem",
                    alignItems: "start",
                  }}
                >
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
                      padding: "1.1rem",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.95rem",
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
                        <div style={{ marginTop: "0.4rem", position: "relative", width: "100%", height: "145px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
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
                          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Displayed on listing badges &amp; directory search cards</span>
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
                            gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))",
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
                                height: "68px",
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
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.75rem", paddingTop: "1rem", borderTop: "1px solid #e2e8f0" }}>
                <Link
                  href="/admin?tab=businesses"
                  style={{
                    padding: "0.62rem 1.2rem",
                    background: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    color: "#0f172a",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={submittingBiz}
                  style={{
                    padding: "0.62rem 1.4rem",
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
      </main>

      <NoticeDialog dialog={noticeDialog} onClose={() => setNoticeDialog(null)} />
    </div>
  );
}
