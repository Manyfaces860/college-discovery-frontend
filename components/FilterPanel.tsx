"use client";

import { useState } from "react";
import { SlidersHorizontal, ChevronDown, X } from "lucide-react";
import clsx from "clsx";

// ─── Types ────────────────────────────────────────────────────────────────────

// Mirrors the Filters interface in page.tsx — structural typing means no import needed.
export interface Filters {
  location: string;
  minFees:  string;
  maxFees:  string;
  course:   string;
  type:     string;
}

export interface FilterMeta {
  locations:  string[];
  types:      string[];
  courses:    string[];
  feeRanges?: { label: string; min: number; max: number }[];
}

interface FeeRange {
  label: string;
  value: string; // "" | "min-max"
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FEE_RANGES: FeeRange[] = [
  { label: "Any",           value: "" },
  { label: "Under ₹1L",     value: "0-100000" },
  { label: "₹1L – ₹3L",    value: "100000-300000" },
  { label: "₹3L – ₹10L",   value: "300000-1000000" },
  { label: "Above ₹10L",   value: "1000000-9999999" },
];

const DEFAULT_FILTERS: Filters = {
  location: "all",
  minFees:  "",
  maxFees:  "",
  course:   "all",
  type:     "all",
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface FilterPanelProps {
  filters:      Filters;
  onChange:     (filters: Filters) => void;
  meta:         FilterMeta | null;
  activeCount?: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FilterPanel({
  filters,
  onChange,
  meta,
  activeCount = 0,
}: FilterPanelProps) {
  const [expanded, setExpanded] = useState<boolean>(true);

  const handleFeeRange = (val: string): void => {
    if (!val) {
      onChange({ ...filters, minFees: "", maxFees: "" });
    } else {
      const [min, max] = val.split("-");
      onChange({ ...filters, minFees: min, maxFees: max });
    }
  };

  const activeFeeRange =
    filters.minFees || filters.maxFees
      ? `${filters.minFees}-${filters.maxFees}`
      : "";

  const clearAll = (): void => onChange(DEFAULT_FILTERS);

  return (
    <div className="card p-5">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 font-display font-semibold text-ink-800"
        >
          <SlidersHorizontal size={16} className="text-amber-500" />
          Filters
          {activeCount > 0 && (
            <span className="ml-1 w-5 h-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">
              {activeCount}
            </span>
          )}
          <ChevronDown
            size={14}
            className={clsx(
              "text-ink-400 transition-transform duration-200",
              expanded && "rotate-180",
            )}
          />
        </button>

        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-ink-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>

      {/* Filter controls */}
      {expanded && (
        <div className="flex flex-col gap-5 animate-fade-in">

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
              State / Location
            </label>
            <select
              value={filters.location}
              onChange={(e) => onChange({ ...filters, location: e.target.value })}
              className="input-field"
            >
              <option value="all">All Locations</option>
              {(meta?.locations ?? []).map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Fees */}
          <div>
            <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
              Annual Fees
            </label>
            <div className="flex flex-col gap-1.5">
              {FEE_RANGES.map(({ label, value }) => (
                <button
                  key={value || "any"}
                  onClick={() => handleFeeRange(value)}
                  className={clsx(
                    "text-left px-3 py-2 rounded-lg text-sm font-body transition-all duration-150",
                    activeFeeRange === value
                      ? "bg-amber-500 text-white font-medium"
                      : "hover:bg-ink-100 text-ink-700",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* College Type */}
          <div>
            <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
              College Type
            </label>
            <select
              value={filters.type}
              onChange={(e) => onChange({ ...filters, type: e.target.value })}
              className="input-field"
            >
              <option value="all">All Types</option>
              {(meta?.types ?? []).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Course */}
          <div>
            <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
              Course
            </label>
            <select
              value={filters.course}
              onChange={(e) => onChange({ ...filters, course: e.target.value })}
              className="input-field"
            >
              <option value="all">All Courses</option>
              {(meta?.courses ?? []).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}