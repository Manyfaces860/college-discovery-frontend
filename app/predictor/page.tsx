"use client";

import { useState } from "react";
import Link from "next/link";
import { predictColleges } from "../../lib/api";
import Navbar from "../../components/Navbar";
import {
  Brain, Search, ArrowLeft, GraduationCap, MapPin, Star,
  IndianRupee, TrendingUp, Award, ChevronRight, Sparkles,
  AlertCircle, Info, Zap,
} from "lucide-react";
import clsx from "clsx";
import type { CollegeWithChance, PredictorResult } from "../../types/index";

// ─── Constants ────────────────────────────────────────────────────────────────

const EXAMS = ["JEE Main", "JEE Advanced", "GATE", "CAT", "NEET", "State CET"] as const;
type ExamName = (typeof EXAMS)[number];

const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"] as const;
type Category = (typeof CATEGORIES)[number];

// ─── Exam Meta ────────────────────────────────────────────────────────────────

interface ExamMeta {
  description: string;
  rankRange: string;
  tip: string;
  color: string;
  bg: string;
  border: string;
  text: string;
}

const EXAM_META: Record<ExamName, ExamMeta> = {
  "JEE Main": {
    description: "Joint Entrance Examination (Main) for B.Tech/B.E admissions at NITs, IIITs and CFTIs.",
    rankRange: "1 – 12,00,000",
    tip: "Rank below 10,000 gives access to top NITs. Below 1,000 opens doors to IIITs.",
    color: "from-blue-500 to-blue-600",
    bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700",
  },
  "JEE Advanced": {
    description: "For admission to IITs and ISM Dhanbad. Only top ~2.5 lakh JEE Main qualifiers are eligible.",
    rankRange: "1 – 50,000",
    tip: "Top 500 rank opens all IITs. Rank under 5,000 qualifies for most IITs.",
    color: "from-amber-500 to-amber-600",
    bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700",
  },
  GATE: {
    description: "Graduate Aptitude Test in Engineering for M.Tech/M.E admissions and PSU recruitment.",
    rankRange: "1 – 1,00,000",
    tip: "GATE rank below 200 for IITs, below 500 for NITs.",
    color: "from-purple-500 to-purple-600",
    bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700",
  },
  CAT: {
    description: "Common Admission Test for MBA/PGDM admissions at IIMs and top B-schools.",
    rankRange: "1 – 2,50,000",
    tip: "Top 50 rank for IIM-A/B/C. Top 500 for all IIMs.",
    color: "from-emerald-500 to-emerald-600",
    bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700",
  },
  NEET: {
    description: "National Eligibility cum Entrance Test for MBBS/BDS admissions in medical colleges.",
    rankRange: "1 – 20,00,000",
    tip: "Top 1,000 for AIIMS. Top 10,000 for government medical colleges.",
    color: "from-rose-500 to-rose-600",
    bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-700",
  },
  "State CET": {
    description: "State-level Common Entrance Tests for admissions in Maharashtra, Karnataka, etc.",
    rankRange: "1 – 5,00,000",
    tip: "Top 500 for premier state colleges. Top 5,000 for good government colleges.",
    color: "from-teal-500 to-teal-600",
    bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700",
  },
};

// ─── Sub-Components ───────────────────────────────────────────────────────────

type AdmissionChance = "High" | "Medium" | "Low";

interface ChanceBadgeProps {
  chance: AdmissionChance;
}

function ChanceBadge({ chance }: ChanceBadgeProps) {
  const styles: Record<AdmissionChance, string> = {
    High:   "bg-emerald-100 text-emerald-700 border-emerald-200",
    Medium: "bg-amber-100 text-amber-700 border-amber-200",
    Low:    "bg-rose-100 text-rose-700 border-rose-200",
  };
  const icons: Record<AdmissionChance, string> = { High: "🟢", Medium: "🟡", Low: "🔴" };

  return (
    <span className={clsx("badge border text-xs font-semibold", styles[chance])}>
      {icons[chance]} {chance} Chance
    </span>
  );
}

