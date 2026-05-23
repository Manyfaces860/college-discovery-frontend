"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { compareColleges, fetchColleges } from "../../lib/api";
import Navbar from "../../components/Navbar";
import {
  BarChart2, Plus, Trash2, Star, IndianRupee, MapPin, Award,
  TrendingUp, BookOpen, ArrowLeft, Check, X, GraduationCap,
} from "lucide-react";
import clsx from "clsx";
import type { College } from "../../types/index";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatFees(fees: number | null | undefined): string {
  if (fees == null) return "—";
  if (fees >= 100_000) return `₹${(fees / 100_000).toFixed(1)}L/yr`;
  return `₹${(fees / 1_000).toFixed(0)}K/yr`;
}

// ─── Metric Row Component ─────────────────────────────────────────────────────

interface MetricProps {
  label: string;
  values: (number | null | undefined)[];
  format?: (v: number | null | undefined) => string;
  higher?: "better" | "lower";
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}

function Metric({ label, values, format, higher = "better", icon: Icon }: MetricProps) {
  const [a, b] = values.map((v) => (v == null ? null : Number(v)));

  const winner: 0 | 1 | null =
    a == null || b == null
      ? null
      : higher === "better"
        ? a > b ? 0 : b > a ? 1 : null
        : a < b ? 0 : b < a ? 1 : null;

  return (
    <tr className="border-b border-ink-100 hover:bg-ink-50 transition-colors">
      <td className="py-4 px-4 text-sm font-semibold font-body text-ink-600">
        <span className="flex items-center gap-2">
          {Icon && <Icon size={14} className="text-amber-500 shrink-0" />}
          {label}
        </span>
      </td>
      {values.map((v, i) => (
        <td
          key={i}
          className={clsx(
            "py-4 px-4 text-center text-sm font-body",
            winner === i ? "font-bold text-emerald-600" : "text-ink-800",
          )}
        >
          <span className="flex items-center justify-center gap-1">
            {winner === i && <Check size={13} className="text-emerald-500" />}
            {format ? format(v) : (v ?? "—")}
          </span>
        </td>
      ))}
    </tr>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function ComparePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [colleges, setColleges]           = useState<[College | null, College | null]>([null, null]);
  const [loading, setLoading]             = useState<boolean>(false);
  const [searchQuery, setSearchQuery]     = useState<[string, string]>(["", ""]);
  const [searchResults, setSearchResults] = useState<[College[], College[]]>([[], []]);
  const [searchLoading, setSearchLoading] = useState<[boolean, boolean]>([false, false]);

  // Load colleges from URL params
  useEffect(() => {
    const ids = searchParams.get("ids");
    if (!ids) return;

    const idList = ids.split(",").filter(Boolean).slice(0, 2);
    if (idList.length < 2) return;

    setLoading(true);
    compareColleges(idList)
      .then((res: { data: [College, College] }) => setColleges(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  // Search for a college to fill a slot
  const handleSearch = async (slot: 0 | 1, q: string): Promise<void> => {
    const newQ = [...searchQuery] as [string, string];
    newQ[slot] = q;
    setSearchQuery(newQ);

    if (!q.trim()) {
      const r = [...searchResults] as [College[], College[]];
      r[slot] = [];
      setSearchResults(r);
      return;
    }

    const l = [...searchLoading] as [boolean, boolean];
    l[slot] = true;
    setSearchLoading(l);

    try {
      const res = await fetchColleges({ search: q, limit: 6 });
      const r = [...searchResults] as [College[], College[]];
      r[slot] = res.data as College[];
      setSearchResults(r);
    } catch (e) {
      console.error(e);
    } finally {
      const l2 = [...searchLoading] as [boolean, boolean];
      l2[slot] = false;
      setSearchLoading(l2);
    }
  };

  const selectCollege = (slot: 0 | 1, college: College): void => {
    const next = [...colleges] as [College | null, College | null];
    next[slot] = college;
    setColleges(next);

    const newQ = [...searchQuery] as [string, string];
    newQ[slot] = "";
    setSearchQuery(newQ);

    const r = [...searchResults] as [College[], College[]];
    r[slot] = [];
    setSearchResults(r);

    const ids = next.filter(Boolean).map((c) => c!.slug || c!._id);
    if (ids.length === 2) {
      router.push(`/compare?ids=${ids.join(",")}`);
    }
  };

  const removeCollege = (slot: 0 | 1): void => {
    const next = [...colleges] as [College | null, College | null];
    next[slot] = null;
    setColleges(next);
  };

  const [c1, c2] = colleges;
  const bothSelected = c1 != null && c2 != null;

  return (
    <div className="min-h-screen bg-ink-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="btn-secondary !px-3">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-ink-900">Compare Colleges</h1>
            <p className="text-ink-500 font-body text-sm mt-1">
              Select two colleges to compare side-by-side across key metrics
            </p>
          </div>
        </div>

        {/* ── College Selectors ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {([0, 1] as const).map((slot) => (
            <div key={slot} className="relative">
              {colleges[slot] ? (
                /* Selected college card */
                <div className="card p-4 border-2 border-amber-300 animate-scale-in">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="badge bg-amber-100 text-amber-700 text-xs">
                          College {slot + 1}
                        </span>
                      </div>
                      <Link
                        href={`/college/${colleges[slot]!.slug}`}
                        className="font-display text-base font-bold text-ink-900 hover:text-amber-600 transition-colors line-clamp-2"
                      >
                        {colleges[slot]!.name}
                      </Link>
                      <div className="flex items-center gap-1 text-xs text-ink-500 mt-1 font-body">
                        <MapPin size={11} />
                        {colleges[slot]!.location?.city}, {colleges[slot]!.location?.state}
                      </div>
                    </div>
                    <button
                      onClick={() => removeCollege(slot)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 hover:text-rose-500 transition-colors ml-2"
                      aria-label="Remove college"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                /* Search / select slot */
                <div className="card p-4 border-2 border-dashed border-ink-200">
                  <p className="text-xs font-semibold font-body text-ink-500 mb-2 uppercase tracking-wider">
                    Select College {slot + 1}
                  </p>
                  <input
                    type="text"
                    value={searchQuery[slot]}
                    onChange={(e) => handleSearch(slot, e.target.value)}
                    placeholder="Type to search colleges..."
                    className="input-field !py-2"
                  />
                  {searchResults[slot].length > 0 && (
                    <div className="mt-2 bg-white border border-ink-200 rounded-xl shadow-lg overflow-hidden z-10">
                      {searchResults[slot].map((c) => (
                        <button
                          key={c._id}
                          onClick={() => selectCollege(slot, c)}
                          className="w-full text-left px-4 py-2.5 hover:bg-amber-50 transition-colors flex items-center gap-2 border-b border-ink-50 last:border-0"
                        >
                          <GraduationCap size={14} className="text-ink-400 shrink-0" />
                          <div>
                            <p className="text-sm font-medium font-body text-ink-900 line-clamp-1">{c.name}</p>
                            <p className="text-xs text-ink-400 font-body">{c.location?.city}, {c.location?.state}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {!colleges[slot] && !searchQuery[slot] && (
                    <div className="mt-3 flex items-center justify-center gap-2 text-ink-300 py-4">
                      <Plus size={20} />
                      <span className="font-body text-sm">Search &amp; add college</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Loading Skeleton ─────────────────────────────────────────────── */}
        {loading && (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-xl" />
            ))}
          </div>
        )}

        {/* ── Comparison Table ─────────────────────────────────────────────── */}
        {bothSelected && !loading && (
          <div className="card overflow-hidden animate-slide-up">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-ink-900 text-white">
                    <th className="py-4 px-4 text-left text-sm font-semibold font-body w-40">Metric</th>
                    {([c1, c2] as College[]).map((c, i) => (
                      <th key={i} className="py-4 px-4 text-center text-sm font-semibold font-body">
                        <div className="font-display text-base font-bold">{c.name}</div>
                        <div className="text-xs text-ink-400 font-body font-normal mt-0.5">
                          {c.location?.city}, {c.location?.state}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <Metric label="Rating"         values={[c1.rating,                     c2.rating]}                     format={(v) => v != null ? `${Number(v).toFixed(1)} / 5` : "—"} higher="better" icon={Star}       />
                  <Metric label="Annual Fees"    values={[c1.fees,                       c2.fees]}                       format={formatFees}                                               higher="lower"  icon={IndianRupee}/>
                  <Metric label="NIRF Rank"      values={[c1.nirf_rank,                  c2.nirf_rank]}                  format={(v) => v != null ? `#${v}` : "—"}                         higher="lower"  icon={Award}      />
                  <Metric label="Placement Rate" values={[c1.placements?.placementRate,  c2.placements?.placementRate]}  format={(v) => v != null ? `${v}%` : "—"}                         higher="better" icon={TrendingUp}  />
                  <Metric label="Avg Package"    values={[c1.placements?.averagePackage, c2.placements?.averagePackage]} format={(v) => v != null ? `${v} LPA` : "—"}                      higher="better" icon={TrendingUp}  />
                  <Metric label="Highest Pkg"    values={[c1.placements?.highestPackage, c2.placements?.highestPackage]} format={(v) => v != null ? `${v} LPA` : "—"}                      higher="better" icon={TrendingUp}  />
                  <Metric label="No. of Courses" values={[c1.courses?.length,            c2.courses?.length]}            format={(v) => v != null ? String(v) : "—"}                       higher="better" icon={BookOpen}    />
                  <Metric label="Established"    values={[c1.established,               c2.established]}                format={(v) => v != null ? String(v) : "—"}                       higher="lower"  icon={Award}      />

                  {/* NAAC Grade */}
                  <tr className="border-b border-ink-100 hover:bg-ink-50 transition-colors">
                    <td className="py-4 px-4 text-sm font-semibold font-body text-ink-600">NAAC Grade</td>
                    {([c1, c2] as College[]).map((c, i) => (
                      <td key={i} className="py-4 px-4 text-center text-sm font-body text-ink-800">
                        {c.accreditation
                          ? <span className="badge bg-emerald-100 text-emerald-700">{c.accreditation}</span>
                          : "—"}
                      </td>
                    ))}
                  </tr>

                  {/* Type */}
                  <tr className="border-b border-ink-100">
                    <td className="py-4 px-4 text-sm font-semibold font-body text-ink-600">Type</td>
                    {([c1, c2] as College[]).map((c, i) => (
                      <td key={i} className="py-4 px-4 text-center">
                        <span className="badge bg-ink-100 text-ink-700 text-xs">{c.type}</span>
                      </td>
                    ))}
                  </tr>

                  {/* Top Recruiters */}
                  <tr>
                    <td className="py-4 px-4 text-sm font-semibold font-body text-ink-600 align-top">
                      Top Recruiters
                    </td>
                    {([c1, c2] as College[]).map((c, i) => (
                      <td key={i} className="py-4 px-4 text-center">
                        <div className="flex flex-wrap gap-1 justify-center">
                          {c.placements?.topRecruiters?.slice(0, 4).map((r) => (
                            <span key={r} className="px-2 py-0.5 bg-ink-100 text-ink-600 rounded-full text-xs font-body">
                              {r}
                            </span>
                          )) ?? "—"}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="px-4 py-3 bg-ink-50 border-t border-ink-100 flex items-center gap-3 text-xs font-body text-ink-500">
              <Check size={12} className="text-emerald-500" />
              <span>Green indicates the better value for each metric</span>
            </div>
          </div>
        )}

        {/* ── Empty State ──────────────────────────────────────────────────── */}
        {!bothSelected && !loading && (
          <div className="text-center py-16 text-ink-400">
            <BarChart2 size={48} className="mx-auto mb-4 opacity-25" />
            <p className="font-display text-xl font-semibold text-ink-500">Select 2 colleges above to compare</p>
            <p className="text-sm mt-1">Use the search boxes to find colleges by name</p>
            <Link href="/" className="btn-primary mt-6 inline-flex">
              Browse Colleges
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}