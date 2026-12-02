"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Mail, Lock, ShieldCheck, Eye, EyeOff } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, isLoading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const rawRedirect = searchParams.get("redirect") || "";
  const redirectUrl = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "";

  const resolveDestination = (role?: string) => {
    if (redirectUrl) return redirectUrl;
    if (role === "admin") return "/admin";
    if (role === "business") return "/dashboard";
    return "/";
  };

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(resolveDestination(user.role));
    }
  }, [authLoading, user, redirectUrl, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await login(email, password);
      router.replace(resolveDestination(res?.user?.role));
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || user) {
    return (
      <div
        style={{
          background: "#ffffff",
          borderRadius: "12px",
          border: "1px solid var(--border)",
          padding: "2.25rem",
          boxShadow: "var(--shadow-md)",
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: "0.9rem",
          fontWeight: 600,
        }}
      >
        {user ? "Already signed in. Redirecting to your portal..." : "Checking session..."}
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "12px",
        border: "1px solid var(--border)",
        padding: "2.25rem",
        boxShadow: "var(--shadow-md)",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "0.85rem" }}>
          <img
            src="/logo.png"
            alt="Vishwaas"
            style={{ height: "46px", width: "auto", objectFit: "contain" }}
          />
        </div>
        <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)" }}>
          Portal Sign In
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "0.3rem", lineHeight: 1.5 }}>
          Sign in as Super Admin, assigned Admin, or provisioned Merchant using your credentials
        </p>
      </div>

      {error && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            padding: "0.75rem",
            borderRadius: "8px",
            fontSize: "0.82rem",
            marginBottom: "1.25rem",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div>
          <label className="form-label">
            Email Address
          </label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "1px solid var(--border-strong)",
              borderRadius: "8px",
              padding: "0.65rem 0.85rem",
              background: "#ffffff",
            }}
          >
            <Mail size={16} color="#556f61" />
            <input
              type="email"
              required
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ border: "none", outline: "none", width: "100%", fontSize: "0.88rem", color: "var(--text)" }}
            />
          </div>
        </div>

        <div>
          <label className="form-label">Password</label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "1px solid var(--border-strong)",
              borderRadius: "8px",
              padding: "0.65rem 0.85rem",
              background: "#ffffff",
            }}
          >
            <Lock size={16} color="#556f61" />
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ border: "none", outline: "none", width: "100%", fontSize: "0.88rem", color: "var(--text)" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#64748b",
                padding: "0.1rem",
                display: "flex",
                alignItems: "center",
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{ width: "100%", padding: "0.8rem", fontSize: "0.92rem", marginTop: "0.5rem" }}
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div
        style={{
          marginTop: "1.5rem",
          padding: "0.85rem 1rem",
          background: "var(--surface-alt)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          fontSize: "0.78rem",
          color: "var(--text-secondary)",
          display: "flex",
          alignItems: "flex-start",
          gap: "0.55rem",
          lineHeight: 1.5,
        }}
      >
        <ShieldCheck size={16} color="#044324" style={{ flexShrink: 0, marginTop: "2px" }} />
        <span>
          Accounts are provisioned exclusively by the Super Admin. Need listing credentials for your business?{" "}
          <Link href="/auth/register-business" style={{ color: "var(--primary)", fontWeight: 700, textDecoration: "none" }}>
            Request onboarding &rarr;
          </Link>
        </span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "85vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem 1.5rem" }}>
      <div style={{ maxWidth: "440px", width: "100%" }}>
        <Suspense fallback={<div style={{ textAlign: "center" }}>Loading login form...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
