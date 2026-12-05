"use client";

import React, { useState } from "react";
import { Layers, MapPin, Plus, Clock, X } from "lucide-react";
import CustomSelect from "@/components/CustomSelect";

export interface WorkingHourItem {
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface BusinessProfileData {
  name: string;
  category: string;
  subcategory: string;
  tagline: string;
  description: string;
  phone: string;
  alternatePhone: string;
  whatsapp: string;
  email: string;
  website: string;
  facebook: string;
  instagram: string;
  youtube: string;
  city: string;
  area: string;
  pincode: string;
  address: string;
  googleMapUrl: string;
  services: string[];
  amenities: string[];
  tags: string[];
  workingHours: WorkingHourItem[];
}

export const DEFAULT_WORKING_HOURS: WorkingHourItem[] = [
  { day: "Mon - Sat", openTime: "09:00 AM", closeTime: "08:00 PM", isClosed: false },
  { day: "Sunday", openTime: "", closeTime: "", isClosed: true },
];

export function createEmptyBusinessProfileData(
  defaultCategoryId = "",
  defaultCity = "Shivamogga"
): BusinessProfileData {
  return {
    name: "",
    category: defaultCategoryId,
    subcategory: "",
    tagline: "",
    description: "",
    phone: "",
    alternatePhone: "",
    whatsapp: "",
    email: "",
    website: "",
    facebook: "",
    instagram: "",
    youtube: "",
    city: defaultCity,
    area: "Gandhi Bazaar",
    pincode: "577201",
    address: "",
    googleMapUrl: "",
    services: [],
    amenities: [],
    tags: [],
    workingHours: DEFAULT_WORKING_HOURS.map((h) => ({ ...h })),
  };
}

export function profileDataFromBusiness(biz: any, categoriesList: any[]): BusinessProfileData {
  const catId =
    biz?.category?._id ||
    biz?.category ||
    categoriesList.find((c) => c.slug === biz?.categorySlug)?._id ||
    categoriesList[0]?._id ||
    "";

  const rawHours = Array.isArray(biz?.workingHours) && biz.workingHours.length > 0
    ? biz.workingHours.map((h: any) => ({
        day: h?.day || "",
        openTime: h?.openTime || "",
        closeTime: h?.closeTime || "",
        isClosed: !!h?.isClosed,
      }))
    : DEFAULT_WORKING_HOURS.map((h) => ({ ...h }));

  return {
    name: biz?.name || "",
    category: catId,
    subcategory: biz?.subcategory || "",
    tagline: biz?.tagline || "",
    description: biz?.description || "",
    phone: biz?.contact?.phone || "",
    alternatePhone: biz?.contact?.alternatePhone || "",
    whatsapp: biz?.contact?.whatsapp || "",
    email: biz?.contact?.email || "",
    website: biz?.contact?.website || "",
    facebook: biz?.contact?.facebook || "",
    instagram: biz?.contact?.instagram || "",
    youtube: biz?.contact?.youtube || "",
    city: biz?.location?.city || "Shivamogga",
    area: biz?.location?.area || "",
    pincode: biz?.location?.pincode || "577201",
    address: biz?.location?.address || "",
    googleMapUrl: biz?.location?.googleMapUrl || "",
    services: Array.isArray(biz?.services) ? [...biz.services] : [],
    amenities: Array.isArray(biz?.amenities) ? [...biz.amenities] : [],
    tags: Array.isArray(biz?.tags) ? [...biz.tags] : [],
    workingHours: rawHours,
  };
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.52rem 0.72rem",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  fontSize: "0.84rem",
  background: "#ffffff",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.76rem",
  fontWeight: 700,
  color: "#334155",
  marginBottom: "0.28rem",
};

function ChipListEditor({
  label,
  values,
  onChange,
  onRequestRemove,
  placeholder,
  addLabel = "Add",
  chipBg = "#ecfdf5",
  chipColor = "#044324",
  chipBorder = "#a7f3d0",
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  onRequestRemove?: (title: string, message: string, applyRemove: () => void) => void;
  placeholder: string;
  addLabel?: string;
  chipBg?: string;
  chipColor?: string;
  chipBorder?: string;
}) {
  const [draft, setDraft] = useState("");

  const addItems = () => {
    const parts = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const seen = new Set(values.map((v) => v.toLowerCase()));
    const next = [...values];
    for (const part of parts) {
      if (!seen.has(part.toLowerCase())) {
        seen.add(part.toLowerCase());
        next.push(part);
      }
    }
    onChange(next);
    setDraft("");
  };

  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: "flex", gap: "0.4rem", marginBottom: values.length > 0 ? "0.45rem" : 0 }}>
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
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          type="button"
          onClick={addItems}
          style={{
            padding: "0.5rem 0.85rem",
            background: "#f1f6f2",
            color: "#044324",
            border: "1px solid #c3d7cb",
            borderRadius: "6px",
            fontSize: "0.76rem",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.25rem",
          }}
        >
          <Plus size={13} /> {addLabel}
        </button>
      </div>
      {values.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.35rem",
            maxHeight: "96px",
            overflowY: "auto",
          }}
        >
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                background: chipBg,
                color: chipColor,
                border: `1px solid ${chipBorder}`,
                borderRadius: "999px",
                padding: "0.2rem 0.55rem",
                fontSize: "0.73rem",
                fontWeight: 600,
              }}
            >
              {item}
              <button
                type="button"
                onClick={() => {
                  const applyRemove = () => onChange(values.filter((_, i) => i !== idx));
                  if (onRequestRemove) {
                    onRequestRemove(
                      `Remove ${label}?`,
                      `Are you sure you want to remove "${item}"?`,
                      applyRemove
                    );
                  } else {
                    applyRemove();
                  }
                }}
                title={`Remove ${item}`}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: chipColor,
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