function formatFees(fees: number | null | undefined): string {
  if (fees == null) return "N/A";
  if (fees >= 100_000) return `₹${(fees / 100_000).toFixed(1)}L/yr`;
  return `₹${(fees / 1_000).toFixed(0)}K/yr`;
}

interface ResultCardProps {
  college: CollegeWithChance;
  index: number;
}

function ResultCard({ college, index }: ResultCardProps) {
  return (
    <div
      className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 animate-slide-up"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: "both" }}
    >
      {/* Rank number */}
      <div className="w-10 h-10 rounded-xl bg-ink-100 flex items-center justify-center shrink-0 font-display font-bold text-ink-600 text-sm">
        {index + 1}
      </div>

      {/* College info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <ChanceBadge chance={college.admissionChance} />
          {college.type && (
            <span className="badge bg-ink-100 text-ink-600 text-xs">{college.type}</span>
          )}
        </div>
        <Link
          href={`/college/${college.slug}`}
          className="font-display text-base font-bold text-ink-900 hover:text-amber-600 transition-colors line-clamp-1"
        >
          {college.name}
        </Link>
        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-ink-500 font-body">
          <span className="flex items-center gap-1">
            <MapPin size={11} />
            {college.location?.city}, {college.location?.state}
          </span>
          {college.rating != null && (
            <span className="flex items-center gap-1">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              {college.rating.toFixed(1)}
            </span>
          )}
          {college.nirf_rank != null && (
            <span className="flex items-center gap-1">
              <Award size={11} />
              NIRF #{college.nirf_rank}
            </span>
          )}
        </div>
        {(college.matchingCourses?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {college.matchingCourses!.map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-body"
              >
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="text-center">
          <div className="font-display text-base font-bold text-ink-900">{formatFees(college.fees)}</div>
          <div className="text-xs text-ink-400 font-body">Fees</div>
        </div>
        {college.placements?.placementRate != null && (
          <div className="text-center">
            <div className="font-display text-base font-bold text-emerald-600">
              {college.placements.placementRate}%
            </div>
            <div className="text-xs text-ink-400 font-body">Placed</div>
          </div>
        )}
        {college.placements?.averagePackage != null && (
          <div className="text-center">
            <div className="font-display text-base font-bold text-ink-900">
              {college.placements.averagePackage} LPA
            </div>
            <div className="text-xs text-ink-400 font-body">Avg Pkg</div>
          </div>
        )}
        <Link
          href={`/college/${college.slug}`}
          className="p-2 rounded-xl bg-ink-900 text-white hover:bg-ink-700 transition-colors"
          title="View details"
        >
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function PredictorPage() {
  const [exam, setExam]         = useState<ExamName | "">("");
  const [rank, setRank]         = useState<string>("");
  const [category, setCategory] = useState<Category>("General");
  const [results, setResults]   = useState<PredictorResult | null>(null);
  const [loading, setLoading]   = useState<boolean>(false);
  const [error, setError]       = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false);

  const examMeta: ExamMeta | null = exam ? EXAM_META[exam] : null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");

    if (!exam) { setError("Please select an exam."); return; }

    const rankNum = Number(rank);
    if (!rank || isNaN(rankNum) || rankNum < 1) {
      setError("Please enter a valid positive rank.");
      return;
    }

    setLoading(true);
    setSubmitted(true);

    try {
      const res = await predictColleges({ exam, rank: rankNum, category });
      setResults(res as PredictorResult);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Something went wrong. Please try again.";
      setError(msg);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = (): void => {
    setResults(null);
    setSubmitted(false);
    setError("");
    setRank("");
  };

  return (
    <div className="min-h-screen bg-ink-50">
      <Navbar />

      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 60%, #a78bfa 0%, transparent 50%), radial-gradient(circle at 75% 30%, #fbbf24 0%, transparent 45%)",
            }}
            className="w-full h-full"
          />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-ink-400 hover:text-white text-sm font-body transition-colors mb-6"
          >
            <ArrowLeft size={14} /> Back to Colleges
          </Link>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Brain size={28} className="text-amber-400" />
            </div>
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-white">
                College Predictor
              </h1>
              <p className="text-ink-300 font-body mt-2 max-w-xl">
                Enter your exam name and rank to discover which colleges you&apos;re eligible for,
                ranked by admission chance and placement performance.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

        {/* ── Form ──────────────────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="card p-6 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <Zap size={18} className="text-amber-500" />
            <h2 className="font-display text-xl font-bold text-ink-900">Enter Your Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Exam */}
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
                Exam *
              </label>
              <select
                value={exam}
                onChange={(e) => {
                  setExam(e.target.value as ExamName | "");
                  setResults(null);
                  setSubmitted(false);
                }}
                className="input-field"
                required
              >
                <option value="">Select Exam</option>
                {EXAMS.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>

            {/* Rank */}
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
                Your Rank *
              </label>
              <input
                type="number"
                value={rank}
                onChange={(e) => setRank(e.target.value)}
                placeholder={examMeta ? "e.g. 5000" : "Enter rank"}
                min="1"
                className="input-field"
                required
              />
              {examMeta && (
                <p className="text-xs text-ink-400 font-body mt-1">
                  Range: {examMeta.rankRange}
                </p>
              )}
            </div>

            {/* Category */}
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold font-body text-ink-500 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Exam info box */}
          {examMeta && (
            <div className={clsx("mt-4 p-4 rounded-xl border flex gap-3", examMeta.bg, examMeta.border)}>
              <Info size={16} className={clsx("shrink-0 mt-0.5", examMeta.text)} />
              <div>
                <p className={clsx("text-sm font-body font-medium", examMeta.text)}>
                  {examMeta.description}
                </p>
                <p className="text-xs text-ink-500 font-body mt-1">💡 {examMeta.tip}</p>
                <p className="text-xs text-blue-500 font-body mt-1">
                  💡 Try JEE Advanced rank 400 category General — results depend on colleges stored in DB.
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-sm text-rose-600 font-body animate-fade-in">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 mt-5">
            <button type="submit" disabled={loading} className="btn-amber flex items-center gap-2">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Predicting...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Predict Colleges
                </>
              )}
            </button>
            {submitted && !loading && (
              <button type="button" onClick={handleReset} className="btn-secondary text-sm">
                Reset
              </button>
            )}
          </div>
        </form>

        {/* ── Loading Skeleton ─────────────────────────────────────────────── */}
        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        )}

        {/* ── Results ───────────────────────────────────────────────────────── */}
        {results && !loading && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink-900">
                  {results.data.length > 0
                    ? `${results.data.length} Colleges Found`
                    : "No Colleges Found"}
                </h2>
                <p className="text-sm text-ink-500 font-body mt-1">
                  For{" "}
                  <span className="font-semibold text-ink-700">{results.meta.exam}</span> •
                  Rank{" "}
                  <span className="font-semibold text-ink-700">
                    {Number(results.meta.rank).toLocaleString()}
                  </span>{" "}
                  • Category{" "}
                  <span className="font-semibold text-ink-700">{results.meta.category}</span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-body">
                <span className="flex items-center gap-1 text-emerald-600">🟢 High</span>
                <span className="flex items-center gap-1 text-amber-600">🟡 Medium</span>
                <span className="flex items-center gap-1 text-rose-600">🔴 Low</span>
                <span className="text-ink-400">admission chance</span>
              </div>
            </div>

            {results.data.length === 0 ? (
              <div className="card p-12 text-center">
                <GraduationCap size={48} className="mx-auto mb-4 text-ink-300" />
                <p className="font-display text-xl font-semibold text-ink-600">
                  No colleges found for this rank
                </p>
                <p className="text-sm text-ink-400 font-body mt-2 max-w-sm mx-auto">
                  Your rank may be outside the cutoff range. Try a different exam, category, or check back as we add more colleges.
                </p>
                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-left max-w-md mx-auto">
                  <p className="text-sm font-semibold text-amber-700 font-body mb-1">💡 Suggestions</p>
                  <ul className="text-xs text-amber-600 font-body space-y-1 list-disc list-inside">
                    <li>Try the &ldquo;General&rdquo; category for widest results</li>
                    <li>Check if you selected the correct exam</li>
                    <li>Browse all colleges manually for more options</li>
                  </ul>
                </div>
                <Link href="/" className="btn-primary mt-6 inline-flex">Browse All Colleges</Link>
              </div>
            ) : (
              <>
                {/* Summary bar */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {(
                    [
                      { label: "High Chance",   chance: "High"   as AdmissionChance, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
                      { label: "Medium Chance", chance: "Medium" as AdmissionChance, color: "text-amber-600",   bg: "bg-amber-50 border-amber-200"     },
                      { label: "Low Chance",    chance: "Low"    as AdmissionChance, color: "text-rose-600",    bg: "bg-rose-50 border-rose-200"       },
                    ]
                  ).map(({ label, chance, color, bg }) => (
                    <div key={label} className={clsx("card p-3 text-center border", bg)}>
                      <div className={clsx("font-display text-2xl font-bold", color)}>
                        {results.data.filter((c) => c.admissionChance === chance).length}
                      </div>
                      <div className="text-xs text-ink-500 font-body">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Grouped results: High → Medium → Low */}
                {(["High", "Medium", "Low"] as AdmissionChance[]).map((chance) => {
                  const group = results.data.filter((c) => c.admissionChance === chance);
                  if (!group.length) return null;
                  return (
                    <div key={chance} className="mb-6">
                      <h3 className="font-display text-base font-bold text-ink-700 mb-3 flex items-center gap-2">
                        {chance === "High" ? "🟢" : chance === "Medium" ? "🟡" : "🔴"}
                        {chance} Admission Chance
                        <span className="text-xs font-body font-normal text-ink-400">
                          ({group.length} college{group.length !== 1 ? "s" : ""})
                        </span>
                      </h3>
                      <div className="space-y-3">
                        {group.map((college, i) => (
                          <ResultCard key={college._id ?? college.slug} college={college} index={i} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ── How It Works (pre-search) ────────────────────────────────────── */}
        {!submitted && (
          <div className="card p-6 animate-fade-in">
            <h3 className="font-display text-lg font-bold text-ink-900 mb-4 flex items-center gap-2">
              <Info size={18} className="text-amber-500" />
              How the Predictor Works
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  { step: "01", title: "Enter Your Rank",  desc: "Input the exam name, your rank, and reservation category.",                                                              icon: Search    },
                  { step: "02", title: "Cutoff Matching",  desc: "We match your rank against historical cutoffs stored for each college.",                                                  icon: Brain     },
                  { step: "03", title: "Chance Assessment",desc: "Colleges are assigned High / Medium / Low admission chance based on where your rank falls in the cutoff window.",         icon: TrendingUp },
                ] as const
              ).map(({ step, title, desc, icon: Icon }) => (
                <div key={step} className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {step}
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-ink-900">{title}</p>
                    <p className="text-xs text-ink-500 font-body mt-1 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 p-4 bg-ink-50 border border-ink-200 rounded-xl">
              <p className="text-xs text-ink-500 font-body">
                <span className="font-semibold text-ink-700">⚠️ Disclaimer:</span>{" "}
                Predictions are based on historical cutoff data and are indicative only. Actual cutoffs may vary
                year to year. Always cross-check with official college websites before making decisions.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}