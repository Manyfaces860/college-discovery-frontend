"use client";

import Link from "next/link";
import { MapPin, Star, IndianRupee, Award, Plus, Check } from "lucide-react";
import clsx from "clsx";
import type { College, CollegeType } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatFees(fees: number | undefined): string {
  if (fees == null) return "N/A";
  if (fees >= 100_000) return `₹${(fees / 100_000).toFixed(1)}L/yr`;
  if (fees >= 1_000)   return `₹${(fees / 1_000).toFixed(0)}K/yr`;
  return `₹${fees}/yr`;
}

function typeBadgeClass(type: CollegeType | string): string {
  const map: Record<string, string> = {
    IIT:        "badge-iit",
    NIT:        "badge-nit",
    IIIT:       "badge-iiit",
    Government: "badge-government",
    Private:    "badge-private",
    Deemed:     "badge-deemed",
  };
  return map[type] ?? "badge bg-ink-100 text-ink-700";
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface CollegeCardProps {
  college:          College;
  compareList?:     string[];
  onToggleCompare?: (id: string, name: string) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CollegeCard({
  college,
  compareList = [],
  onToggleCompare,
}: CollegeCardProps) {
  const cardId   = college._id ?? college.slug;
  const inCompare = compareList.includes(cardId);
  const canAdd    = compareList.length < 2 || inCompare;

  return (
    <div className="card card-hover group relative flex flex-col overflow-hidden animate-fade-in">
      {/* Amber accent strip on hover */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-400 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Card body */}
      <div className="p-5 flex flex-col gap-3 flex-1">

        {/* Header row: name + type badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link
              href={`/college/${college.slug}`}
              className="block font-display text-base font-bold text-ink-900 hover:text-amber-600 transition-colors line-clamp-2 leading-snug"
            >
              {college.name}
            </Link>
            <div className="flex items-center gap-1 mt-1 text-ink-500">
              <MapPin size={12} />
              <span className="text-xs font-body">
                {college.location?.city}, {college.location?.state}
              </span>
            </div>
          </div>
          <span className={clsx("badge", typeBadgeClass(college.type))}>
            {college.type}
          </span>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 py-3 border-y border-ink-100">
          <div className="flex items-center gap-1">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold font-body text-ink-800">
              {college.rating?.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center gap-1 text-ink-600">
            <IndianRupee size={13} />
            <span className="text-sm font-body">{formatFees(college.fees)}</span>
          </div>

          {college.nirf_rank != null && (
            <div className="flex items-center gap-1 text-ink-600">
              <Award size={13} />
              <span className="text-xs font-body">NIRF #{college.nirf_rank}</span>
            </div>
          )}
        </div>

        {/* Accreditation + established */}
        <div className="flex items-center justify-between text-xs text-ink-400 font-body">
          {college.accreditation && (
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
              NAAC {college.accreditation}
            </span>
          )}
          {college.established && <span>Est. {college.established}</span>}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto pt-1">
          <Link
            href={`/college/${college.slug}`}
            className="flex-1 text-center py-2 rounded-xl bg-ink-900 text-white text-sm font-medium font-body hover:bg-ink-700 transition-colors"
          >
            View Details
          </Link>

          {onToggleCompare && (
            <button
              onClick={() => onToggleCompare(cardId, college.name)}
              disabled={!canAdd}
              title={
                inCompare
                  ? "Remove from compare"
                  : canAdd
                  ? "Add to compare"
                  : "Compare list full"
              }
              className={clsx(
                "p-2 rounded-xl border text-sm transition-all duration-200",
                inCompare
                  ? "bg-amber-500 border-amber-500 text-white hover:bg-amber-600"
                  : canAdd
                  ? "bg-white border-ink-200 text-ink-600 hover:border-amber-400 hover:text-amber-600"
                  : "bg-ink-50 border-ink-200 text-ink-300 cursor-not-allowed",
              )}
            >
              {inCompare ? <Check size={16} /> : <Plus size={16} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}