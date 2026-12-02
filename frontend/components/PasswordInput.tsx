"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  leftIcon?: React.ReactNode;
  wrapperStyle?: React.CSSProperties;
}

/**
 * Reusable password input with an accessible Eye / EyeOff visibility toggle.
 */
export default function PasswordInput({
  leftIcon,
  wrapperStyle,
  style,
  className,
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  const toggleButton = (
    <button
      type="button"
      onClick={() => setVisible((prev) => !prev)}
      aria-label={visible ? "Hide password" : "Show password"}
      title={visible ? "Hide password" : "Show password"}
      style={{
        background: "transparent",
        border: "none",
        cursor: "pointer",
        color: "#64748b",
        padding: "0.2rem",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {visible ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  if (leftIcon) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          border: "1px solid #cbd5e1",
          borderRadius: "8px",
          padding: "0.65rem 0.8rem",
          background: "#ffffff",
          ...wrapperStyle,
        }}
      >
        {leftIcon}
        <input
          {...rest}
          type={visible ? "text" : "password"}
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            fontSize: "0.9rem",
            background: "transparent",
            ...style,
          }}
        />
        {toggleButton}
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", ...wrapperStyle }}>
      <input
        {...rest}
        className={className}
        type={visible ? "text" : "password"}
        style={{
          width: "100%",
          ...style,
          paddingRight: "2.5rem",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "0.6rem",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
        }}
      >
        {toggleButton}
      </div>
    </div>
  );
}
