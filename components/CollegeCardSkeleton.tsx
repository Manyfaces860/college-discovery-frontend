"use client";

// ─── Component ────────────────────────────────────────────────────────────────

export default function CollegeCardSkeleton() {
  return (
    <div className="card relative flex flex-col overflow-hidden">
      {/* Accent strip placeholder */}
      <div className="h-1 w-full bg-ink-100" />

      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
          <div className="skeleton h-5 w-14 rounded-full shrink-0" />
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 py-3 border-y border-ink-100">
          <div className="skeleton h-4 w-10 rounded" />
          <div className="skeleton h-4 w-16 rounded" />
          <div className="skeleton h-4 w-14 rounded" />
        </div>

        {/* Accreditation + established */}
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-20 rounded-full" />
          <div className="skeleton h-4 w-16 rounded" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-auto pt-1">
          <div className="skeleton h-9 flex-1 rounded-xl" />
          <div className="skeleton h-9 w-9 rounded-xl shrink-0" />
        </div>
      </div>
    </div>
  );
}