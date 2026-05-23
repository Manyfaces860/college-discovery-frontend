"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { fetchColleges, fetchFilterMeta } from "../lib/api";
import Navbar from "../components/Navbar";
import CollegeCard from "../components/CollegeCard";
import CollegeCardSkeleton from "../components/CollegeCardSkeleton";
import SearchBar from "../components/SearchBar";
import FilterPanel from "../components/FilterPanel";
import Pagination from "../components/Pagination";
import { BarChart2, GraduationCap, TrendingUp, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { College, PaginationMeta } from "../types/index";

// ─── Constants ────────────────────────────────────────────────────────────────

interface SortOption {
  value: string;
  label: string;
}

const SORT_OPTIONS: SortOption[] = [
  { value: "rating",      label: "Top Rated"    },
  { value: "fees",        label: "Lowest Fees"  },
  { value: "nirf_rank",   label: "NIRF Rank"    },
  { value: "established", label: "Oldest First" },
];

// ─── Filter State ─────────────────────────────────────────────────────────────

interface Filters {
  location: string;
  minFees:  string;
  maxFees:  string;
  course:   string;
  type:     string;
}

const DEFAULT_FILTERS: Filters = {
  location: "all",
  minFees:  "",
  maxFees:  "",
  course:   "all",
  type:     "all",
};

// ─── Filter Meta (from API) ───────────────────────────────────────────────────

interface FilterMeta {
  locations:  string[];
  types:      string[];
  courses:    string[];
  feeRanges:  { label: string; min: number; max: number }[];
}

// ─── Fetch Params ─────────────────────────────────────────────────────────────

interface CollegeQueryParams {
  search?:   string;
  page?:     number;
  limit?:    number;
  sortBy?:   string;
  order?:    "asc" | "desc";
  location?: string;
  minFees?:  string;
  maxFees?:  string;
  course?:   string;
  type?:     string;
}

// ─── Custom Hook: useDebounce ─────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function HomePage() {
  const router = useRouter();

  const [colleges, setColleges]     = useState<College[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0, page: 1, limit: 12, totalPages: 1,
  });
  const [loading, setLoading]       = useState<boolean>(true);
  const [search, setSearch]         = useState<string>("");
  const [filters, setFilters]       = useState<Filters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy]         = useState<string>("rating");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [meta, setMeta]             = useState<FilterMeta | null>(null);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [compareNames, setCompareNames] = useState<Record<string, string>>({});

  const resultsRef = useRef<HTMLElement | null>(null);
  const debouncedSearch = useDebounce<string>(search, 350);

  // ── Fetch filter metadata once ────────────────────────────────────────────

  useEffect(() => {
    fetchFilterMeta()
      .then((res: { data: FilterMeta }) => setMeta(res.data))
      .catch(console.error);
  }, []);

  // ── Fetch colleges on filter / search / page change ───────────────────────

  useEffect(() => {
    setLoading(true);

    const params: CollegeQueryParams = {
      search:  debouncedSearch,
      page:    currentPage,
      limit:   12,
      sortBy,
      order:   sortBy === "fees" || sortBy === "nirf_rank" ? "asc" : "desc",
    };

    if (filters.location !== "all") params.location = filters.location;
    if (filters.minFees)            params.minFees   = filters.minFees;
    if (filters.maxFees)            params.maxFees   = filters.maxFees;
    if (filters.course !== "all")   params.course    = filters.course;
    if (filters.type !== "all")     params.type      = filters.type;

    fetchColleges(params)
      .then((res: { data: College[]; pagination: PaginationMeta }) => {
        setColleges(res.data);
        setPagination(res.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [debouncedSearch, filters, sortBy, currentPage]);

  // ── Reset to page 1 when filters / search change ──────────────────────────

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters, sortBy]);

  // ── Compare toggle ────────────────────────────────────────────────────────

  const handleToggleCompare = useCallback((id: string, name: string): void => {
    setCompareList((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id);
      if (prev.length < 2) {
        setCompareNames((n) => ({ ...n, [id]: name }));
        return [...prev, id];
      }
      return prev;
    });
  }, []);

  // ── Helpers ───────────────────────────────────────────────────────────────

  const activeFilterCount = Object.entries(filters).filter(
    ([, v]) => v !== "all" && v !== "",
  ).length;

  const scrollToResults = (): void => {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePageChange = (p: number): void => {
    setCurrentPage(p);
    scrollToResults();
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen grain-overlay">
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-ink-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 50%, #fbbf24 0%, transparent 50%), " +
                "radial-gradient(circle at 80% 20%, #f59e0b 0%, transparent 40%)",
            }}
            className="w-full h-full"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="max-w-2xl">
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-300 text-xs font-body mb-6">
              <GraduationCap size={12} />
              <span>20+ Colleges across India</span>
            </div>

            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              Find Your Perfect
              <br />
              <span className="text-amber-400">College</span> in India
            </h1>

            <p className="text-ink-300 font-body text-lg mb-8">
              Search, compare, and predict admissions across IITs, NITs, IIITs and top private universities.
            </p>

            {/* Hero search bar */}
            <div className="flex gap-3 max-w-lg">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search by college name..."
              />
              <button onClick={scrollToResults} className="btn-amber whitespace-nowrap">
                Search <ArrowRight size={16} />
              </button>
            </div>

            {/* Quick stats */}
            <div className="flex items-center gap-8 mt-10 text-sm font-body">
              {(
                [
                  { label: "Colleges", value: "20+" },
                  { label: "States",   value: "12+" },
                  { label: "Courses",  value: "50+" },
                ] as const
              ).map(({ label, value }) => (
                <div key={label}>
                  <div className="font-display text-2xl font-bold text-amber-400">{value}</div>
                  <div className="text-ink-400">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <main
        className="max-w-7xl mx-auto px-4 sm:px-6 py-8"
        ref={resultsRef}
      >
        <div className="flex flex-col lg:flex-row gap-6">

          {/* Sidebar filters */}
          <aside className="lg:w-72 shrink-0">
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              meta={meta}
              activeCount={activeFilterCount}
            />
          </aside>

          {/* Results column */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
              <div className="flex-1 max-w-sm">
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search colleges..."
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-body text-ink-500 whitespace-nowrap">
                  {loading ? "Loading..." : `${pagination.total} results`}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field !py-2 !w-auto text-sm"
                >
                  {SORT_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cards grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 9 }).map((_, i) => (
                  <CollegeCardSkeleton key={i} />
                ))}
              </div>
            ) : colleges.length === 0 ? (
              <div className="text-center py-20 text-ink-400">
                <GraduationCap size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-display text-xl font-semibold text-ink-600">No colleges found</p>
                <p className="text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {colleges.map((college) => (
                  <CollegeCard
                    key={college._id}
                    college={college}
                    compareList={compareList}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </main>

      {/* ── Compare Dock ──────────────────────────────────────────────────── */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <div className="bg-ink-900 text-white rounded-2xl shadow-2xl px-5 py-3.5 flex items-center gap-4 border border-ink-700">
            <BarChart2 size={18} className="text-amber-400 shrink-0" />

            <div className="flex items-center gap-2 text-sm font-body">
              {compareList.length === 1 ? (
                <span className="text-ink-300">
                  <span className="text-white font-medium">{compareNames[compareList[0]]}</span>
                  {" "}selected — pick one more to compare
                </span>
              ) : (
                <span className="text-ink-300">
                  <span className="text-white font-medium">{compareNames[compareList[0]]}</span>
                  <span className="mx-2 text-ink-500">vs</span>
                  <span className="text-white font-medium">{compareNames[compareList[1]]}</span>
                </span>
              )}
            </div>

            {compareList.length === 2 && (
              <Link
                href={`/compare?ids=${compareList.join(",")}`}
                className="btn-amber text-xs px-4 py-2"
              >
                Compare Now
              </Link>
            )}

            <button
              onClick={() => { setCompareList([]); setCompareNames({}); }}
              className="text-ink-400 hover:text-white transition-colors text-xs"
              aria-label="Clear comparison"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}