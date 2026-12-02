"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  leftIcon?: React.ReactNode;
  variant?: "pill" | "field" | "warm";
  title?: string;
  disabled?: boolean;
  width?: string | number;
  minWidth?: string | number;
  menuAlign?: "left" | "right";
  menuMinWidth?: string | number;
}

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  leftIcon,
  variant = "field",
  title,
  disabled = false,
  width,
  minWidth,
  menuAlign = "left",
  menuMinWidth,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const currentIdx = options.findIndex((o) => o.value === value);
        setHoveredIdx(currentIdx >= 0 ? currentIdx : 0);
      }
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      handleToggle();
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHoveredIdx((prev) => Math.min(options.length - 1, prev + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHoveredIdx((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (hoveredIdx >= 0 && options[hoveredIdx]) {
        onChange(options[hoveredIdx].value);
        setOpen(false);
      }
    }
  };

  const isPill = variant === "pill";
  const isWarm = variant === "warm";

  const triggerStyle: React.CSSProperties = {
    width: width ?? (isPill ? "auto" : "100%"),
    minWidth: minWidth ?? (isPill ? "148px" : undefined),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.45rem",
    padding: isPill ? "0.38rem 0.8rem" : isWarm ? "0.75rem 0.9rem" : "0.5rem 0.78rem",
    borderRadius: isPill ? "9999px" : "8px",
    border: open
      ? isWarm
        ? "2px solid #ea580c"
        : "1.5px solid #16a34a"
      : isWarm
        ? "2px solid #FF6B00"
        : isPill
          ? "1.5px solid var(--border-strong, #cbd5e1)"
          : "1px solid #cbd5e1",
    background: isWarm ? "#fff7ed" : "#ffffff",
    color: isWarm ? "#9a3412" : isPill ? "var(--primary, #044324)" : "#0f172a",
    fontSize: isPill ? "0.82rem" : isWarm ? "0.92rem" : "0.84rem",
    fontWeight: isPill || isWarm ? 700 : 600,
    cursor: disabled ? "not-allowed" : "pointer",
    textAlign: "left",
    boxShadow: open
      ? "0 0 0 3px rgba(22, 163, 74, 0.14)"
      : isPill
        ? "var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))"
        : "0 1px 2px rgba(15, 23, 42, 0.04)",
    transition: "all 0.15s ease",
    fontFamily: "inherit",
    opacity: disabled ? 0.65 : 1,
  };

  return (
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        display: width === "100%" || variant !== "pill" ? "block" : "inline-block",
        width: width ?? (variant === "pill" ? "auto" : "100%"),
      }}
    >
      <button
        type="button"
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={title}
        disabled={disabled}
        suppressHydrationWarning
        style={triggerStyle}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          {leftIcon && (
            <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
              {leftIcon}
            </span>
          )}
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          size={15}
          style={{
            flexShrink: 0,
            color: isWarm ? "#9a3412" : "#64748b",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.18s ease",
          }}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          role="listbox"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: menuAlign === "left" ? 0 : undefined,
            right: menuAlign === "right" ? 0 : undefined,
            minWidth: menuMinWidth ?? "100%",
            maxWidth: "320px",
            maxHeight: "256px",
            overflowY: "auto",
            background: "#ffffff",
            border: "1px solid #d1fae5",
            borderRadius: "12px",
            padding: "0.35rem",
            boxShadow:
              "0 18px 36px -8px rgba(4, 67, 36, 0.2), 0 4px 12px rgba(15, 23, 42, 0.08)",
            zIndex: 1400,
          }}
        >
          {options.length === 0 ? (
            <div style={{ padding: "0.65rem 0.75rem", fontSize: "0.8rem", color: "#94a3b8" }}>
              No options available
            </div>
          ) : (
            options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHovered = hoveredIdx === idx;
              return (
                <button
                  key={`${opt.value}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    padding: "0.48rem 0.65rem",
                    borderRadius: "8px",
                    border: "none",
                    background: isSelected
                      ? "#ecfdf5"
                      : isHovered
                        ? "#f8fafc"
                        : "transparent",
                    color: isSelected ? "#044324" : "#1e293b",
                    fontSize: "0.82rem",
                    fontWeight: isSelected ? 700 : 500,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 0.12s ease",
                    fontFamily: "inherit",
                  }}
                >
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {opt.label}
                  </span>
                  {isSelected && (
                    <Check size={14} color="#16a34a" style={{ flexShrink: 0 }} />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
