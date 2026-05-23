"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchCollege } from "../../../lib/api";
import Navbar from "../../../components/Navbar";
import {
  MapPin, Star, IndianRupee, Award, Globe, Building2,
  BookOpen, TrendingUp, MessageSquare, ArrowLeft, Users,
  Briefcase, ChevronRight, ExternalLink, GraduationCap,
} from "lucide-react";
import clsx from "clsx";
import type { College, CollegeType } from "../../../types/index";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatFees(fees: number | null | undefined): string {
  if (fees == null) return "N/A";
  if (fees >= 100_000) return `₹${(fees / 100_000).toFixed(1)}L`;
  if (fees >= 1_000)   return `₹${(fees / 1_000).toFixed(0)}K`;
  return `₹${fees}`;
}

function typeBadgeClass(type: CollegeType | string): string {
  const map: Record<string, string> = {
    IIT:        "bg-amber-100 text-amber-800 border-amber-200",
    NIT:        "bg-blue-100 text-blue-800 border-blue-200",
    IIIT:       "bg-purple-100 text-purple-800 border-purple-200",
    Government: "bg-emerald-100 text-emerald-800 border-emerald-200",
    Private:    "bg-rose-100 text-rose-800 border-rose-200",
    Deemed:     "bg-ink-100 text-ink-700 border-ink-200",
  };
  return map[type] ?? "bg-ink-100 text-ink-700 border-ink-200";
}

// ─── Tab Config ───────────────────────────────────────────────────────────────

type TabId = "overview" | "courses" | "placements" | "reviews";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const TABS: Tab[] = [
  { id: "overview",   label: "Overview",   icon: Building2 },
  { id: "courses",    label: "Courses",    icon: BookOpen },
  { id: "placements", label: "Placements", icon: TrendingUp },
  { id: "reviews",    label: "Reviews",    icon: MessageSquare },
];

// ─── Page Component ───────────────────────────────────────────────────────────