export default function BusinessProfileFields({
  value,
  onChange,
  onRequestRemove,
  categories,
  cities,
  mode = "full",
  readOnlyCategory = false,
}: {
  value: BusinessProfileData;
  onChange: (next: BusinessProfileData) => void;
  onRequestRemove?: (title: string, message: string, applyRemove: () => void) => void;
  categories: any[];
  cities: { id: string; name: string }[];
  mode?: "full" | "optional-only";
  readOnlyCategory?: boolean;
}) {
  const isFull = mode === "full";
  const update = <K extends keyof BusinessProfileData>(key: K, val: BusinessProfileData[K]) => {
    onChange({ ...value, [key]: val });
  };

  const selectedCat = categories.find((c) => c._id === value.category || c.slug === value.category);
  const subs: string[] = Array.isArray(selectedCat?.subcategories) ? selectedCat.subcategories : [];

  const readOnlyFieldStyle: React.CSSProperties = {
    ...inputStyle,
    background: "#f8fafc",
    color: "#475569",
    border: "1px solid #e2e8f0",
    cursor: "not-allowed",
    display: "flex",
    alignItems: "center",
    gap: "0.45rem",
    minHeight: "36px",
    userSelect: "none",
  };

  const updateHourRow = (index: number, patch: Partial<WorkingHourItem>) => {
    const next = value.workingHours.map((row, idx) => (idx === index ? { ...row, ...patch } : row));
    update("workingHours", next);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
      {isFull && (
        <>
          {/* Name & Category */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <label style={labelStyle}>Business / Clinic / Shop Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Manipal Super Specialty Hospital"
                value={value.name}
                onChange={(e) => update("name", e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>
                Service Category *{readOnlyCategory ? " (Read-only)" : ""}
              </label>
              {readOnlyCategory ? (
                <div style={readOnlyFieldStyle} aria-readonly="true" title="Assigned by Super Admin">
                  <Layers size={14} color="#047857" style={{ flexShrink: 0 }} />
                  <span>{selectedCat?.name || "—"}</span>
                </div>
              ) : (
                <CustomSelect
                  value={value.category}
                  onChange={(val) => onChange({ ...value, category: val, subcategory: "" })}
                  leftIcon={<Layers size={14} color="#047857" />}
                  options={categories.map((c) => ({ value: c._id, label: c.name }))}
                />
              )}
            </div>
          </div>

          {/* Subcategory */}
          {(readOnlyCategory ? (Boolean(value.subcategory) || subs.length > 0) : subs.length > 0) && (
            <div>
              <label style={labelStyle}>
                Subcategory{readOnlyCategory ? " (Read-only)" : " (Optional)"}
              </label>
              {readOnlyCategory ? (
                <div style={readOnlyFieldStyle} aria-readonly="true" title="Assigned by Super Admin">
                  <span>{value.subcategory || "—"}</span>
                </div>
              ) : (
                <CustomSelect
                  value={value.subcategory}
                  onChange={(val) => update("subcategory", val)}
                  options={[
                    { value: "", label: "-- Select Subcategory --" },
                    ...subs.map((sub) => ({ value: sub, label: sub })),
                  ]}
                />
              )}
            </div>
          )}
        </>
      )}

      {/* Tagline & Description */}
      <div>
        <label style={labelStyle}>Short Tagline</label>
        <input
          type="text"
          placeholder="e.g. Authentic Udupi & North Karnataka Vegetarian Cuisine Since 1998"
          value={value.tagline}
          onChange={(e) => update("tagline", e.target.value)}
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>About Business / Full Description</label>
        <textarea
          rows={3}
          placeholder="Describe services offered, business history, specialties, or emergency support..."
          value={value.description}
          onChange={(e) => update("description", e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* Contact Numbers & Email */}
      <div style={{ display: "grid", gridTemplateColumns: isFull ? "1fr 1fr 1fr" : "1fr 1fr", gap: "0.7rem" }}>
        {isFull && (
          <div>
            <label style={labelStyle}>Official Phone Number *</label>
            <input
              type="text"
              required
              placeholder="e.g. +91 81822 55500"
              value={value.phone}
              onChange={(e) => update("phone", e.target.value)}
              style={inputStyle}
            />
          </div>
        )}

        <div>
          <label style={labelStyle}>WhatsApp Number</label>
          <input
            type="text"
            placeholder="e.g. 918182255500"
            value={value.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Alternate Phone</label>
          <input
            type="text"
            placeholder="Optional secondary number"
            value={value.alternatePhone}
            onChange={(e) => update("alternatePhone", e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <div>
          <label style={labelStyle}>Business Contact Email</label>
          <input
            type="email"
            placeholder="e.g. contact@business.com"
            value={value.email}
            onChange={(e) => update("email", e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Website URL</label>
          <input
            type="url"
            placeholder="e.g. https://yourbusiness.com"
            value={value.website}
            onChange={(e) => update("website", e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Social Media Profile Links (Optional) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.7rem" }}>
        <div>
          <label style={labelStyle}>Facebook Profile (Optional)</label>
          <input
            type="url"
            placeholder="https://facebook.com/yourpage"
            value={value.facebook}
            onChange={(e) => update("facebook", e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Instagram Profile (Optional)</label>
          <input
            type="url"
            placeholder="https://instagram.com/yourhandle"
            value={value.instagram}
            onChange={(e) => update("instagram", e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>YouTube Channel (Optional)</label>
          <input
            type="url"
            placeholder="https://youtube.com/@yourchannel"
            value={value.youtube}
            onChange={(e) => update("youtube", e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Location & Map Directions */}
      {isFull ? (
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.1fr 0.8fr", gap: "0.7rem" }}>
          <div>
            <label style={labelStyle}>City *</label>
            <CustomSelect
              value={value.city}
              onChange={(val) => update("city", val)}
              leftIcon={<MapPin size={14} color="#65a30d" />}
              options={cities.map((c) => ({ value: c.name, label: c.name }))}
            />
          </div>

          <div>
            <label style={labelStyle}>Locality / Area *</label>
            <input
              type="text"
              required
              placeholder="e.g. Kuvempu Road or Durgigudi"
              value={value.area}
              onChange={(e) => update("area", e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>PIN Code</label>
            <input
              type="text"
              placeholder="577201"
              value={value.pincode}
              onChange={(e) => update("pincode", e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      ) : (
        <div>
          <label style={labelStyle}>PIN Code</label>
          <input
            type="text"
            placeholder="577201"
            value={value.pincode}
            onChange={(e) => update("pincode", e.target.value)}
            style={inputStyle}
          />
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "0.75rem" }}>
        <div>
          <label style={labelStyle}>Full Physical Address</label>
          <input
            type="text"
            placeholder="e.g. Near Sahyadri College, Kuvempu Road, Shivamogga"
            value={value.address}
            onChange={(e) => update("address", e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Google Maps Directions URL</label>
          <input
            type="url"
            placeholder="https://maps.google.com/?q=..."
            value={value.googleMapUrl}
            onChange={(e) => update("googleMapUrl", e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Services Offered & Amenities */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <ChipListEditor
          label="Services Offered"
          values={value.services}
          onChange={(next) => update("services", next)}
          onRequestRemove={onRequestRemove}
          placeholder="e.g. 24/7 Emergency, MRI (Enter or Add)"
          chipBg="#f7fee7"
          chipColor="#044324"
          chipBorder="#d9f99d"
        />

        <ChipListEditor
          label="Amenities & Facilities"
          values={value.amenities}
          onChange={(next) => update("amenities", next)}
          onRequestRemove={onRequestRemove}
          placeholder="e.g. Parking Lot, Wheelchair Access"
          chipBg="#ecfdf5"
          chipColor="#047857"
          chipBorder="#a7f3d0"
        />
      </div>

      {/* Search Tags */}
      <ChipListEditor
        label="Search Tags / Keywords (Optional)"
        values={value.tags}
        onChange={(next) => update("tags", next)}
        onRequestRemove={onRequestRemove}
        placeholder="e.g. hospital, cardiologist, kuvepuroad (comma separated or Enter)"
        chipBg="#f1f5f9"
        chipColor="#334155"
        chipBorder="#cbd5e1"
      />

      {/* Working Hours */}
      <div
        style={{
          background: "#f8faf8",
          border: "1px solid #e2ece5",
          borderRadius: "8px",
          padding: "0.85rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.45rem",
            marginBottom: "0.6rem",
          }}
        >
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              color: "#0f172a",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <Clock size={14} color="#044324" /> Working Hours
          </span>
          <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() =>
                update("workingHours", [
                  { day: "All Days", openTime: "12:00 AM", closeTime: "11:59 PM", isClosed: false },
                ])
              }
              style={{
                padding: "0.22rem 0.55rem",
                fontSize: "0.7rem",
                fontWeight: 700,
                background: "#ffffff",
                border: "1px solid #c3d7cb",
                color: "#044324",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Preset: 24 Hours (All Days)
            </button>
            <button
              type="button"
              onClick={() =>
                update("workingHours", [
                  ...value.workingHours,
                  { day: "", openTime: "09:00 AM", closeTime: "08:00 PM", isClosed: false },
                ])
              }
              style={{
                padding: "0.22rem 0.55rem",
                fontSize: "0.7rem",
                fontWeight: 700,
                background: "#044324",
                border: "none",
                color: "#ffffff",
                borderRadius: "5px",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.2rem",
              }}
            >
              <Plus size={12} /> Add Schedule Row
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          {value.workingHours.map((row, idx) => (
            <div
              key={idx}
              style={{
                display: "grid",
                gridTemplateColumns: "1.1fr 0.9fr 0.9fr auto auto",
                gap: "0.4rem",
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Day (e.g. Mon - Sat)"
                value={row.day}
                onChange={(e) => updateHourRow(idx, { day: e.target.value })}
                style={{ ...inputStyle, padding: "0.42rem 0.6rem", fontSize: "0.8rem" }}
              />
              <input
                type="text"
                placeholder="09:00 AM"
                disabled={row.isClosed}
                value={row.isClosed ? "Closed" : row.openTime}
                onChange={(e) => updateHourRow(idx, { openTime: e.target.value })}
                style={{
                  ...inputStyle,
                  padding: "0.42rem 0.6rem",
                  fontSize: "0.8rem",
                  background: row.isClosed ? "#f1f5f9" : "#ffffff",
                  color: row.isClosed ? "#94a3b8" : "#0f172a",
                }}
              />
              <input
                type="text"
                placeholder="08:00 PM"
                disabled={row.isClosed}
                value={row.isClosed ? "Closed" : row.closeTime}
                onChange={(e) => updateHourRow(idx, { closeTime: e.target.value })}
                style={{
                  ...inputStyle,
                  padding: "0.42rem 0.6rem",
                  fontSize: "0.8rem",
                  background: row.isClosed ? "#f1f5f9" : "#ffffff",
                  color: row.isClosed ? "#94a3b8" : "#0f172a",
                }}
              />
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  fontSize: "0.74rem",
                  fontWeight: 600,
                  color: "#475569",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <input
                  type="checkbox"
                  checked={row.isClosed}
                  onChange={(e) =>
                    updateHourRow(idx, {
                      isClosed: e.target.checked,
                      openTime: e.target.checked ? "" : row.openTime || "09:00 AM",
                      closeTime: e.target.checked ? "" : row.closeTime || "08:00 PM",
                    })
                  }
                />
                Closed
              </label>
              <button
                type="button"
                onClick={() => {
                  const applyRemove = () =>
                    update("workingHours", value.workingHours.filter((_, i) => i !== idx));
                  if (onRequestRemove) {
                    onRequestRemove(
                      "Remove Schedule Row?",
                      `Are you sure you want to remove the working hours entry "${row.day || "this row"}"?`,
                      applyRemove
                    );
                  } else {
                    applyRemove();
                  }
                }}
                title="Remove row"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#dc2626",
                  cursor: "pointer",
                  padding: "0.2rem",
                  display: "inline-flex",
                }}
              >
                <X size={14} />
              </button>
            </div>
          ))}
          {value.workingHours.length === 0 && (
            <div style={{ fontSize: "0.75rem", color: "#64748b", fontStyle: "italic" }}>
              No working hours added yet. Click &ldquo;+ Add Schedule Row&rdquo; above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
