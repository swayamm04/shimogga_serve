"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar, Clock } from "lucide-react";
import { timeAPI } from "@/lib/api";

interface FormattedGlobalTime {
  dateLabel: string;
  timeLabel: string;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

function formatGlobalClock(epochMs: number): FormattedGlobalTime {
  const dt = new Date(epochMs);
  return {
    dateLabel: DATE_FORMATTER.format(dt),
    timeLabel: `${TIME_FORMATTER.format(dt)} IST`,
  };
}

export default function GlobalClock() {
  const anchorRef = useRef<{ serverMs: number; perfMs: number } | null>(null);
  const [display, setDisplay] = useState<FormattedGlobalTime | null>(null);

  useEffect(() => {
    let active = true;

    const syncFromServer = async () => {
      const reqStartPerf = performance.now();
      try {
        const res = await timeAPI.getServerTime();
        if (!active || !res?.serverTimeMs) return;
        const rtt = performance.now() - reqStartPerf;
        anchorRef.current = {
          serverMs: res.serverTimeMs + Math.round(rtt / 2),
          perfMs: performance.now(),
        };
        setDisplay(formatGlobalClock(anchorRef.current.serverMs));
      } catch {
        // Fallback only if server time fetch is unavailable
        if (!active || anchorRef.current) return;
        anchorRef.current = {
          serverMs: Date.now(),
          perfMs: performance.now(),
        };
        setDisplay(formatGlobalClock(anchorRef.current.serverMs));
      }
    };

    syncFromServer();

    const tickTimer = setInterval(() => {
      if (!anchorRef.current) return;
      const elapsed = performance.now() - anchorRef.current.perfMs;
      setDisplay(formatGlobalClock(anchorRef.current.serverMs + elapsed));
    }, 1000);

    const resyncTimer = setInterval(syncFromServer, 60000);

    return () => {
      active = false;
      clearInterval(tickTimer);
      clearInterval(resyncTimer);
    };
  }, []);

  if (!display) {
    return (
      <div
        className="admin-clock-pill"
        style={{
          height: "26px",
          width: "178px",
          borderRadius: "7px",
          background: "#f8faf8",
          border: "1px solid #e2ece5",
        }}
      />
    );
  }

  return (
    <div
      className="admin-clock-pill"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.45rem",
        padding: "0.24rem 0.6rem",
        borderRadius: "7px",
        background: "#f8faf8",
        border: "1px solid #e2ece5",
        fontSize: "0.7rem",
        fontWeight: 700,
        color: "#044324",
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
      title="Synchronized Global Time (IST)"
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.26rem", color: "#334155" }}>
        <Calendar size={12} color="#047857" />
        <span>{display.dateLabel}</span>
      </span>
      <span style={{ color: "#c3d7cb" }}>|</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.26rem", color: "#044324" }}>
        <Clock size={12} color="#65a30d" />
        <span>{display.timeLabel}</span>
      </span>
    </div>
  );
}