export default function CollegeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [college, setCollege]   = useState<College | null>(null);
  const [loading, setLoading]   = useState<boolean>(true);
  const [error, setError]       = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchCollege(id)
      .then((res: { data: College }) => setCollege(res.data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Loading skeleton ──────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  // ── Error / not found ─────────────────────────────────────────────────────

  if (error || !college) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <p className="font-display text-2xl text-ink-600">College not found</p>
          <Link href="/" className="btn-primary mt-6 inline-flex">
            <ArrowLeft size={16} /> Back to listings
          </Link>
        </div>
      </div>
    );
  }

  const { placements } = college;

  return (
    <div className="min-h-screen bg-ink-50">
      <Navbar />

      {/* ── Hero Header ─────────────────────────────────────────────────────── */}
      <div className="bg-ink-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-ink-400 mb-6 font-body">
            <Link
              href="/"
              className="hover:text-amber-400 transition-colors flex items-center gap-1"
            >
              <ArrowLeft size={12} /> Colleges
            </Link>
            <ChevronRight size={12} />
            <span className="text-ink-200">{college.name}</span>
          </nav>

          <div className="flex flex-col md:flex-row gap-6 items-start">

            {/* Logo placeholder */}
            <div className="w-20 h-20 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
              <GraduationCap size={36} className="text-amber-400" />
            </div>

            {/* Meta */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={clsx("badge border text-xs", typeBadgeClass(college.type))}>
                  {college.type}
                </span>
                {college.nirf_rank != null && (
                  <span className="badge bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs">
                    NIRF #{college.nirf_rank}
                  </span>
                )}
                {college.accreditation && (
                  <span className="badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs">
                    NAAC {college.accreditation}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl md:text-3xl font-bold text-white mb-2">
                {college.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm font-body text-ink-300">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-amber-400" />
                  {college.location?.city}, {college.location?.state}
                </span>
                <span className="flex items-center gap-1.5">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {college.rating?.toFixed(1)} rating
                </span>
                <span className="flex items-center gap-1.5">
                  <IndianRupee size={14} className="text-amber-400" />
                  {formatFees(college.fees)}/yr onwards
                </span>
                {college.established && (
                  <span className="flex items-center gap-1.5">
                    <Building2 size={14} className="text-amber-400" />
                    Est. {college.established}
                  </span>
                )}
              </div>

              {college.website && (
                <a
                  href={college.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-3 text-sm text-amber-400 hover:text-amber-300 transition-colors font-body"
                >
                  <Globe size={14} /> Visit Official Website
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            {/* Quick stat cards */}
            <div className="grid grid-cols-2 gap-3 shrink-0">
              {(
                [
                  { label: "Avg Package",  value: placements?.averagePackage  ? `${placements.averagePackage} LPA`  : "N/A", icon: Briefcase },
                  { label: "Placement %",  value: placements?.placementRate   ? `${placements.placementRate}%`       : "N/A", icon: TrendingUp },
                  { label: "Courses",      value: college.courses?.length ?? 0,                                               icon: BookOpen },
                  { label: "Reviews",      value: college.reviews?.length ?? 0,                                               icon: MessageSquare },
                ] as const
              ).map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-3 text-center min-w-[90px]">
                  <Icon size={16} className="text-amber-400 mx-auto mb-1" />
                  <div className="font-display text-lg font-bold text-white">{value}</div>
                  <div className="text-xs text-ink-400 font-body">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1 border-b border-ink-700">
            {TABS.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                className={clsx(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium font-body border-b-2 transition-all duration-200 -mb-px",
                  activeTab === tabId
                    ? "border-amber-400 text-amber-400"
                    : "border-transparent text-ink-400 hover:text-ink-200",
                )}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-fade-in">

            <div className="card p-6">
              <h2 className="section-title mb-3">About {college.name}</h2>
              <p className="text-ink-600 font-body leading-relaxed">{college.description}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(
                [
                  { label: "Annual Fees (min)", value: formatFees(college.fees),    icon: IndianRupee },
                  { label: "Max Fees",          value: formatFees(college.maxFees), icon: IndianRupee },
                  { label: "NIRF Rank",         value: college.nirf_rank ? `#${college.nirf_rank}` : "N/A", icon: Award },
                  { label: "Rating",            value: `${college.rating?.toFixed(1)} / 5`,                  icon: Star },
                ] as const
              ).map(({ label, value, icon: Icon }) => (
                <div key={label} className="card p-4">
                  <Icon size={18} className="text-amber-500 mb-2" />
                  <div className="font-display text-xl font-bold text-ink-900">{value}</div>
                  <div className="text-xs text-ink-500 font-body mt-1">{label}</div>
                </div>
              ))}
            </div>

            {(placements?.topRecruiters?.length ?? 0) > 0 && (
              <div className="card p-6">
                <h2 className="section-title mb-4">Top Recruiters</h2>
                <div className="flex flex-wrap gap-2">
                  {placements!.topRecruiters!.map((r) => (
                    <span
                      key={r}
                      className="px-3 py-1.5 bg-ink-50 border border-ink-200 rounded-full text-sm font-body text-ink-700"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(college.cutoffs?.length ?? 0) > 0 && (
              <div className="card p-6">
                <h2 className="section-title mb-4">Admission Cutoffs</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-body">
                    <thead>
                      <tr className="border-b border-ink-100">
                        {["Exam", "Category", "Course", "Rank Range"].map((h) => (
                          <th
                            key={h}
                            className="text-left py-2 px-3 text-xs font-semibold text-ink-500 uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {college.cutoffs!.map((c, i) => (
                        <tr key={i} className="hover:bg-ink-50 transition-colors">
                          <td className="py-3 px-3 font-medium text-ink-800">{c.exam}</td>
                          <td className="py-3 px-3 text-ink-600">{c.category}</td>
                          <td className="py-3 px-3 text-ink-600">{c.course ?? "—"}</td>
                          <td className="py-3 px-3 text-amber-600 font-medium font-mono text-xs">
                            {c.rankMin?.toLocaleString()} – {c.rankMax?.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Courses */}
        {activeTab === "courses" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="section-title">Courses Offered</h2>
            {(college.courses?.length ?? 0) === 0 && (
              <p className="text-ink-500 font-body">No course data available.</p>
            )}
            {college.courses?.map((course, i) => (
              <div
                key={i}
                className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={clsx(
                        "badge text-xs",
                        course.type === "UG"      ? "bg-blue-100 text-blue-700"     :
                        course.type === "PG"      ? "bg-purple-100 text-purple-700" :
                        course.type === "PhD"     ? "bg-amber-100 text-amber-700"   :
                        "bg-ink-100 text-ink-700",
                      )}
                    >
                      {course.type}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-ink-900">{course.name}</h3>
                  <p className="text-sm text-ink-500 font-body mt-1">{course.duration}</p>
                </div>
                <div className="flex items-center gap-6">
                  {course.fees != null && (
                    <div className="text-center">
                      <div className="font-display text-lg font-bold text-ink-900">
                        {formatFees(course.fees)}
                      </div>
                      <div className="text-xs text-ink-400 font-body">per year</div>
                    </div>
                  )}
                  {course.seats != null && (
                    <div className="text-center">
                      <div className="font-display text-lg font-bold text-ink-900 flex items-center gap-1">
                        <Users size={16} className="text-amber-500" />
                        {course.seats}
                      </div>
                      <div className="text-xs text-ink-400 font-body">seats</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Placements */}
        {activeTab === "placements" && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="section-title">Placement Statistics ({placements?.year})</h2>

            {!placements ? (
              <p className="text-ink-500 font-body">No placement data available.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(
                    [
                      { label: "Average Package",  value: placements.averagePackage  ? `${placements.averagePackage} LPA`  : "N/A", color: "text-emerald-600", bg: "bg-emerald-50" },
                      { label: "Highest Package",  value: placements.highestPackage  ? `${placements.highestPackage} LPA`  : "N/A", color: "text-amber-600",   bg: "bg-amber-50"   },
                      { label: "Placement Rate",   value: placements.placementRate   ? `${placements.placementRate}%`       : "N/A", color: "text-blue-600",   bg: "bg-blue-50"   },
                    ] as const
                  ).map(({ label, value, color, bg }) => (
                    <div key={label} className={clsx("card p-5 text-center", bg)}>
                      <div className={clsx("font-display text-3xl font-bold mb-1", color)}>{value}</div>
                      <div className="text-sm text-ink-600 font-body">{label}</div>
                    </div>
                  ))}
                </div>

                {placements.placementRate != null && (
                  <div className="card p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold font-body text-ink-700">Placement Rate</span>
                      <span className="text-sm font-bold text-emerald-600">{placements.placementRate}%</span>
                    </div>
                    <div className="h-3 bg-ink-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-1000"
                        style={{ width: `${placements.placementRate}%` }}
                      />
                    </div>
                  </div>
                )}

                {(placements.topRecruiters?.length ?? 0) > 0 && (
                  <div className="card p-5">
                    <h3 className="font-display text-lg font-semibold text-ink-800 mb-3">Top Recruiters</h3>
                    <div className="flex flex-wrap gap-2">
                      {placements.topRecruiters!.map((r) => (
                        <span
                          key={r}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-900 text-white rounded-full text-sm font-body"
                        >
                          <Briefcase size={12} className="text-amber-400" />
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Reviews */}
        {activeTab === "reviews" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="section-title">Student Reviews</h2>
            {(college.reviews?.length ?? 0) === 0 && (
              <p className="text-ink-500 font-body">No reviews yet.</p>
            )}
            {college.reviews?.map((review, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="font-display font-semibold text-ink-900">{review.author}</span>
                    {review.batch && (
                      <span className="text-xs text-ink-400 font-body ml-2">Batch of {review.batch}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        size={14}
                        className={j < review.rating ? "fill-amber-400 text-amber-400" : "text-ink-200"}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-ink-600 font-body text-sm leading-relaxed">{review.comment}</p>
                {review.date && (
                  <p className="text-xs text-ink-400 font-body mt-2">
                    {new Date(review.date).toLocaleDateString("en-IN", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}