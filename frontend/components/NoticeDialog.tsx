"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Trash2, X } from "lucide-react";

export type NoticeTone = "danger" | "warning" | "success" | "info";

export interface NoticeDialogState {
  mode: "confirm" | "notice";
  tone: NoticeTone;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "success-check";
  onConfirm?: () => void | Promise<void>;
}

interface NoticeDialogProps {
  dialog: NoticeDialogState | null;
  onClose: () => void;
}

const TONE_THEMES: Record<
  NoticeTone,
  {
    accent: string;
    iconBg: string;
    iconColor: string;
    btnBg: string;
    btnHoverBg: string;
  }
> = {
  danger: {
    accent: "#dc2626",
    iconBg: "#fee2e2",
    iconColor: "#dc2626",
    btnBg: "#dc2626",
    btnHoverBg: "#b91c1c",
  },
  warning: {
    accent: "#d97706",
    iconBg: "#fef3c7",
    iconColor: "#b45309",
    btnBg: "#d97706",
    btnHoverBg: "#b45309",
  },
  success: {
    accent: "#059669",
    iconBg: "#d1fae5",
    iconColor: "#047857",
    btnBg: "#044324",
    btnHoverBg: "#065f46",
  },
  info: {
    accent: "#044324",
    iconBg: "#ecfdf5",
    iconColor: "#047857",
    btnBg: "#044324",
    btnHoverBg: "#022c17",
  },
};

export default function NoticeDialog({ dialog, onClose }: NoticeDialogProps) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialog) {
      setBusy(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);

    let autoCloseTimer: ReturnType<typeof setTimeout> | undefined;
    if (dialog.mode === "notice") {
      autoCloseTimer = setTimeout(() => {
        onClose();
      }, 3000);
    }

    return () => {
      window.removeEventListener("keydown", handleKey);
      if (autoCloseTimer) clearTimeout(autoCloseTimer);
    };
  }, [dialog, busy, onClose]);

  if (!dialog) return null;

  const theme = TONE_THEMES[dialog.tone];

  const renderToneIcon = () => {
    if (dialog.tone === "danger") {
      return dialog.mode === "confirm" ? <Trash2 size={22} /> : <AlertTriangle size={22} />;
    }
    if (dialog.tone === "warning") return <AlertTriangle size={22} />;
    if (dialog.tone === "success") return <CheckCircle2 size={22} />;
    return <Info size={22} />;
  };

  const handleConfirm = async () => {
    if (!dialog.onConfirm) {
      onClose();
      return;
    }
    setBusy(true);
    try {
      await dialog.onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-dialog-title"
      onClick={() => {
        if (!busy) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2500,
        padding: "1rem",
      }}
    >
      <div
        className="modal-pop-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: dialog.variant === "success-check" ? "400px" : "430px",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.35)",
          border: "1px solid #e2e8f0",
        }}
      >
        <div style={{ height: "4px", background: theme.accent }} />
        {dialog.variant === "success-check" ? (
          <div style={{ padding: "2rem 1.75rem 1.65rem", textAlign: "center", position: "relative" }}>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              aria-label="Close modal"
              style={{
                position: "absolute",
                top: "0.95rem",
                right: "0.95rem",
                background: "transparent",
                border: "none",
                color: "#94a3b8",
                cursor: busy ? "not-allowed" : "pointer",
                padding: "0.2rem",
                display: "inline-flex",
              }}
            >
              <X size={18} />
            </button>

            <div className="animated-check-badge">
              <svg width="78" height="78" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                <circle cx="28" cy="28" r="25" fill="#ecfdf5" />
                <circle
                  className="animated-check-circle"
                  cx="28"
                  cy="28"
                  r="25"
                  stroke="#059669"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  transform="rotate(-90 28 28)"
                />
                <path
                  className="animated-check-tick"
                  d="M17.5 28.5L24.5 35.5L39 21"
                  stroke="#044324"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h3
              id="notice-dialog-title"
              style={{
                margin: 0,
                fontSize: "1.2rem",
                fontWeight: 800,
                color: "#0f172a",
                lineHeight: 1.3,
              }}
            >
              {dialog.title}
            </h3>

            <p
              style={{
                margin: "0.55rem auto 1.45rem",
                fontSize: "0.88rem",
                color: "#475569",
                lineHeight: 1.55,
                maxWidth: "310px",
              }}
            >
              {dialog.message}
            </p>

            <button
              type="button"
              onClick={onClose}
              style={{
                width: "100%",
                padding: "0.68rem 1.3rem",
                background: theme.btnBg,
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                fontSize: "0.9rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {dialog.confirmLabel || "Done"}
            </button>
          </div>
        ) : (
        <div style={{ padding: "1.4rem 1.5rem 1.35rem" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.9rem" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: theme.iconBg,
                color: theme.iconColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {renderToneIcon()}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                }}
              >
                <h3
                  id="notice-dialog-title"
                  style={{
                    margin: 0,
                    fontSize: "1.05rem",
                    fontWeight: 800,
                    color: "#0f172a",
                    lineHeight: 1.3,
                  }}
                >
                  {dialog.title}
                </h3>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClose}
                  aria-label="Close modal"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#94a3b8",
                    cursor: busy ? "not-allowed" : "pointer",
                    padding: "0.15rem",
                    display: "inline-flex",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <p
                style={{
                  margin: "0.45rem 0 0",
                  fontSize: "0.86rem",
                  color: "#475569",
                  lineHeight: 1.5,
                }}
              >
                {dialog.message}
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.6rem",
              marginTop: "1.35rem",
            }}
          >
            {dialog.mode === "confirm" ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClose}
                  style={{
                    padding: "0.55rem 1.05rem",
                    background: "#f1f5f9",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    cursor: busy ? "not-allowed" : "pointer",
                  }}
                >
                  {dialog.cancelLabel || "Cancel"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleConfirm}
                  style={{
                    padding: "0.55rem 1.15rem",
                    background: busy ? "#94a3b8" : theme.btnBg,
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: busy ? "not-allowed" : "pointer",
                  }}
                >
                  {busy ? "Please wait..." : dialog.confirmLabel || "Confirm"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "0.55rem 1.25rem",
                  background: theme.btnBg,
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {dialog.confirmLabel || "OK"}
              </button>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
