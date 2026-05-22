export default function CollegeCardSkeleton() {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-2">
          <div className="skeleton h-5 w-4/5 rounded" />
          <div className="skeleton h-3 w-2/5 rounded" />
        </div>
        <div className="skeleton h-5 w-12 rounded-full" />
      </div>
      <div className="flex gap-4 py-3 border-y border-ink-100">
        <div className="skeleton h-4 w-12 rounded" />
        <div className="skeleton h-4 w-16 rounded" />
        <div className="skeleton h-4 w-14 rounded" />
      </div>
      <div className="flex gap-2 justify-between">
        <div className="skeleton h-4 w-20 rounded-full" />
        <div className="skeleton h-4 w-14 rounded" />
      </div>
      <div className="flex gap-2 mt-2">
        <div className="skeleton h-9 flex-1 rounded-xl" />
        <div className="skeleton h-9 w-9 rounded-xl" />
      </div>
    </div>
  );
}