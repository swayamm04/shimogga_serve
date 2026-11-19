"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { adminAPI, categoryAPI, authAPI } from "@/lib/api";
import { CITIES_DATA } from "@/data/cities";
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
} from "lucide-react";

type NavTab =
  | "dashboard"
  | "enquiries"
  | "vendors"
  | "businesses"
  | "categories"
  | "employees"
  | "users"
  | "activity-logs"
  | "settings";

const renderCategoryIcon = (iconName?: string, size = 14, color = "currentColor") => {
  switch ((iconName || "").toLowerCase()) {
    case "zap":
      return <Zap size={size} color={color} />;
    case "utensils":
      return <Utensils size={size} color={color} />;
    case "stethoscope":
      return <Stethoscope size={size} color={color} />;
    case "wrench":
      return <Wrench size={size} color={color} />;
    case "car":
      return <Car size={size} color={color} />;
    case "hotel":
      return <Hotel size={size} color={color} />;
    case "building2":
      return <Building2 size={size} color={color} />;
    case "shoppingbag":
      return <ShoppingBag size={size} color={color} />;
    case "shieldcheck":
      return <ShieldCheck size={size} color={color} />;
    case "briefcase":
      return <Briefcase size={size} color={color} />;
    case "graduationcap":
      return <GraduationCap size={size} color={color} />;
    case "truck":
      return <Truck size={size} color={color} />;
    case "scissors":
      return <Scissors size={size} color={color} />;
    case "sparkles":
      return <Sparkles size={size} color={color} />;
    default:
      return <Layers size={size} color={color} />;
  }
};

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout, switchRoleDemo } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "-";
      return d.toISOString().slice(0, 10);
    } catch {
      return "-";
    }
  };

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");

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
  const [bizFilter, setBizFilter] = useState("all");

  // Enquiries / Leads tab
  const [leadsList, setLeadsList] = useState<any[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  // Users & Staff tab
  const [usersList, setUsersList] = useState<any[]>([]);

  // Activity Logs tab
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Category list & category modal creation
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("Zap");
  const [newCatImage, setNewCatImage] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  // Edit Category Modal State
  const [editCatModal, setEditCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<any | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatDesc, setEditCatDesc] = useState("");
  const [editCatIcon, setEditCatIcon] = useState("Zap");
  const [editCatImage, setEditCatImage] = useState("");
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
  const [submittingBiz, setSubmittingBiz] = useState(false);
  const [newBizName, setNewBizName] = useState("");
  const [newBizCat, setNewBizCat] = useState("");
  const [newBizCity, setNewBizCity] = useState("Shivamogga");
  const [newBizArea, setNewBizArea] = useState("Gandhi Bazaar");
  const [newBizAddress, setNewBizAddress] = useState("");
  const [newBizPhone, setNewBizPhone] = useState("");
  const [newBizWhatsapp, setNewBizWhatsapp] = useState("");
  const [newBizEmail, setNewBizEmail] = useState("");
  const [newBizTagline, setNewBizTagline] = useState("");
  const [newBizDesc, setNewBizDesc] = useState("");
  const [newBizPlan, setNewBizPlan] = useState<"1 year" | "6 months" | "1 month">("1 year");
  const [newBizFeatured, setNewBizFeatured] = useState(true);
  const [newBizVerified, setNewBizVerified] = useState(true);

  // Direct Creation Media & Images State
  const [newBizCoverImage, setNewBizCoverImage] = useState("");
  const [newBizLogo, setNewBizLogo] = useState("");
  const [newBizGallery, setNewBizGallery] = useState<string[]>([]);
  const [newBizGalleryInput, setNewBizGalleryInput] = useState("");

  // Manage existing business media modal state
  const [mediaModalBiz, setMediaModalBiz] = useState<any | null>(null);
  const [editBizCover, setEditBizCover] = useState("");
  const [editBizLogo, setEditBizLogo] = useState("");
  const [editBizGallery, setEditBizGallery] = useState<string[]>([]);
  const [editBizGalleryInput, setEditBizGalleryInput] = useState("");
  const [savingMedia, setSavingMedia] = useState(false);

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
  } | null>(null);

  // Manage existing business credentials modal state
  const [credentialsModalBiz, setCredentialsModalBiz] = useState<any | null>(null);
  const [editOwnerName, setEditOwnerName] = useState("");
  const [editOwnerEmail, setEditOwnerEmail] = useState("");
  const [editOwnerPassword, setEditOwnerPassword] = useState("");
  const [editShowPassword, setEditShowPassword] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [editCredsCopied, setEditCredsCopied] = useState(false);

  const generateRandomPassword = () => {
    const specials = ["@", "!", "#", "$", "%"];
    const special = specials[Math.floor(Math.random() * specials.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    const words = ["Shimoga", "Karnataka", "Service", "Direct", "Sahyadri", "Verified"];
    const word = words[Math.floor(Math.random() * words.length)];
    return `${word}${special}${num}`;
  };

  const handleSingleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    callback: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Image file size should be less than 8MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        callback(event.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleMultipleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    callback: (newUrls: string[]) => void
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const promises: Promise<string>[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 8 * 1024 * 1024) {
        alert(`File "${file.name}" exceeds 8MB and was skipped`);
        continue;
      }
      promises.push(
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (typeof event.target?.result === "string") {
              resolve(event.target.result);
            }
          };
          reader.readAsDataURL(file);
        })
      );
    }
    Promise.all(promises).then((urls) => {
      callback(urls);
    });
    e.target.value = "";
  };

  const resetAddBizForm = () => {
    setNewBizName("");
    setNewBizPhone("");
    setNewBizWhatsapp("");
    setNewBizAddress("");
    setNewBizEmail("");
    setNewBizTagline("");
    setNewBizDesc("");
    setNewBizCoverImage("");
    setNewBizLogo("");
    setNewBizGallery([]);
    setNewBizGalleryInput("");
    setNewOwnerName("");
    setNewOwnerEmail("");
    setNewOwnerPassword("");
    setNewOwnerPhone("");
    setShowPassword(false);
    setCreatedCredentials(null);
  };

  // Load Dashboard Data
  const loadAdminDashboard = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDashboard();
      if (res.success) {
        setStats(res.stats);
        setRecentlyAdded(res.recentlyAdded || []);
        setExpiringSoonList(res.expiringSoonList || []);
        setOutOfSubscriptionList(res.outOfSubscriptionList || []);
      }
    } catch (err: any) {
      console.error("Admin dashboard load error:", err);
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
      });
      if (res.success && res.data) {
        setAllBusinesses(res.data);
      }
    } catch (err) {
      console.error("Error loading businesses:", err);
    }
  };

  // Load Users List
  const loadUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      if (res.success && res.data) {
        setUsersList(res.data);
      }
    } catch (err) {
      console.error("Error loading users:", err);
    }
  };

  // Load Enquiries / Leads
  const loadLeads = async () => {
    setLeadsLoading(true);
    try {
      const res = await adminAPI.getLeads();
      if (res.success && res.data) {
        setLeadsList(res.data);
      }
    } catch (err) {
      console.error("Error loading leads:", err);
    } finally {
      setLeadsLoading(false);
    }
  };

  // Load Activity Logs
  const loadActivityLogs = async () => {
    try {
      const res = await adminAPI.getActivityLogs();
      if (res.success && res.data) {
        setActivityLogs(res.data);
      }
    } catch (err) {
      console.error("Error loading activity logs:", err);
    }
  };

  // Load Categories
  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      if (res.success && res.data) {
        setCategoriesList(res.data);
        if (res.data.length > 0 && !newBizCat) {
          setNewBizCat(res.data[0]._id);
        }
      }
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  // Initial Load on Auth
  useEffect(() => {
    if (user?.role === "admin") {
      loadAdminDashboard();
      loadAllBusinesses();
      loadUsers();
      loadLeads();
      loadActivityLogs();
      loadCategories();
    }
  }, [user]);

  // Reload businesses on filter change
  useEffect(() => {
    if ((activeTab === "businesses" || activeTab === "vendors") && user?.role === "admin") {
      loadAllBusinesses();
    }
  }, [activeTab, bizSearch, bizCityFilter, bizFilter, bizCategoryFilter]);

  // Handlers
  const handleUpdateStatus = async (bizId: string, newStatus: string) => {
    try {
      await adminAPI.updateBusiness(bizId, { status: newStatus });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to update business status");
    }
  };

  const handleToggleVerified = async (bizId: string, current: boolean) => {
    try {
      await adminAPI.updateBusiness(bizId, { isVerified: !current });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to toggle verification");
    }
  };

  const handleToggleFeatured = async (bizId: string, current: boolean) => {
    try {
      await adminAPI.updateBusiness(bizId, { isFeatured: !current });
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to toggle top partner status");
    }
  };

  const handleRenewOneYear = async (bizId: string) => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);

    try {
      await adminAPI.updateBusiness(bizId, {
        subscription: {
          planDuration: "1 year",
          status: "active",
          expiryDate: nextYear,
          amount: 8999,
        },
        isFeatured: true,
      });
      alert("Listing subscription renewed for 1 Year!");
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to renew subscription");
    }
  };

  const handleDeleteBusiness = async (bizId: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}" from the directory?`))
      return;
    try {
      await adminAPI.deleteBusiness(bizId);
      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to delete listing");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      alert("Please enter a category name");
      return;
    }
    setCreatingCat(true);
    try {
      await adminAPI.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        icon: newCatIcon || "Zap",
        image: newCatImage.trim() || undefined,
      });
      alert(`Category "${newCatName.trim()}" created successfully!`);
      setNewCatName("");
      setNewCatDesc("");
      setNewCatImage("");
      setShowAddCatModal(false);
      await loadCategories();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to create category");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleOpenEditCategory = (cat: any) => {
    setEditingCat(cat);
    setEditCatName(cat.name || "");
    setEditCatDesc(cat.description || "");
    setEditCatIcon(cat.icon || "Zap");
    setEditCatImage(cat.image || "");
    setEditCatModal(true);
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    if (!editCatName.trim()) {
      alert("Please enter a category name");
      return;
    }
    setSavingCat(true);
    try {
      await adminAPI.updateCategory(editingCat._id, {
        name: editCatName.trim(),
        description: editCatDesc.trim(),
        icon: editCatIcon || "Zap",
        image: editCatImage.trim(),
      });
      alert(`Category "${editCatName.trim()}" updated successfully!`);
      setEditCatModal(false);
      setEditingCat(null);
      await loadCategories();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to update category");
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete category "${name}"?`)) {
      return;
    }
    try {
      await adminAPI.deleteCategory(id);
      alert(`Category "${name}" deleted.`);
      await loadCategories();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to delete category");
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

  const handleAdminCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) {
      alert("Business Name is required.");
      return;
    }
    if (!newBizPhone.trim()) {
      alert("Business contact phone number is required.");
      return;
    }
    if (!newOwnerEmail.trim()) {
      alert("Merchant owner login email is required.");
      return;
    }
    if (!newOwnerPassword.trim() || newOwnerPassword.trim().length < 6) {
      alert("Merchant owner password credential must be at least 6 characters.");
      return;
    }

    setSubmittingBiz(true);
    try {
      const selectedCatObj = categoriesList.find(
        (c) => c._id === newBizCat || c.slug === newBizCat
      );
      const res = await adminAPI.createBusiness({
        name: newBizName.trim(),
        category: newBizCat,
        categoryName: selectedCatObj ? selectedCatObj.name : "Local Business",
        city: newBizCity,
        area: newBizArea,
        address: newBizAddress.trim() || `${newBizArea}, ${newBizCity}`,
        phone: newBizPhone.trim(),
        whatsapp: newBizWhatsapp.trim() || newBizPhone.trim(),
        email: newBizEmail.trim() || newOwnerEmail.trim(),
        tagline: newBizTagline.trim(),
        description: newBizDesc.trim(),
        planDuration: newBizPlan,
        isFeatured: newBizFeatured,
        isVerified: newBizVerified,
        // Images & Media
        coverImage: newBizCoverImage.trim() || undefined,
        logo: newBizLogo.trim() || undefined,
        gallery: newBizGallery.filter(Boolean),
        // Merchant Owner Credentials
        ownerName: newOwnerName.trim() || newBizName.trim(),
        ownerEmail: newOwnerEmail.trim(),
        ownerPassword: newOwnerPassword.trim(),
        ownerPhone: newOwnerPhone.trim() || newBizPhone.trim(),
      });

      if (res.success && res.ownerCredentials) {
        setCreatedCredentials({
          businessName: res.data?.name || newBizName,
          ownerName: res.ownerCredentials.name,
          email: res.ownerCredentials.email,
          temporaryPassword: res.ownerCredentials.temporaryPassword,
        });
      } else {
        alert(`Business "${newBizName}" added and published successfully!`);
        setShowAddModal(false);
        resetAddBizForm();
      }

      await loadAdminDashboard();
      await loadAllBusinesses();
    } catch (err: any) {
      alert(err.message || "Failed to create listing.");
    } finally {
      setSubmittingBiz(false);
    }
  };

  const openCredentialsModal = (biz: any) => {
    setCredentialsModalBiz(biz);
    setEditOwnerName(biz.owner?.name || biz.name);
    setEditOwnerEmail(biz.owner?.email || biz.contact?.email || "");
    setEditOwnerPassword("");
    setEditShowPassword(false);
    setEditCredsCopied(false);
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentialsModalBiz) return;
    if (!editOwnerEmail.trim()) {
      alert("Owner email is required.");
      return;
    }
    setSavingCredentials(true);
    try {
      const res = await adminAPI.updateCredentials(credentialsModalBiz._id, {
        ownerName: editOwnerName.trim(),
        ownerEmail: editOwnerEmail.trim(),
        newPassword: editOwnerPassword.trim() || undefined,
      });

      if (res.success) {
        alert("Merchant credentials updated successfully!");
        setCredentialsModalBiz(null);
        await loadAllBusinesses();
      }
    } catch (err: any) {
      alert(err.message || "Failed to update credentials.");
    } finally {
      setSavingCredentials(false);
    }
  };

  const openMediaModal = (biz: any) => {
    setMediaModalBiz(biz);
    setEditBizCover(biz.media?.coverImage || "");
    setEditBizLogo(biz.media?.logo || "");
    setEditBizGallery(Array.isArray(biz.media?.gallery) ? [...biz.media.gallery] : []);
    setEditBizGalleryInput("");
  };

  const handleUpdateBusinessMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaModalBiz) return;
    setSavingMedia(true);
    try {
      const res = await adminAPI.updateBusiness(mediaModalBiz._id, {
        coverImage: editBizCover.trim(),
        logo: editBizLogo.trim(),
        gallery: editBizGallery.filter(Boolean),
      });
      if (res.success) {
        alert("Business media updated successfully!");
        setMediaModalBiz(null);
        await loadAllBusinesses();
        await loadAdminDashboard();
      }
    } catch (err: any) {
      alert(err.message || "Failed to update business media");
    } finally {
      setSavingMedia(false);
    }
  };

  // Guard against SSR / Client Hydration Mismatches
  if (!mounted || authLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0c1523",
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
              background: "linear-gradient(135deg, #ea580c 0%, #0284c7 100%)",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: "1.25rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
              boxShadow: "0 4px 14px rgba(234, 88, 12, 0.35)",
            }}
          >
            S
          </div>
          <div style={{ color: "#ffffff", fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.3rem" }}>
            Shivamogga Services
          </div>
          <div style={{ color: "#64748b", fontSize: "0.8rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Loading Directory Admin Portal...
          </div>
        </div>
      </div>
    );
  }

  // If not authenticated as admin, show direct Super Admin Demo access screen
  if (!user || user.role !== "admin") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0c1523",
          color: "#ffffff",
          padding: "2rem",
        }}
      >
        <div
          style={{
            background: "#132238",
            padding: "2.5rem",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            maxWidth: "460px",
            width: "100%",
            textAlign: "center",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          }}
        >
          {/* Logo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.6rem",
              marginBottom: "1.25rem",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "linear-gradient(135deg, #ea580c 0%, #0284c7 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 900,
                fontSize: "1.1rem",
              }}
            >
              S
            </div>
            <div style={{ textAlign: "left", lineHeight: 1.15 }}>
              <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#ffffff" }}>
                Shivamogga <span style={{ color: "#ea580c" }}>Services</span>
              </div>
              <div
                style={{
                  fontSize: "0.62rem",
                  letterSpacing: "0.08em",
                  color: "#94a3b8",
                  textTransform: "uppercase",
                }}
              >
                Directory Admin Portal
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            Super Admin Access Required
          </h2>
          <p
            style={{
              color: "#94a3b8",
              fontSize: "0.88rem",
              lineHeight: 1.5,
              marginBottom: "1.75rem",
            }}
          >
            Access the master directory system dashboard to manage verified merchants, businesses,
            staff, customer inquiries, and multi-city operations.
          </p>

          <button
            onClick={() => switchRoleDemo("admin")}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              background: "#0284c7",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              fontWeight: 700,
              fontSize: "0.92rem",
              cursor: "pointer",
              marginBottom: "0.75rem",
              transition: "background 0.2s ease",
            }}
          >
            Enter as Super Admin (Master Access)
          </button>

          <Link
            href="/"
            style={{
              display: "inline-block",
              color: "#94a3b8",
              fontSize: "0.82rem",
              textDecoration: "none",
              marginTop: "0.5rem",
            }}
          >
            &larr; Return to Directory Home
          </Link>
        </div>
      </div>
    );
  }

  // Derive counts from live state
  const pendingInquiriesCount = stats?.totalLeads || leadsList.length || 0;
  const activeAdminsCount =
    usersList.filter((u) => u.role === "admin").length || 1;
  const registeredUsersCount = usersList.length || 0;
  const activeBusinessesCount =
    stats?.activeBusinesses ||
    allBusinesses.filter((b) => b.subscription?.status === "active").length ||
    0;
  const verifiedMerchantsCount =
    allBusinesses.filter((b) => b.isVerified).length || 0;
  const totalBusinessesCount =
    stats?.totalBusinesses || allBusinesses.length || 0;

  // Breadcrumb generation based on active tab
  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "GENERAL OVERVIEW";
      case "businesses":
        return "MANAGE ALL BUSINESS LISTINGS";
      case "enquiries":
        return "CUSTOMER INQUIRIES & LEADS";
      case "vendors":
        return "VENDORS & MERCHANTS";
      case "categories":
        return "SERVICE CATEGORIES";
      case "employees":
        return "STAFF & OPERATORS";
      case "users":
        return "REGISTERED USERS";
      case "activity-logs":
        return "SYSTEM AUDIT TRAIL";
      case "settings":
        return "PLATFORM & DIRECTORY SETTINGS";
      default:
        return "GENERAL OVERVIEW";
    }
  };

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
      {/* ═══════════════════════════════════════════════════════
          LEFT SIDEBAR (Fixed, Steady & Immovable)
         ═══════════════════════════════════════════════════════ */}
      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: "250px",
          height: "100vh",
          background: "#0c1523",
          color: "#94a3b8",
          display: "flex",
          flexDirection: "column",
          borderRight: "1px solid rgba(255, 255, 255, 0.06)",
          zIndex: 50,
          overflow: "hidden",
        }}
      >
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
              background: "linear-gradient(135deg, #ea580c 0%, #0284c7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: 900,
              fontSize: "1.1rem",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.3)",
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
              }}
            >
              Shivamogga <span style={{ color: "#ea580c" }}>Services</span>
            </div>
            <div
              style={{
                fontSize: "0.62rem",
                letterSpacing: "0.06em",
                color: "#64748b",
                textTransform: "uppercase",
                fontWeight: 600,
                marginTop: "0.15rem",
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
          {/* 1. DASHBOARD */}
          <button
            onClick={() => setActiveTab("dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0.75rem 1.4rem",
              background:
                activeTab === "dashboard"
                  ? "rgba(56, 189, 248, 0.08)"
                  : "transparent",
              color: activeTab === "dashboard" ? "#ffffff" : "#94a3b8",
              border: "none",
              borderLeft:
                activeTab === "dashboard"
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
              fontSize: "0.78rem",
              fontWeight: activeTab === "dashboard" ? 700 : 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "all 0.15s ease",
            }}
          >
            <LayoutDashboard
              size={17}
              color={activeTab === "dashboard" ? "#38bdf8" : "#64748b"}
            />
            <span>DASHBOARD</span>
          </button>

          {/* 2. MANAGE BUSINESSES */}
          <button
            onClick={() => setActiveTab("businesses")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0.75rem 1.4rem",
              background:
                activeTab === "businesses"
                  ? "rgba(56, 189, 248, 0.08)"
                  : "transparent",
              color: activeTab === "businesses" ? "#ffffff" : "#94a3b8",
              border: "none",
              borderLeft:
                activeTab === "businesses"
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
              fontSize: "0.78rem",
              fontWeight: activeTab === "businesses" ? 700 : 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "all 0.15s ease",
            }}
          >
            <Building2
              size={17}
              color={activeTab === "businesses" ? "#38bdf8" : "#64748b"}
            />
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
              <span>MANAGE BUSINESSES</span>
              <span
                style={{
                  fontSize: "0.65rem",
                  padding: "0.1rem 0.4rem",
                  borderRadius: "10px",
                  background: activeTab === "businesses" ? "#0284c7" : "rgba(255,255,255,0.08)",
                  color: "#ffffff",
                  fontWeight: 700,
                }}
              >
                {allBusinesses.length}
              </span>
            </span>
          </button>

          {/* 3. CATEGORIES */}
          <button
            onClick={() => setActiveTab("categories")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0.75rem 1.4rem",
              background:
                activeTab === "categories"
                  ? "rgba(56, 189, 248, 0.08)"
                  : "transparent",
              color: activeTab === "categories" ? "#ffffff" : "#94a3b8",
              border: "none",
              borderLeft:
                activeTab === "categories"
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
              fontSize: "0.78rem",
              fontWeight: activeTab === "categories" ? 700 : 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "all 0.15s ease",
            }}
          >
            <Layers
              size={17}
              color={activeTab === "categories" ? "#38bdf8" : "#64748b"}
            />
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
              <span>CATEGORIES</span>
              <span
                style={{
                  fontSize: "0.65rem",
                  padding: "0.1rem 0.4rem",
                  borderRadius: "10px",
                  background: activeTab === "categories" ? "#0284c7" : "rgba(255,255,255,0.08)",
                  color: "#ffffff",
                  fontWeight: 700,
                }}
              >
                {categoriesList.length}
              </span>
            </span>
          </button>

          {/* 4. ACTIVITY LOGS */}
          <button
            onClick={() => setActiveTab("activity-logs")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0.75rem 1.4rem",
              background:
                activeTab === "activity-logs"
                  ? "rgba(56, 189, 248, 0.08)"
                  : "transparent",
              color: activeTab === "activity-logs" ? "#ffffff" : "#94a3b8",
              border: "none",
              borderLeft:
                activeTab === "activity-logs"
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
              fontSize: "0.78rem",
              fontWeight: activeTab === "activity-logs" ? 700 : 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "all 0.15s ease",
            }}
          >
            <FileText
              size={17}
              color={activeTab === "activity-logs" ? "#38bdf8" : "#64748b"}
            />
            <span>ACTIVITY LOGS</span>
          </button>

          {/* 5. SETTINGS */}
          <button
            onClick={() => setActiveTab("settings")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              padding: "0.75rem 1.4rem",
              background:
                activeTab === "settings"
                  ? "rgba(56, 189, 248, 0.08)"
                  : "transparent",
              color: activeTab === "settings" ? "#ffffff" : "#94a3b8",
              border: "none",
              borderLeft:
                activeTab === "settings"
                  ? "3px solid #38bdf8"
                  : "3px solid transparent",
              fontSize: "0.78rem",
              fontWeight: activeTab === "settings" ? 700 : 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "all 0.15s ease",
            }}
          >
            <Settings
              size={17}
              color={activeTab === "settings" ? "#38bdf8" : "#64748b"}
            />
            <span>SETTINGS</span>
          </button>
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

      {/* ═══════════════════════════════════════════════════════
          RIGHT MAIN WRAPPER (Scrollable with Fixed Sidebar)
         ═══════════════════════════════════════════════════════ */}
      <div
        style={{
          marginLeft: "250px",
          width: "calc(100% - 250px)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Top Header System Bar (Sticky) */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 40,
            height: "60px",
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 2.25rem",
            flexShrink: 0,
            boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
          }}
        >
          {/* Breadcrumbs */}
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span style={{ color: "#94a3b8" }}>SYSTEM</span>
            <span style={{ color: "#cbd5e1" }}>/</span>
            <span style={{ color: "#0f172a" }}>DASHBOARD</span>
            <span style={{ color: "#cbd5e1" }}>/</span>
            <span style={{ color: "#64748b" }}>{getBreadcrumbTitle()}</span>
          </div>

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
                  color: "#0284c7",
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
                background: "#0284c7",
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
            background: "#f1f5f9",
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

          {/* ═══════════════════════════════════════════════════════
              ROW OF 6 STAT CARDS (Real Project Content & Metrics)
             ═══════════════════════════════════════════════════════ */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}
          >
            {/* 1. PENDING INQUIRIES */}
            <div
              onClick={() => setActiveTab("enquiries")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
                transition: "transform 0.15s ease",
              }}
              title="View customer leads & inquiries"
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
                  {pendingInquiriesCount}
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
                  PENDING INQUIRIES
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MessageSquare size={16} />
              </div>
            </div>

            {/* 2. ACTIVE ADMINS */}
            <div
              onClick={() => setActiveTab("employees")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
              }}
              title="View system administrators"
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
                  {activeAdminsCount}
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
                  ACTIVE ADMINS
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Shield size={16} />
              </div>
            </div>

            {/* 3. REGISTERED USERS */}
            <div
              onClick={() => setActiveTab("users")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
              }}
              title="View all registered users"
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
                  {registeredUsersCount}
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
                  REGISTERED USERS
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Users size={16} />
              </div>
            </div>

            {/* 4. ACTIVE BUSINESSES */}
            <div
              onClick={() => setActiveTab("businesses")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
              }}
              title="View active directory listings"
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
                  {activeBusinessesCount}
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
                  ACTIVE BUSINESSES
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Building2 size={16} />
              </div>
            </div>

            {/* 5. VERIFIED MERCHANTS */}
            <div
              onClick={() => setActiveTab("businesses")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
              }}
              title="View verified local businesses"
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
                  {verifiedMerchantsCount}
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
                  VERIFIED MERCHANTS
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check size={16} />
              </div>
            </div>

            {/* 6. TOTAL BUSINESSES */}
            <div
              onClick={() => setActiveTab("businesses")}
              style={{
                background: "#ffffff",
                borderRadius: "4px",
                border: "1px solid #e2e8f0",
                padding: "1.1rem 1.15rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                cursor: "pointer",
              }}
              title="View total listings"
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
                  {totalBusinessesCount}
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
                  TOTAL BUSINESSES
                </div>
              </div>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "4px",
                  background: "#eef2f6",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Store size={16} />
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════
              TAB CONTENT VIEWS
             ═══════════════════════════════════════════════════════ */}

          {/* ── TAB 1: DASHBOARD ── */}
          {activeTab === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
              {/* Action Toolbar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "#ffffff",
                  padding: "0.85rem 1.25rem",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#0f172a" }}>
                    Quick Management Actions
                  </span>
                </div>

                <div style={{ display: "flex", gap: "0.6rem" }}>
                  <button
                    onClick={loadAdminDashboard}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.5rem 0.9rem",
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      color: "#334155",
                      cursor: "pointer",
                    }}
                  >
                    <RefreshCw size={13} /> Refresh
                  </button>
                  <button
                    onClick={() => setShowAddModal(true)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.5rem 1rem",
                      background: "#0284c7",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Plus size={15} /> Add New Business
                  </button>
                </div>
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
                      color: "#0284c7",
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
                      {recentlyAdded.slice(0, 7).map((biz) => (
                        <tr
                          key={biz._id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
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
                                <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                  {biz.owner?.name || "Merchant Owner"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            {biz.location?.area || biz.location?.city || "Shivamogga"}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            {biz.categoryName || "General"}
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
                                background:
                                  biz.subscription?.status === "active"
                                    ? "#dcfce7"
                                    : "#fee2e2",
                                color:
                                  biz.subscription?.status === "active"
                                    ? "#15803d"
                                    : "#b91c1c",
                              }}
                            >
                              {biz.subscription?.status || "active"}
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
                                onClick={() =>
                                  handleToggleVerified(biz._id, biz.isVerified)
                                }
                                title={
                                  biz.isVerified
                                    ? "Mark Unverified"
                                    : "Mark Verified"
                                }
                                style={{
                                  padding: "0.35rem 0.55rem",
                                  background: biz.isVerified ? "#dbeafe" : "#f1f5f9",
                                  color: biz.isVerified ? "#1d4ed8" : "#64748b",
                                  border: "none",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontSize: "0.72rem",
                                  fontWeight: 600,
                                }}
                              >
                                {biz.isVerified ? "Verified" : "Verify"}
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Expiring Soon & Analytics */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1.25rem",
                }}
              >
                {/* Expiring soon */}
                <div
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
                      color: "#b45309",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <AlertTriangle size={16} />
                    <span>Expiring Soon (&lt; 15 Days)</span>
                  </div>
                  {expiringSoonList.length === 0 ? (
                    <div style={{ color: "#64748b", fontSize: "0.82rem", padding: "1rem 0" }}>
                      No subscriptions expiring in the next 15 days.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                      {expiringSoonList.map((item) => (
                        <div
                          key={item._id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "0.6rem 0.8rem",
                            background: "#fef3c7",
                            borderRadius: "4px",
                            fontSize: "0.82rem",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, color: "#78350f" }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "#92400e" }}>
                              {item.contact?.phone} &bull; {item.location?.city}
                            </div>
                          </div>
                          <button
                            onClick={() => handleRenewOneYear(item._id)}
                            style={{
                              padding: "0.3rem 0.65rem",
                              background: "#ea580c",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "4px",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              cursor: "pointer",
                            }}
                          >
                            Renew 1 Yr
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Platform Traffic Analytics */}
                <div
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
                      color: "#0369a1",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <TrendingUp size={16} />
                    <span>Real-Time Interaction Metrics</span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "0.75rem",
                    }}
                  >
                    <div style={{ background: "#f8fafc", padding: "0.9rem", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                      <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
                        {stats?.platformTraffic?.totalViews || 0}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>
                        Directory Page Views
                      </div>
                    </div>
                    <div style={{ background: "#f8fafc", padding: "0.9rem", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                      <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
                        {stats?.platformTraffic?.totalCalls || 0}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>
                        Direct Telephone Taps
                      </div>
                    </div>
                    <div style={{ background: "#f8fafc", padding: "0.9rem", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                      <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
                        {stats?.platformTraffic?.totalWhatsapp || 0}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>
                        WhatsApp Clicks
                      </div>
                    </div>
                    <div style={{ background: "#f8fafc", padding: "0.9rem", borderRadius: "4px", border: "1px solid #e2e8f0" }}>
                      <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a" }}>
                        &#8377;{(stats?.totalRevenue || 0).toLocaleString("en-IN")}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>
                        Platform Revenue
                      </div>
                    </div>
                  </div>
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

                <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                  <button
                    onClick={() => setShowAddModal(true)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.45rem",
                      padding: "0.55rem 1.1rem",
                      background: "#0284c7",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      boxShadow: "0 2px 4px rgba(2, 132, 199, 0.25)",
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
                  background: "#f8fafc",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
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
                <select
                  value={bizCategoryFilter}
                  onChange={(e) => setBizCategoryFilter(e.target.value)}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    padding: "0.4rem 0.75rem",
                    fontSize: "0.82rem",
                    color: "#0f172a",
                    fontWeight: 600,
                  }}
                >
                  <option value="all">All Categories ({categoriesList.length})</option>
                  {categoriesList.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* City Filter */}
                <select
                  value={bizCityFilter}
                  onChange={(e) => setBizCityFilter(e.target.value)}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    padding: "0.4rem 0.75rem",
                    fontSize: "0.82rem",
                    color: "#0f172a",
                    fontWeight: 600,
                  }}
                >
                  <option value="all">All Karnataka Cities</option>
                  {CITIES_DATA.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Subscription Status Filter */}
                <select
                  value={bizFilter}
                  onChange={(e) => setBizFilter(e.target.value)}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    padding: "0.4rem 0.75rem",
                    fontSize: "0.82rem",
                    color: "#0f172a",
                    fontWeight: 600,
                  }}
                >
                  <option value="all">All Subscriptions</option>
                  <option value="active">Active Only</option>
                  <option value="expired">Expired Only</option>
                </select>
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
                  onClick={() => setBizCategoryFilter("all")}
                  style={{
                    padding: "0.25rem 0.65rem",
                    borderRadius: "20px",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    border: bizCategoryFilter === "all" ? "1px solid #0284c7" : "1px solid #e2e8f0",
                    background: bizCategoryFilter === "all" ? "#0284c7" : "#ffffff",
                    color: bizCategoryFilter === "all" ? "#ffffff" : "#475569",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    transition: "all 0.15s ease",
                  }}
                >
                  All ({allBusinesses.length})
                </button>
                {categoriesList.map((cat) => {
                  const isSelected = bizCategoryFilter === cat._id || bizCategoryFilter === cat.slug;
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => setBizCategoryFilter(isSelected ? "all" : cat._id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.25rem 0.65rem",
                        borderRadius: "20px",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        border: isSelected ? "1px solid #0284c7" : "1px solid #e2e8f0",
                        background: isSelected ? "rgba(2, 132, 199, 0.12)" : "#ffffff",
                        color: isSelected ? "#0284c7" : "#475569",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {renderCategoryIcon(cat.icon, 13, isSelected ? "#0284c7" : "#64748b")}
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
                    {allBusinesses.map((b) => (
                      <tr
                        key={b._id}
                        style={{
                          borderBottom: "1px solid #f1f5f9",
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
                          <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>
                            {b.subscription?.status || "active"}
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
                              onClick={() => openMediaModal(b)}
                              title="Edit business storefront, logo & gallery photos"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#f0fdf4",
                                color: "#15803d",
                                border: "1px solid #bbf7d0",
                                borderRadius: "4px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                              }}
                            >
                              <ImageIcon size={11} /> Images
                            </button>
                            <button
                              onClick={() => openCredentialsModal(b)}
                              title="Manage merchant login credentials"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#eff6ff",
                                color: "#1d4ed8",
                                border: "1px solid #bfdbfe",
                                borderRadius: "4px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.25rem",
                              }}
                            >
                              <Key size={11} /> Credentials
                            </button>
                            <button
                              onClick={() => handleRenewOneYear(b._id)}
                              title="Renew 1 year subscription"
                              style={{
                                padding: "0.35rem 0.55rem",
                                background: "#fef3c7",
                                color: "#b45309",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            >
                              Renew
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
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TAB 3: CATEGORIES ── */}
          {activeTab === "categories" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Add Category Card */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  padding: "1.4rem",
                }}
              >
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", marginBottom: "0.35rem" }}>
                  Create New Service Category
                </h3>
                <p style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: "1rem" }}>
                  Add a new primary category for listing classification and SEO indexing
                </p>

                <form
                  onSubmit={handleCreateCategory}
                  style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
                >
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                        Category Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Solar & Renewable Energy"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.5rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.82rem",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                        Category Icon
                      </label>
                      <select
                        value={newCatIcon}
                        onChange={(e) => setNewCatIcon(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.5rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.82rem",
                          background: "#ffffff",
                        }}
                      >
                        <option value="Zap">Zap (Energy / Solar / Electrical)</option>
                        <option value="Utensils">Utensils (Restaurants / Cafes)</option>
                        <option value="Stethoscope">Stethoscope (Healthcare / Clinic)</option>
                        <option value="Wrench">Wrench (Repairs / Plumbing / Home)</option>
                        <option value="Car">Car (Automobile / Garages)</option>
                        <option value="Hotel">Hotel (Hotels / Resorts / Stays)</option>
                        <option value="Building2">Building2 (Real Estate / Commercial)</option>
                        <option value="ShoppingBag">ShoppingBag (Retail / Shopping)</option>
                        <option value="ShieldCheck">ShieldCheck (Security / Legal)</option>
                        <option value="Briefcase">Briefcase (Professional Services)</option>
                        <option value="GraduationCap">GraduationCap (Education / Coaching)</option>
                        <option value="Truck">Truck (Logistics / Movers / Packers)</option>
                        <option value="Scissors">Scissors (Beauty / Salon / Spa)</option>
                        <option value="Sparkles">Sparkles (Specialty / Misc)</option>
                        <option value="Layers">Layers (General)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                        Category Image / Banner (URL or Upload)
                      </label>
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                        <input
                          type="text"
                          placeholder="Paste image URL..."
                          value={newCatImage}
                          onChange={(e) => setNewCatImage(e.target.value)}
                          style={{
                            flex: 1,
                            padding: "0.5rem 0.75rem",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            fontSize: "0.82rem",
                          }}
                        />
                        <label
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                            padding: "0.5rem 0.75rem",
                            background: "#f1f5f9",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            color: "#334155",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <Upload size={13} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => handleSingleImageUpload(e, setNewCatImage)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {newCatImage && (
                    <div style={{ position: "relative", width: "160px", height: "80px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                      <img src={newCatImage} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        type="button"
                        onClick={() => setNewCatImage("")}
                        title="Remove image"
                        style={{
                          position: "absolute",
                          top: "4px",
                          right: "4px",
                          background: "rgba(0,0,0,0.65)",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "50%",
                          width: "20px",
                          height: "20px",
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

                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-end", flexWrap: "wrap" }}>
                    <div style={{ flex: "1 1 320px" }}>
                      <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: "0.3rem" }}>
                        Description
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Authorized solar panel dealers and rooftop installation technicians"
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "0.5rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.82rem",
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={creatingCat}
                      style={{
                        padding: "0.52rem 1.4rem",
                        background: "#044324",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "6px",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                        cursor: creatingCat ? "not-allowed" : "pointer",
                      }}
                    >
                      {creatingCat ? "Adding..." : "+ Add Category"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Categories List */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "6px",
                  border: "1px solid #e2e8f0",
                  padding: "1.4rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#0f172a", margin: 0 }}>
                      Active Directory Categories ({categoriesList.length})
                    </h3>
                    <p style={{ fontSize: "0.78rem", color: "#64748b", margin: 0 }}>
                      Categories with photos, icons and direct listing filters
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAddCatModal(true)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.45rem 0.9rem",
                      background: "#044324",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Plus size={14} /> New Category Modal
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
                            {renderCategoryIcon(cat.icon, 28, "#044324")}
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
                          <span style={{ color: "#044324" }}>{renderCategoryIcon(cat.icon, 14, "#044324")}</span>
                          <span>{cat.name}</span>
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "#0369a1", marginTop: "0.15rem", fontFamily: "monospace" }}>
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
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                    Directory Activity Logs &amp; Audit Trail
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#64748b", margin: 0 }}>
                    Real-time citizen views, telephone call taps, and WhatsApp interactions across Karnataka
                  </p>
                </div>
                <button
                  onClick={loadActivityLogs}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.45rem 0.85rem",
                    background: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <RefreshCw size={13} /> Refresh Logs
                </button>
              </div>

              {activityLogs.length === 0 ? (
                <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                  No visit or interaction logs recorded yet.
                </div>
              ) : (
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
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>TIMESTAMP</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>ACTION TYPE</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>BUSINESS NAME</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>CITY</th>
                        <th style={{ padding: "0.6rem 0.75rem", fontWeight: 700 }}>IP ADDRESS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activityLogs.map((log) => (
                        <tr
                          key={log._id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                          }}
                        >
                          <td style={{ padding: "0.75rem", color: "#475569" }}>
                            {formatDate(log.timestamp)}
                          </td>
                          <td style={{ padding: "0.75rem" }}>
                            <span
                              style={{
                                padding: "0.2rem 0.5rem",
                                borderRadius: "4px",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                background:
                                  log.action === "call"
                                    ? "#dcfce7"
                                    : log.action === "whatsapp"
                                    ? "#d1fae5"
                                    : "#f1f5f9",
                                color:
                                  log.action === "call"
                                    ? "#15803d"
                                    : log.action === "whatsapp"
                                    ? "#047857"
                                    : "#475569",
                                textTransform: "uppercase",
                              }}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td style={{ padding: "0.75rem", fontWeight: 600, color: "#0f172a" }}>
                            {log.business?.name || "Directory Home"}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#64748b" }}>
                            {log.business?.location?.city || "Shivamogga"}
                          </td>
                          <td style={{ padding: "0.75rem", color: "#94a3b8", fontFamily: "monospace" }}>
                            {log.ip || "127.0.0.1"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── TAB 5: SETTINGS ── */}
          {activeTab === "settings" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Header Banner */}
              <div
                style={{
                  background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                  borderRadius: "8px",
                  padding: "1.6rem 2rem",
                  color: "#ffffff",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
                    <Settings size={22} color="#38bdf8" />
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
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.2rem", paddingBottom: "0.75rem", borderBottom: "1px solid #f1f5f9" }}>
                    <Sliders size={18} color="#0284c7" />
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
                            <MapPin size={11} color="#0284c7" />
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
                          background: "#0284c7",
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
                      <input
                        type="password"
                        required
                        value={settingAdminOldPass}
                        onChange={(e) => setSettingAdminOldPass(e.target.value)}
                        placeholder="Enter current password"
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
                        New Admin Password * (Min 6 characters)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={settingAdminNewPass}
                        onChange={(e) => setSettingAdminNewPass(e.target.value)}
                        placeholder="Enter new strong password"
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
                        Confirm New Password *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={settingAdminConfirmPass}
                        onChange={(e) => setSettingAdminConfirmPass(e.target.value)}
                        placeholder="Confirm new password"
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

                    <div style={{ padding: "0.85rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc" }}>
                      <div>
                        <div style={{ fontWeight: 800, color: "#0284c7", fontSize: "0.9rem" }}>Growth Package (6 Months)</div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Priority search placement + WhatsApp direct lead forwarding</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "#0284c7" }}>₹4,999</div>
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

                    <div style={{ background: "#f8fafc", padding: "0.75rem", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                      <div style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", marginBottom: "0.25rem" }}>
                        Live Dynamic XML Sitemap URL
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                        <code style={{ fontSize: "0.78rem", color: "#0284c7", wordBreak: "break-all" }}>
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
                            background: "#0284c7",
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
                      <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", padding: "0.65rem", borderRadius: "6px" }}>
                        <div style={{ fontSize: "0.68rem", color: "#075985", fontWeight: 700, textTransform: "uppercase" }}>Indexed Businesses</div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0369a1" }}>{allBusinesses.length} Listings</div>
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
              maxWidth: "520px",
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
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Layers size={18} color="#0284c7" /> Create Service Category
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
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

            <form onSubmit={handleCreateCategory} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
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
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "0.5rem",
                    maxHeight: "185px",
                    overflowY: "auto",
                    padding: "0.4rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    background: "#f8fafc",
                  }}
                >
                  {[
                    { id: "Zap", label: "Energy / Solar", icon: <Zap size={15} /> },
                    { id: "Utensils", label: "Dining / Food", icon: <Utensils size={15} /> },
                    { id: "Stethoscope", label: "Healthcare", icon: <Stethoscope size={15} /> },
                    { id: "Wrench", label: "Repairs / Home", icon: <Wrench size={15} /> },
                    { id: "Car", label: "Automobile", icon: <Car size={15} /> },
                    { id: "Hotel", label: "Resort / Hotel", icon: <Hotel size={15} /> },
                    { id: "Building2", label: "Commercial", icon: <Building2 size={15} /> },
                    { id: "ShoppingBag", label: "Retail / Shop", icon: <ShoppingBag size={15} /> },
                    { id: "ShieldCheck", label: "Security / Legal", icon: <ShieldCheck size={15} /> },
                    { id: "Briefcase", label: "Professional", icon: <Briefcase size={15} /> },
                    { id: "GraduationCap", label: "Education", icon: <GraduationCap size={15} /> },
                    { id: "Truck", label: "Movers / Logistics", icon: <Truck size={15} /> },
                    { id: "Scissors", label: "Salon / Beauty", icon: <Scissors size={15} /> },
                    { id: "Sparkles", label: "Specialty / Misc", icon: <Sparkles size={15} /> },
                    { id: "Layers", label: "General Directory", icon: <Layers size={15} /> },
                  ].map((ic) => {
                    const isSelected = newCatIcon === ic.id;
                    return (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => setNewCatIcon(ic.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.4rem",
                          padding: "0.5rem 0.6rem",
                          background: isSelected ? "#0284c7" : "#ffffff",
                          border: isSelected ? "1.5px solid #0284c7" : "1px solid #e2e8f0",
                          borderRadius: "6px",
                          color: isSelected ? "#ffffff" : "#334155",
                          fontSize: "0.74rem",
                          fontWeight: isSelected ? 700 : 500,
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span style={{ color: isSelected ? "#ffffff" : "#0284c7", display: "flex", alignItems: "center" }}>
                          {ic.icon}
                        </span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {ic.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Image / Banner */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Category Image / Cover Banner (Optional)
                </label>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Enter image URL or upload file..."
                    value={newCatImage}
                    onChange={(e) => setNewCatImage(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#334155",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Upload size={14} /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleSingleImageUpload(e, setNewCatImage)}
                    />
                  </label>
                </div>
                {newCatImage && (
                  <div style={{ marginTop: "0.5rem", position: "relative", width: "100%", height: "100px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                    <img src={newCatImage} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <button
                      type="button"
                      onClick={() => setNewCatImage("")}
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
              maxWidth: "520px",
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
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Edit2 size={18} color="#044324" /> Edit Category: {editingCat.name}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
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

            <form onSubmit={handleUpdateCategory} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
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
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Category Icon
                </label>
                <select
                  value={editCatIcon}
                  onChange={(e) => setEditCatIcon(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid #cbd5e1",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                    background: "#ffffff",
                  }}
                >
                  <option value="Zap">Zap (Energy / Solar / Electrical)</option>
                  <option value="Utensils">Utensils (Restaurants / Cafes)</option>
                  <option value="Stethoscope">Stethoscope (Healthcare / Clinic)</option>
                  <option value="Wrench">Wrench (Repairs / Plumbing / Home)</option>
                  <option value="Car">Car (Automobile / Garages)</option>
                  <option value="Hotel">Hotel (Hotels / Resorts / Stays)</option>
                  <option value="Building2">Building2 (Real Estate / Commercial)</option>
                  <option value="ShoppingBag">ShoppingBag (Retail / Shopping)</option>
                  <option value="ShieldCheck">ShieldCheck (Security / Legal)</option>
                  <option value="Briefcase">Briefcase (Professional Services)</option>
                  <option value="GraduationCap">GraduationCap (Education / Coaching)</option>
                  <option value="Truck">Truck (Logistics / Movers / Packers)</option>
                  <option value="Scissors">Scissors (Beauty / Salon / Spa)</option>
                  <option value="Sparkles">Sparkles (Specialty / Misc)</option>
                  <option value="Layers">Layers (General)</option>
                </select>
              </div>

              {/* Image */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Category Image / Cover Banner (URL or Upload)
                </label>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Enter image URL..."
                    value={editCatImage}
                    onChange={(e) => setEditCatImage(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#334155",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Upload size={14} /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleSingleImageUpload(e, setEditCatImage)}
                    />
                  </label>
                </div>
                {editCatImage && (
                  <div style={{ marginTop: "0.5rem", position: "relative", width: "100%", height: "110px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                    <img src={editCatImage} alt="Category preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <button
                      type="button"
                      onClick={() => setEditCatImage("")}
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
                  Business &amp; Merchant Account Created!
                </h3>
                <p style={{ color: "#475569", fontSize: "0.88rem", maxWidth: "480px", margin: "0 auto 1.5rem", lineHeight: 1.5 }}>
                  <strong>{createdCredentials.businessName}</strong> is published. Share these credentials with the business owner so they can log in to their Merchant Dashboard.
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
                  <div style={{ marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Owner Name
                    </span>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#0f172a" }}>
                      {createdCredentials.ownerName}
                    </div>
                  </div>

                  <div style={{ marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      Login Email
                    </span>
                    <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#0284c7" }}>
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
                      const text = `Karnataka Services — Merchant Login Credentials\nBusiness: ${createdCredentials.businessName}\nOwner: ${createdCredentials.ownerName}\nLogin Email: ${createdCredentials.email}\nPassword: ${createdCredentials.temporaryPassword}\nLogin URL: ${window.location.origin}/auth/login`;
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
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div>
                      <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <Key size={15} color="#ea580c" /> Merchant Owner Login Credentials *
                      </span>
                      <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                        These credentials allow the merchant to sign in to /dashboard
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const pwd = generateRandomPassword();
                        setNewOwnerPassword(pwd);
                        setShowPassword(true);
                      }}
                      style={{
                        fontSize: "0.74rem",
                        padding: "0.3rem 0.65rem",
                        background: "#eff6ff",
                        color: "#1d4ed8",
                        border: "1px solid #bfdbfe",
                        borderRadius: "4px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Generate Secure Password
                    </button>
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

                {/* ── Section 2: Business Listing Details ── */}
                <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "#0f172a", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Building2 size={15} color="#0284c7" /> Business Details
                </div>

                {/* Name & Category */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Business / Clinic / Shop Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Malnad Diagnostics or Sagar Electricals"
                      value={newBizName}
                      onChange={(e) => setNewBizName(e.target.value)}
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
                      Service Category *
                    </label>
                    <select
                      value={newBizCat}
                      onChange={(e) => setNewBizCat(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                      }}
                    >
                      {categoriesList.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* City & Area */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      City *
                    </label>
                    <select
                      value={newBizCity}
                      onChange={(e) => setNewBizCity(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                      }}
                    >
                      {CITIES_DATA.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Locality / Area *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Gandhi Bazaar or Kuvempu Road"
                      value={newBizArea}
                      onChange={(e) => setNewBizArea(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                      }}
                    />
                  </div>
                </div>

                {/* Phone & WhatsApp */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Official Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. +91 94481 00000"
                      value={newBizPhone}
                      onChange={(e) => setNewBizPhone(e.target.value)}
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
                      WhatsApp Chat Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 9448100000"
                      value={newBizWhatsapp}
                      onChange={(e) => setNewBizWhatsapp(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                      }}
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Physical Address
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Near Kuvempu Road, Shivamogga, Karnataka 577201"
                    value={newBizAddress}
                    onChange={(e) => setNewBizAddress(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                </div>

                {/* Tagline */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Short Tagline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Expert electrical and plumbing repairs available 24/7"
                    value={newBizTagline}
                    onChange={(e) => setNewBizTagline(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                    Full Description &amp; Services
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter services provided, business history, timings, or emergency support details..."
                    value={newBizDesc}
                    onChange={(e) => setNewBizDesc(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                </div>

                {/* Plan & Badges */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Subscription Plan
                    </label>
                    <select
                      value={newBizPlan}
                      onChange={(e: any) => setNewBizPlan(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.85rem",
                      }}
                    >
                      <option value="1 year">1 Year (&#8377;8,999)</option>
                      <option value="6 months">6 Months (&#8377;4,999)</option>
                      <option value="1 month">1 Month (&#8377;999)</option>
                    </select>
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

                {/* ── Section 3: Media & Images ── */}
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
                      <ImageIcon size={15} color="#044324" /> Business Media & Images
                    </span>
                    <span style={{ fontSize: "0.74rem", color: "#64748b" }}>
                      Upload storefront cover banner, business logo, and photo gallery
                    </span>
                  </div>

                  {/* Storefront Cover Banner */}
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Storefront Cover Banner
                    </label>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <input
                        type="text"
                        placeholder="Image URL or upload banner..."
                        value={newBizCoverImage}
                        onChange={(e) => setNewBizCoverImage(e.target.value)}
                        style={{
                          flex: 1,
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.55rem 0.85rem",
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
                        <Upload size={14} /> Upload Banner
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleSingleImageUpload(e, setNewBizCoverImage)}
                        />
                      </label>
                    </div>
                    {newBizCoverImage && (
                      <div style={{ marginTop: "0.5rem", position: "relative", width: "100%", height: "130px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                        <img src={newBizCoverImage} alt="Cover Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        <button
                          type="button"
                          onClick={() => setNewBizCoverImage("")}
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
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                      Business Logo / Profile Icon
                    </label>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <input
                        type="text"
                        placeholder="Logo URL or upload square image..."
                        value={newBizLogo}
                        onChange={(e) => setNewBizLogo(e.target.value)}
                        style={{
                          flex: 1,
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.55rem 0.85rem",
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
                        <Upload size={14} /> Upload Logo
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: "none" }}
                          onChange={(e) => handleSingleImageUpload(e, setNewBizLogo)}
                        />
                      </label>
                    </div>
                    {newBizLogo && (
                      <div style={{ marginTop: "0.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{ position: "relative", width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                          <img src={newBizLogo} alt="Logo Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <button
                            type="button"
                            onClick={() => setNewBizLogo("")}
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
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                        Photo Gallery (Portfolio, Menu, Facilities)
                      </label>
                      <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                        {newBizGallery.length} photo{newBizGallery.length === 1 ? "" : "s"} added
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                      <input
                        type="text"
                        placeholder="Paste image URL..."
                        value={newBizGalleryInput}
                        onChange={(e) => setNewBizGalleryInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (newBizGalleryInput.trim()) {
                              setNewBizGallery([...newBizGallery, newBizGalleryInput.trim()]);
                              setNewBizGalleryInput("");
                            }
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: "0.55rem 0.75rem",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "0.85rem",
                          background: "#ffffff",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newBizGalleryInput.trim()) {
                            setNewBizGallery([...newBizGallery, newBizGalleryInput.trim()]);
                            setNewBizGalleryInput("");
                          }
                        }}
                        style={{
                          padding: "0.55rem 0.85rem",
                          background: "#f1f5f9",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#334155",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Plus size={14} /> Add URL
                      </button>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.55rem 0.85rem",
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
                        <Upload size={14} /> Upload Photos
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
                              onClick={() => {
                                setNewBizGallery(newBizGallery.filter((_, i) => i !== idx));
                              }}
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
          MODAL: MANAGE BUSINESS MEDIA & IMAGES
         ═══════════════════════════════════════════════════════ */}
      {mediaModalBiz && (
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
              maxWidth: "640px",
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
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <ImageIcon size={18} color="#044324" /> Manage Media: {mediaModalBiz.name}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                  Update storefront cover photo, official logo and public gallery
                </p>
              </div>
              <button
                onClick={() => setMediaModalBiz(null)}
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

            <form onSubmit={handleUpdateBusinessMedia} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {/* Cover Banner */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Storefront Cover Banner
                </label>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Enter image URL..."
                    value={editBizCover}
                    onChange={(e) => setEditBizCover(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#044324",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Upload size={14} /> Upload Banner
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleSingleImageUpload(e, setEditBizCover)}
                    />
                  </label>
                </div>
                {editBizCover && (
                  <div style={{ marginTop: "0.5rem", position: "relative", width: "100%", height: "130px", borderRadius: "6px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                    <img src={editBizCover} alt="Cover Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <button
                      type="button"
                      onClick={() => setEditBizCover("")}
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
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem" }}>
                  Business Logo / Icon
                </label>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Enter logo URL..."
                    value={editBizLogo}
                    onChange={(e) => setEditBizLogo(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#044324",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Upload size={14} /> Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleSingleImageUpload(e, setEditBizLogo)}
                    />
                  </label>
                </div>
                {editBizLogo && (
                  <div style={{ marginTop: "0.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ position: "relative", width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", border: "1px solid #cbd5e1" }}>
                      <img src={editBizLogo} alt="Logo Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button
                        type="button"
                        onClick={() => setEditBizLogo("")}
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                    Photo Gallery Photos
                  </label>
                  <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                    {editBizGallery.length} photo{editBizGallery.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Paste image URL..."
                    value={editBizGalleryInput}
                    onChange={(e) => setEditBizGalleryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (editBizGalleryInput.trim()) {
                          setEditBizGallery([...editBizGallery, editBizGalleryInput.trim()]);
                          setEditBizGalleryInput("");
                        }
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "0.85rem",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (editBizGalleryInput.trim()) {
                        setEditBizGallery([...editBizGallery, editBizGalleryInput.trim()]);
                        setEditBizGalleryInput("");
                      }
                    }}
                    style={{
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#334155",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Plus size={14} /> Add URL
                  </button>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 0.85rem",
                      background: "#f1f5f9",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "#044324",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Upload size={14} /> Upload Photos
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
                          onClick={() => {
                            setEditBizGallery(editBizGallery.filter((_, i) => i !== idx));
                          }}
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
                  onClick={() => setMediaModalBiz(null)}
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
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          MODAL: MANAGE MERCHANT OWNER CREDENTIALS
         ═══════════════════════════════════════════════════════ */}
      {credentialsModalBiz && (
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
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Key size={16} color="#ea580c" /> Manage Merchant Credentials
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748b", margin: 0 }}>
                  {credentialsModalBiz.name}
                </p>
              </div>
              <button
                onClick={() => setCredentialsModalBiz(null)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateCredentials} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155" }}>
                    New Login Password (Leave blank to keep unchanged)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const pwd = generateRandomPassword();
                      setEditOwnerPassword(pwd);
                      setEditShowPassword(true);
                    }}
                    style={{
                      fontSize: "0.72rem",
                      background: "none",
                      border: "none",
                      color: "#0284c7",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Auto-Generate
                  </button>
                </div>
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
                        navigator.clipboard.writeText(`Business: ${credentialsModalBiz.name}\nEmail: ${editOwnerEmail}\nPassword: ${editOwnerPassword}`);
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

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setCredentialsModalBiz(null)}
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
                  disabled={savingCredentials}
                  style={{
                    padding: "0.6rem 1.4rem",
                    background: "#0284c7",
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
          </div>
        </div>
      )}
    </div>
  );
}
